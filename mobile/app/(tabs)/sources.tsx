import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { Alert, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from "react-native";
import type { SourceKind, SourceRecord } from "../../src/core/research";
import { useResearchWorkspace } from "../../src/core/research-store";
import {
  findDuplicateSourceCandidates,
  reviewSourceRecord,
  sourceKindLabel,
  validateSourceRecord,
} from "../../src/core/source-engine";

const kinds: SourceKind[] = ["primary", "secondary_academic", "reference", "other"];

export default function SourcesScreen() {
  const params = useLocalSearchParams<{ title?: string; author?: string; year?: string; url?: string; kind?: string; provider?: string }>();
  const { sources, addSource: addSourceToWorkspace, removeSource, ready, storageError } = useResearchWorkspace();
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [kind, setKind] = useState<SourceKind>("primary");
  const [publicationDate, setPublicationDate] = useState("");
  const [originalDate, setOriginalDate] = useState("");
  const [language, setLanguage] = useState("");
  const [url, setUrl] = useState("");
  const [archiveUrl, setArchiveUrl] = useState("");
  const [provenance, setProvenance] = useState("");
  const [limitations, setLimitations] = useState("");
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (!params.title) return;
    setTitle(params.title);
    setAuthor(params.author ?? "");
    setKind(params.kind === "primary" ? "primary" : "secondary_academic");
    setPublicationDate(params.year ?? "");
    setUrl(params.url ?? "");
    setProvenance("");
    setFeedback(`Referência importada do catálogo ${params.provider ?? "de pesquisa"}. A classificação é provisória: confira o item original e preencha a procedência antes de adicionar.`);
  }, [params.title, params.author, params.year, params.url, params.kind, params.provider]);

  const duplicates = useMemo(() => findDuplicateSourceCandidates(sources), [sources]);

  function saveSource() {
    const source: SourceRecord = {
      id: `src-${Date.now()}`,
      title: title.trim(),
      authorOrInstitution: author.trim(),
      kind,
      publicationDate: publicationDate.trim(),
      originalDate: originalDate.trim(),
      language: language.trim(),
      url: url.trim(),
      archiveUrl: archiveUrl.trim(),
      provenanceNotes: provenance.trim(),
      limitations: limitations.split("\n").map((line) => line.trim()).filter(Boolean),
    };
    const issues = validateSourceRecord(source);
    if (issues.length > 0) {
      setFeedback(issues.map((issue) => issue.message).join(" "));
      return;
    }
    addSourceToWorkspace(source);
    setTitle("");
    setAuthor("");
    setPublicationDate("");
    setOriginalDate("");
    setLanguage("");
    setUrl("");
    setArchiveUrl("");
    setProvenance("");
    setLimitations("");
    setFeedback("Fonte adicionada e salva no armazenamento local deste dispositivo.");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / SOURCE ENGINE</Text>
      <Text style={styles.heading}>Registro de fontes</Text>
      <Text style={styles.subtitle}>Cadastre referências e documente sua procedência. O NEXUS verifica a estrutura dos dados e aponta possíveis duplicatas — não autentica documentos nem determina a verdade histórica.</Text>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Protótipo local</Text>
        <Text style={styles.noticeText}>{ready ? "As fontes são salvas localmente neste dispositivo. Nenhum banco de dados remoto foi conectado." : "Carregando seu cadastro local..."}</Text>{!!storageError && <Text style={styles.noticeText}>{storageError}</Text>}
      </View>

      <Text style={styles.section}>NOVA REFERÊNCIA</Text>
      <Field label="Título *" value={title} onChangeText={setTitle} placeholder="Título do documento, livro ou estudo" />
      <Field label="Autor ou instituição" value={author} onChangeText={setAuthor} placeholder="Autor, museu, universidade..." />
      <Text style={styles.label}>CLASSIFICAÇÃO</Text>
      <View style={styles.kindRow}>
        {kinds.map((item) => (
          <Pressable key={item} onPress={() => setKind(item)} style={[styles.kindButton, kind === item && styles.kindActive]}>
            <Text style={[styles.kindText, kind === item && styles.kindTextActive]}>{sourceKindLabel(item)}</Text>
          </Pressable>
        ))}
      </View>
      <Field label="Data de publicação / edição" value={publicationDate} onChangeText={setPublicationDate} placeholder="Ex.: 2021" />
      <Field label="Data original do documento ou vestígio" value={originalDate} onChangeText={setOriginalDate} placeholder="Ex.: século XVIII a.C. (aprox.)" />
      <Field label="Idioma" value={language} onChangeText={setLanguage} placeholder="Ex.: português, acádio, inglês" />
      <Field label="URL principal" value={url} onChangeText={setUrl} placeholder="https://..." autoCapitalize="none" />
      <Field label="URL de arquivo / cópia preservada" value={archiveUrl} onChangeText={setArchiveUrl} placeholder="https://..." autoCapitalize="none" />
      <Field label="Procedência e forma de consulta *" value={provenance} onChangeText={setProvenance} placeholder="Onde encontrou? Qual catálogo, coleção ou edição consultou?" multiline />
      <Field label="Limitações conhecidas (uma por linha)" value={limitations} onChangeText={setLimitations} placeholder={"Ex.: tradução indireta\nTrecho fragmentário\nAutoria incerta"} multiline />
      <Pressable style={styles.addButton} onPress={saveSource}>
        <Text style={styles.addButtonText}>ADICIONAR À SESSÃO</Text>
      </Pressable>
      {!!feedback && <Text style={styles.feedback}>{feedback}</Text>}

      <Text style={styles.section}>FONTES REGISTRADAS · {sources.length}</Text>
      {duplicates.length > 0 && (
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>Possíveis duplicatas: {duplicates.length}</Text>
          <Text style={styles.warningText}>Revise os pares sinalizados. Correspondência de título ou URL não prova que sejam a mesma edição ou o mesmo testemunho histórico.</Text>
        </View>
      )}
      {sources.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Nenhuma fonte registrada neste dispositivo.</Text></View>
      ) : sources.map((source) => {
        const review = reviewSourceRecord(source);
        return (
          <View key={source.id} style={styles.card}>
            <Text style={styles.sourceKind}>{sourceKindLabel(source.kind).toUpperCase()}</Text>
            <Text style={styles.sourceTitle}>{source.title}</Text>
            <Text style={styles.meta}>ID da fonte: {source.id}</Text>
            {!!source.authorOrInstitution && <Text style={styles.meta}>{source.authorOrInstitution}</Text>}
            <Text style={styles.review}>Cadastro: {review.completeness === "complete" ? "metadados preenchidos" : review.completeness === "partial" ? "incompleto" : "muito incompleto"}</Text>
            {review.missingFields.length > 0 && <Text style={styles.missing}>Faltando: {review.missingFields.join(" · ")}</Text>}
            {review.notes.map((note) => <Text key={note} style={styles.missing}>{note}</Text>)}
            <Pressable onPress={() => Alert.alert("Remover fonte?", "A fonte será removida e seus vínculos em afirmações, cronologia e comparações também serão retirados.", [{ text: "Cancelar", style: "cancel" }, { text: "Remover", style: "destructive", onPress: () => removeSource(source.id) }])} style={styles.removeButton}><Text style={styles.removeText}>REMOVER FONTE</Text></Pressable>
          </View>
        );
      })}
      <Text style={styles.footer}>NEXUS HISTORIA · FONTES LOCAIS · BACKUP DISPONÍVEL NA TELA DE DADOS</Text>
    </ScrollView>
  );
}

function Field(props: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder: string;
  multiline?: boolean;
  autoCapitalize?: "none" | "sentences";
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{props.label}</Text>
      <TextInput
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor="#6F7C8F"
        style={[styles.input, props.multiline && styles.multiline]}
        multiline={props.multiline}
        autoCapitalize={props.autoCapitalize ?? "sentences"}
        autoCorrect={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 42 },
  kicker: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  heading: { color: "#F0F2F5", fontSize: 28, fontWeight: "700", marginTop: 12 },
  subtitle: { color: "#9DA8B7", fontSize: 13, lineHeight: 20, marginTop: 10 },
  notice: { backgroundColor: "#18202B", borderColor: "#394252", borderWidth: 1, borderRadius: 10, padding: 13, marginTop: 18 },
  noticeTitle: { color: "#D6B879", fontSize: 12, fontWeight: "700" },
  noticeText: { color: "#AAB4C1", fontSize: 11, lineHeight: 17, marginTop: 5 },
  section: { color: "#C8A96B", fontSize: 10, letterSpacing: 1.6, fontWeight: "700", marginTop: 25, marginBottom: 12 },
  field: { marginBottom: 12 },
  label: { color: "#AEB8C6", fontSize: 11, marginBottom: 6 },
  input: { backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 9, color: "#F4F6F8", paddingHorizontal: 12, paddingVertical: 12, fontSize: 12 },
  multiline: { minHeight: 78, textAlignVertical: "top" },
  kindRow: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 13 },
  kindButton: { borderWidth: 1, borderColor: "#303B4A", borderRadius: 8, paddingHorizontal: 10, paddingVertical: 9, backgroundColor: "#111925" },
  kindActive: { borderColor: "#C8A96B", backgroundColor: "#29251D" },
  kindText: { color: "#9DA8B7", fontSize: 10 },
  kindTextActive: { color: "#E5CC95", fontWeight: "700" },
  addButton: { backgroundColor: "#C8A96B", borderRadius: 9, padding: 14, alignItems: "center", marginTop: 4 },
  addButtonText: { color: "#111722", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  feedback: { color: "#D6B879", fontSize: 11, lineHeight: 17, marginTop: 10 },
  warning: { borderWidth: 1, borderColor: "#735D36", backgroundColor: "#211D17", padding: 13, borderRadius: 10, marginBottom: 12 },
  warningTitle: { color: "#E2C58B", fontSize: 12, fontWeight: "700" },
  warningText: { color: "#B7AD9B", fontSize: 11, lineHeight: 17, marginTop: 5 },
  empty: { backgroundColor: "#111925", padding: 16, borderRadius: 10 },
  emptyText: { color: "#8793A3", fontSize: 12 },
  card: { backgroundColor: "#111925", borderColor: "#202C3A", borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 10 },
  sourceKind: { color: "#C8A96B", fontSize: 9, letterSpacing: 1, fontWeight: "700" },
  sourceTitle: { color: "#E9EDF2", fontSize: 16, fontWeight: "700", marginTop: 8 },
  meta: { color: "#98A4B3", fontSize: 11, marginTop: 5 },
  review: { color: "#AEB8C6", fontSize: 10, marginTop: 11 },
  missing: { color: "#C6A66C", fontSize: 10, lineHeight: 16, marginTop: 4 },
  removeButton: { alignSelf: "flex-start", borderWidth: 1, borderColor: "#704747", borderRadius: 7, paddingHorizontal: 10, paddingVertical: 8, marginTop: 12 },
  removeText: { color: "#D49A9A", fontSize: 9, fontWeight: "800", letterSpacing: 0.7 },
  footer: { color: "#5D6878", fontSize: 9, letterSpacing: 1, marginTop: 26, textAlign: "center" },
});
