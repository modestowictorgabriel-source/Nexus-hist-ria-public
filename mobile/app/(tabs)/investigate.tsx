import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "expo-router";
import { Image, Linking, ScrollView, StyleSheet, Text, TextInput, Pressable, View, ActivityIndicator } from "react-native";
import { createResearchPlan, type ResearchPlan } from "../../src/core/research-engine";
import { searchScholarlyWorks, type ScholarlySearchResult } from "../../src/core/scholarly-search";
import { searchHistoricalImages, type HistoricalImageResult } from "../../src/core/historical-media";

export default function InvestigateScreen() {
  const router = useRouter();
  const [question, setQuestion] = useState("");
  const [plan, setPlan] = useState<ResearchPlan | null>(null);
  const [results, setResults] = useState<ScholarlySearchResult[]>([]);
  const [images, setImages] = useState<HistoricalImageResult[]>([]);
  const [imageError, setImageError] = useState("");
  const [imagesLoading, setImagesLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchError, setSearchError] = useState("");
  const [loading, setLoading] = useState(false);
  const sourceAbortRef = useRef<AbortController | null>(null);
  const imageAbortRef = useRef<AbortController | null>(null);

  useEffect(() => () => {
    sourceAbortRef.current?.abort();
    imageAbortRef.current?.abort();
  }, []);

  function generate() {
    sourceAbortRef.current?.abort();
    imageAbortRef.current?.abort();
    sourceAbortRef.current = null;
    imageAbortRef.current = null;
    setLoading(false);
    setImagesLoading(false);
    setImages([]);
    setImageError("");
    try {
      setPlan(createResearchPlan(question));
      setError("");
      setResults([]);
      setSearchError("");
    } catch (reason) {
      setPlan(null);
      setError(reason instanceof Error ? reason.message : "Não foi possível criar o plano.");
    }
  }

  async function searchImages() {
    if (!plan) return;
    imageAbortRef.current?.abort();
    const controller = new AbortController();
    imageAbortRef.current = controller;
    setImagesLoading(true);
    setImageError("");
    setImages([]);
    try {
      const found = await searchHistoricalImages(plan.question, { limit: 8, signal: controller.signal });
      if (controller.signal.aborted) return;
      setImages(found);
      if (found.length === 0) setImageError("Nenhuma imagem correspondente foi localizada. Tente termos mais específicos ou nomes de sítios, objetos e instituições.");
    } catch (reason) {
      if (!controller.signal.aborted) setImageError(reason instanceof Error ? reason.message : "Falha ao consultar o catálogo de imagens.");
    } finally {
      if (imageAbortRef.current === controller) {
        imageAbortRef.current = null;
        setImagesLoading(false);
      }
    }
  }

  async function searchSources() {
    if (!plan) return;
    sourceAbortRef.current?.abort();
    const controller = new AbortController();
    sourceAbortRef.current = controller;
    setLoading(true);
    setSearchError("");
    setResults([]);
    try {
      const found = await searchScholarlyWorks(plan.question, {
        perPage: 10,
        signal: controller.signal,
        onProviderResults: (partial) => {
          if (!controller.signal.aborted && sourceAbortRef.current === controller) setResults(partial);
        },
      });
      if (controller.signal.aborted) return;
      setResults(found);
      if (found.length === 0) setSearchError("A busca não retornou registros. Tente termos históricos mais específicos ou em inglês.");
    } catch (reason) {
      if (!controller.signal.aborted) setSearchError(reason instanceof Error ? reason.message : "Falha ao consultar o catálogo acadêmico.");
    } finally {
      if (sourceAbortRef.current === controller) {
        sourceAbortRef.current = null;
        setLoading(false);
      }
    }
  }

  async function openResult(result: ScholarlySearchResult) {
    const url = result.openAccessUrl || result.landingPage || result.doi;
    if (!url) return;
    const target = url.startsWith("http") ? url : `https://doi.org/${url.replace(/^https?:\/\//, "")}`;
    try { await Linking.openURL(target); } catch { setSearchError("Não foi possível abrir o endereço desta publicação."); }
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / RESEARCH ENGINE</Text>
      <Text style={styles.heading}>Central de investigação</Text>
      <Text style={styles.subtitle}>Transforme uma pergunta em um plano de investigação e consulte simultaneamente quatro catálogos: OpenAlex, Crossref, Internet Archive e Library of Congress. Os resultados são pistas documentais, não fatos comprovados.</Text>
      <Pressable style={styles.accountShortcut} onPress={() => router.push("/conta")}><Text style={styles.accountShortcutText}>ENTRAR OU CRIAR CONTA  ↗</Text></Pressable>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>PROTOCOLO DE RIGOR</Text>
        <Text style={styles.noticeText}>Cada resultado é uma pista bibliográfica. É necessário abrir a publicação, conferir autoria, método, contexto, referências e possíveis limitações antes de usá-la como evidência.</Text>
      </View>
      <Text style={styles.label}>PERGUNTA HISTÓRICA</Text>
      <TextInput value={question} onChangeText={setQuestion} placeholder="Ex.: Como sabemos quando a cidade de Ur floresceu?" placeholderTextColor="#718095" style={styles.input} multiline />
      <Pressable style={styles.button} onPress={generate}>
        <Text style={styles.buttonText}>GERAR PLANO DE INVESTIGAÇÃO</Text>
      </Pressable>
      {!!error && <Text style={styles.error}>{error}</Text>}
      {plan && <>
        <View style={styles.resultHeader}>
          <Text style={styles.resultKicker}>PLANO CRIADO</Text>
          <Text style={styles.question}>{plan.question}</Text>
          <Text style={styles.scope}>Recorte: {plan.scope}</Text>
        </View>
        <Section title="PERGUNTAS QUE PRECISAM SER RESPONDIDAS">
          {plan.subquestions.map((item, index) => <Bullet key={item} index={index + 1} text={item} />)}
        </Section>
        <Section title="CONHECIMENTO E CONQUISTAS DA HUMANIDADE">
          {plan.knowledgeDevelopment.map((item, index) => <Bullet key={item} index={index + 1} text={item} />)}
        </Section>
        <Section title="ONDE PROCURAR EVIDÊNCIAS">
          {plan.sourceTargets.map((item, index) => <Bullet key={item} index={index + 1} text={item} />)}
        </Section>
        <Section title="MÉTODO DE INVESTIGAÇÃO">
          {plan.method.map((item, index) => <Bullet key={item} index={index + 1} text={item} />)}
        </Section>
        <Pressable style={[styles.button, styles.searchButton]} onPress={searchSources} disabled={loading}>
          {loading ? <ActivityIndicator color="#101722" /> : <Text style={styles.buttonText}>BUSCAR PUBLICAÇÕES ACADÊMICAS</Text>}
        </Pressable>
        <Text style={styles.providerNote}>Catálogos consultados: OpenAlex, Crossref, Internet Archive e Library of Congress. A busca agrega e remove duplicatas aproximadas por DOI ou título. A disponibilidade depende de cada serviço; metadados não garantem acesso ao texto completo, revisão por pares ou autenticidade documental.</Text>
        <Pressable style={[styles.button, styles.mediaButton]} onPress={searchImages} disabled={imagesLoading}>
          {imagesLoading ? <ActivityIndicator color="#D9E4F2" /> : <Text style={styles.mediaButtonText}>BUSCAR IMAGENS E ARTEFATOS HISTÓRICOS</Text>}
        </Pressable>
        <Text style={styles.providerNote}>Imagens consultadas no Wikimedia Commons, no acervo Open Access do The Metropolitan Museum of Art e na coleção pública do Art Institute of Chicago. As imagens do The Met são exibidas somente quando o registro informa domínio público (CC0). Cada resultado mantém link para a página original e metadados de autoria/licença quando fornecidos. A fotografia de um artefato é documentação moderna do objeto, não prova automática de uma afirmação histórica.</Text>
        {!!imageError && <Text style={styles.error}>{imageError}</Text>}
        {images.length > 0 && <Section title={`MATERIAIS VISUAIS LOCALIZADOS · ${images.length}`}>
          {images.map((item) => <View key={item.id} style={styles.imageCard}>
            <Image source={{ uri: item.thumbnailUrl }} style={styles.historicalImage} resizeMode="contain" />
            <Text style={styles.sourceTitle}>{item.title}</Text>
            {!!item.description && <Text style={styles.meta}>{item.description}</Text>}
            <Text style={styles.meta}>Autor/crédito: {item.creator || item.credit || "Não informado no registro"}</Text>
            <Text style={styles.meta}>Data: {item.date || "Não informada"} · Licença: {item.license || "Verificar na página original"}</Text>
            <Text style={styles.sourceCaution}>{item.caution}</Text>
            <Pressable onPress={() => Linking.openURL(item.sourcePageUrl)}><Text style={styles.openLink}>VER ORIGINAL E CONDIÇÕES DE USO ↗</Text></Pressable>
          </View>)}
        </Section>}
        {!!searchError && <Text style={styles.error}>{searchError}</Text>}
        {results.length > 0 && <Section title={`REGISTROS ENCONTRADOS · ${results.length}`}>
          {results.map((item) => <View key={item.id} style={styles.sourceCard}>
            <Text style={styles.sourceTitle}>{item.title}</Text>
            <Text style={styles.meta}>{[item.provider, item.year, item.venue, item.workType].filter(Boolean).join(" · ") || "Dados bibliográficos parciais"}</Text>
            {!!item.authors.length && <Text style={styles.meta}>Autores: {item.authors.join(", ")}</Text>}
            {!!item.doi && <Text style={styles.doi}>DOI: {item.doi.replace(/^https:\/\/doi.org\//, "")}</Text>}
            <Text style={styles.sourceCaution}>{item.metadataNote}</Text>
            {(item.openAccessUrl || item.landingPage || item.doi) ? <Pressable onPress={() => openResult(item)}><Text style={styles.openLink}>ABRIR PUBLICAÇÃO ↗</Text></Pressable> : <Text style={styles.meta}>Nenhum endereço de acesso fornecido no registro.</Text>}
            <Pressable onPress={() => router.push({ pathname: "/(tabs)/sources", params: {
              title: item.title,
              author: item.authors.join(", "),
              year: item.year ? String(item.year) : "",
              url: item.openAccessUrl || item.landingPage || item.doi || "",
              kind: item.provider === "Library of Congress" ? "other" : "secondary_academic",
              provider: item.provider,
            } })}>
              <Text style={styles.registerLink}>PRÉ-PREENCHER CADASTRO DE FONTE +</Text>
            </Pressable>
          </View>)}
        </Section>}
        <View style={styles.warning}>
          <Text style={styles.warningTitle}>LIMITES E CUIDADOS</Text>
          {plan.cautions.map((item) => <Text key={item} style={styles.warningText}>• {item}</Text>)}
        </View>
        <Text style={styles.footer}>Os resultados ainda não foram adicionados ao seu cadastro de fontes. Confira cada publicação antes de registrá-la.</Text>
      </>}
      <Text style={styles.bottom}>NEXUS HISTORIA · RESEARCH ENGINE 0.3</Text>
    </ScrollView>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>;
}
function Bullet({ index, text }: { index: number; text: string }) {
  return <View style={styles.bullet}><Text style={styles.number}>{String(index).padStart(2, "0")}</Text><Text style={styles.body}>{text}</Text></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 44 },
  kicker: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  heading: { color: "#F0F2F5", fontSize: 28, fontWeight: "700", marginTop: 12 },
  subtitle: { color: "#9DA8B7", fontSize: 13, lineHeight: 20, marginTop: 10 },
  accountShortcut: { alignSelf: "flex-start", borderWidth: 1, borderColor: "#6E5B38", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, marginTop: 14, backgroundColor: "#171C24" },
  accountShortcutText: { color: "#D6B879", fontSize: 10, fontWeight: "800", letterSpacing: 0.7 },
  notice: { backgroundColor: "#18202B", borderColor: "#394252", borderWidth: 1, borderRadius: 10, padding: 13, marginTop: 18 },
  noticeTitle: { color: "#D6B879", fontSize: 10, letterSpacing: 1.2, fontWeight: "800" },
  noticeText: { color: "#AAB4C1", fontSize: 11, lineHeight: 17, marginTop: 6 },
  label: { color: "#C8B98F", fontSize: 10, letterSpacing: 1.2, fontWeight: "700", marginTop: 23, marginBottom: 8 },
  input: { minHeight: 92, textAlignVertical: "top", backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 10, color: "#F4F6F8", padding: 14, fontSize: 13 },
  button: { backgroundColor: "#C8A96B", borderRadius: 9, padding: 15, alignItems: "center", marginTop: 12 },
  searchButton: { marginTop: 24 },
  mediaButton: { backgroundColor: "#26364A", marginTop: 12 },
  mediaButtonText: { color: "#E1E8F0", fontSize: 10, fontWeight: "900", letterSpacing: 0.7 },
  buttonText: { color: "#111722", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  error: { color: "#E5A2A2", fontSize: 11, marginTop: 10, lineHeight: 17 },
  resultHeader: { backgroundColor: "#111925", borderColor: "#303B4A", borderWidth: 1, borderRadius: 11, padding: 15, marginTop: 24 },
  resultKicker: { color: "#C8A96B", fontSize: 9, letterSpacing: 1.5, fontWeight: "800" },
  question: { color: "#F0F2F5", fontSize: 17, fontWeight: "700", marginTop: 9, lineHeight: 24 },
  scope: { color: "#9DA8B7", fontSize: 11, lineHeight: 17, marginTop: 9 },
  section: { marginTop: 23 },
  sectionTitle: { color: "#D6B879", fontSize: 10, letterSpacing: 1.3, fontWeight: "800", marginBottom: 10 },
  bullet: { flexDirection: "row", gap: 11, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: "#1C2734" },
  number: { color: "#C8A96B", fontSize: 10, fontWeight: "800", width: 22, paddingTop: 2 },
  body: { color: "#B7C0CC", fontSize: 12, lineHeight: 18, flex: 1 },
  providerNote: { color: "#8593A5", fontSize: 10, lineHeight: 15, marginTop: 10 },
  imageCard: { backgroundColor: "#121B27", borderColor: "#283546", borderWidth: 1, borderRadius: 10, padding: 13, marginBottom: 10 },
  historicalImage: { width: "100%", height: 190, backgroundColor: "#080C12", borderRadius: 7, marginBottom: 10 },
  sourceCard: { backgroundColor: "#121B27", borderColor: "#283546", borderWidth: 1, borderRadius: 10, padding: 13, marginBottom: 9 },
  sourceTitle: { color: "#E7EBF0", fontSize: 13, lineHeight: 19, fontWeight: "700" },
  meta: { color: "#9DA8B7", fontSize: 10, lineHeight: 15, marginTop: 6 },
  doi: { color: "#C7B17E", fontSize: 10, marginTop: 6 },
  sourceCaution: { color: "#8492A3", fontSize: 9, lineHeight: 14, marginTop: 8 },
  openLink: { color: "#D9BC7F", fontSize: 10, fontWeight: "800", letterSpacing: 0.8, marginTop: 12 },
  registerLink: { color: "#9FB5D0", fontSize: 9, fontWeight: "800", letterSpacing: 0.5, marginTop: 12 },
  warning: { backgroundColor: "#211D17", borderColor: "#735D36", borderWidth: 1, borderRadius: 10, padding: 13, marginTop: 23 },
  warningTitle: { color: "#E2C58B", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  warningText: { color: "#B7AD9B", fontSize: 11, lineHeight: 17, marginTop: 7 },
  footer: { color: "#8D9BAA", fontSize: 10, marginTop: 17, lineHeight: 16 },
  bottom: { color: "#5D6878", fontSize: 9, letterSpacing: 1, marginTop: 27, textAlign: "center" },
});
