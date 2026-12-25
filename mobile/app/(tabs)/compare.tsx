import { useState } from "react";
import { useResearchWorkspace } from "../../src/core/research-store";
import { Alert, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from "react-native";
import {
  reviewSourceComparison,
  type ComparisonCategory,
  type SourceComparison,
} from "../../src/core/source-comparison";

const categories: ComparisonCategory[] = [
  "factual_contradiction",
  "interpretive_disagreement",
  "chronology_difference",
  "scope_or_definition",
  "no_direct_conflict",
  "uncertain",
];
const labels: Record<ComparisonCategory, string> = {
  factual_contradiction: "Possível contradição factual",
  interpretive_disagreement: "Divergência de interpretação",
  chronology_difference: "Diferença de cronologia/datação",
  scope_or_definition: "Diferença de escopo/definição",
  no_direct_conflict: "Sem conflito direto",
  uncertain: "Ainda não sei",
};

export default function CompareScreen() {
  const { sources, comparisons, addComparison, removeComparison, ready, storageError } = useResearchWorkspace();
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState<ComparisonCategory>("uncertain");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [sourceA, setSourceA] = useState("");
  const [sourceB, setSourceB] = useState("");
  const [excerptA, setExcerptA] = useState("");
  const [excerptB, setExcerptB] = useState("");
  const [locatorA, setLocatorA] = useState("");
  const [locatorB, setLocatorB] = useState("");
  const [contextA, setContextA] = useState("");
  const [contextB, setContextB] = useState("");
  const [notes, setNotes] = useState("");
  const [report, setReport] = useState<string[] | null>(null);
  const [warnings, setWarnings] = useState<string[]>([]);

  function review() {
    const comparison: SourceComparison = {
      id: `cmp-${Date.now()}`,
      subject,
      category,
      positionA: {
        summary: a,
        sourceIds: sourceA.split(",").map((value) => value.trim()).filter(Boolean),
        excerpt: excerptA,
        locator: locatorA,
        context: contextA,
      },
      positionB: {
        summary: b,
        sourceIds: sourceB.split(",").map((value) => value.trim()).filter(Boolean),
        excerpt: excerptB,
        locator: locatorB,
        context: contextB,
      },
      reviewerNotes: notes,
      createdAt: new Date().toISOString(),
    };
    const result = reviewSourceComparison(comparison, sources);
    if (result.warnings.length === 0 && subject.trim() && a.trim() && b.trim()) addComparison(comparison);
    setReport(result.report);
    setWarnings(result.warnings);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / COMPARISON ENGINE</Text>
      <Text style={styles.heading}>Comparar fontes</Text>
      <Text style={styles.subtitle}>Registre duas posições, os trechos que as sustentam e o tipo de divergência. A classificação é uma hipótese de trabalho escolhida pelo pesquisador — não um veredito automático.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>{ready ? `FONTES DISPONÍVEIS · ${sources.length}` : "CARREGANDO CADASTRO"}</Text>
        {!!storageError && <Text style={styles.noticeText}>{storageError}</Text>}
        <Text style={styles.noticeTitle}>REGRA DE INTEGRIDADE</Text>
        <Text style={styles.noticeText}>Duas interpretações diferentes não são necessariamente uma contradição factual. Compare primeiro o assunto, o período, o lugar, as definições e o contexto de cada fonte.</Text>
      </View>

      <Field label="Assunto específico" value={subject} onChangeText={setSubject} placeholder="Ex.: data de fundação de uma cidade" />
      <Text style={styles.label}>TIPO DE DIVERGÊNCIA (CLASSIFICAÇÃO PROVISÓRIA)</Text>
      <View style={styles.choices}>
        {categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={[styles.choice, category === item && styles.choiceActive]}>
          <Text style={[styles.choiceText, category === item && styles.choiceTextActive]}>{labels[item]}</Text>
        </Pressable>)}
      </View>

      <Text style={styles.section}>POSIÇÃO A</Text>
      <Field label="O que esta fonte/autor sustenta?" value={a} onChangeText={setA} placeholder="Resuma a afirmação sem distorcer o argumento." multiline />
      <Field label="ID(s) da fonte no cadastro (separados por vírgula)" value={sourceA} onChangeText={setSourceA} placeholder="Ex.: src-001" />
      <Field label="Trecho curto / transcrição" value={excerptA} onChangeText={setExcerptA} placeholder="Registre as palavras exatas e use [...] para cortes." multiline />
      <Field label="Localização do trecho" value={locatorA} onChangeText={setLocatorA} placeholder="Página, capítulo, linha, inscrição..." />
      <Field label="Contexto e limitações" value={contextA} onChangeText={setContextA} placeholder="Data, autoria, público, gênero, preservação..." multiline />

      <Text style={styles.section}>POSIÇÃO B</Text>
      <Field label="O que esta fonte/autor sustenta?" value={b} onChangeText={setB} placeholder="Resuma a segunda afirmação." multiline />
      <Field label="ID(s) da fonte no cadastro (separados por vírgula)" value={sourceB} onChangeText={setSourceB} placeholder="Ex.: src-002" />
      <Field label="Trecho curto / transcrição" value={excerptB} onChangeText={setExcerptB} placeholder="Registre as palavras exatas e use [...] para cortes." multiline />
      <Field label="Localização do trecho" value={locatorB} onChangeText={setLocatorB} placeholder="Página, capítulo, linha, inscrição..." />
      <Field label="Contexto e limitações" value={contextB} onChangeText={setContextB} placeholder="Data, autoria, público, gênero, preservação..." multiline />

      <Text style={styles.section}>ANÁLISE DO PESQUISADOR</Text>
      <Field label="Por que você escolheu essa classificação?" value={notes} onChangeText={setNotes} placeholder="Explique se as afirmações tratam do mesmo fato, período e definição." multiline />
      <Pressable style={styles.button} onPress={review}><Text style={styles.buttonText}>GERAR RELATÓRIO DE COMPARAÇÃO</Text></Pressable>

      {report && <View style={styles.report}>
        <Text style={styles.reportTitle}>RELATÓRIO ESTRUTURAL</Text>
        {report.map((line, index) => <Text key={index} style={styles.reportText}>• {line}</Text>)}
        <Text style={styles.warningTitle}>PONTOS A COMPLETAR / CONFERIR</Text>
        {warnings.length === 0 ? <Text style={styles.reportText}>Nenhum aviso estrutural. Isso não confirma a qualidade histórica da comparação.</Text> : warnings.map((line, index) => <Text key={index} style={styles.warningText}>• {line}</Text>)}
      </View>}
      <Text style={styles.section}>COMPARAÇÕES SALVAS · {comparisons.length}</Text>
      {comparisons.map((item) => <View key={item.id} style={styles.report}>
        <Text style={styles.reportTitle}>{item.subject || "Assunto não informado"}</Text>
        <Text style={styles.reportText}>{labels[item.category]}</Text>
        <Text style={styles.reportText}>A: {item.positionA.summary}</Text>
        <Text style={styles.reportText}>B: {item.positionB.summary}</Text>
        <Text style={styles.reportText}>Registrada em: {new Date(item.createdAt).toLocaleString()}</Text>
        <Pressable style={styles.removeButton} onPress={() => Alert.alert("Excluir comparação?", "Este relatório será removido do armazenamento local.", [{ text: "Cancelar", style: "cancel" }, { text: "Excluir", style: "destructive", onPress: () => removeComparison(item.id) }])}><Text style={styles.removeText}>EXCLUIR COMPARAÇÃO</Text></Pressable>
      </View>)}
      <Text style={styles.footer}>As comparações ficam no armazenamento local. Use a tela Backup para exportar ou restaurar uma cópia JSON; ainda não há sincronização em nuvem.</Text>
    </ScrollView>
  );
}

function Field(props: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; multiline?: boolean }) {
  return <View style={styles.field}>
    <Text style={styles.label}>{props.label}</Text>
    <TextInput value={props.value} onChangeText={props.onChangeText} placeholder={props.placeholder} placeholderTextColor="#6F7C8F" style={[styles.input, props.multiline && styles.multiline]} multiline={props.multiline} />
  </View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 44 },
  kicker: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  heading: { color: "#F0F2F5", fontSize: 28, fontWeight: "700", marginTop: 12 },
  subtitle: { color: "#9DA8B7", fontSize: 13, lineHeight: 20, marginTop: 10 },
  notice: { backgroundColor: "#18202B", borderColor: "#394252", borderWidth: 1, borderRadius: 10, padding: 13, marginTop: 18, marginBottom: 20 },
  noticeTitle: { color: "#D6B879", fontSize: 10, letterSpacing: 1, fontWeight: "800" },
  noticeText: { color: "#AAB4C1", fontSize: 11, lineHeight: 17, marginTop: 6 },
  field: { marginBottom: 12 },
  label: { color: "#AEB8C6", fontSize: 11, marginBottom: 6 },
  input: { backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 9, color: "#F4F6F8", paddingHorizontal: 12, paddingVertical: 12, fontSize: 12 },
  multiline: { minHeight: 72, textAlignVertical: "top" },
  section: { color: "#C8A96B", fontSize: 10, letterSpacing: 1.6, fontWeight: "800", marginTop: 24, marginBottom: 12 },
  choices: { gap: 7, marginBottom: 10 },
  choice: { backgroundColor: "#111925", borderWidth: 1, borderColor: "#303B4A", padding: 11, borderRadius: 8 },
  choiceActive: { borderColor: "#C8A96B", backgroundColor: "#29251D" },
  choiceText: { color: "#9DA8B7", fontSize: 11 },
  choiceTextActive: { color: "#E5CC95", fontWeight: "700" },
  button: { backgroundColor: "#C8A96B", borderRadius: 9, padding: 15, alignItems: "center", marginTop: 12 },
  buttonText: { color: "#111722", fontSize: 10, fontWeight: "900", letterSpacing: 0.7 },
  report: { backgroundColor: "#111925", borderColor: "#394252", borderWidth: 1, borderRadius: 10, padding: 14, marginTop: 20 },
  reportTitle: { color: "#D6B879", fontSize: 11, fontWeight: "800", letterSpacing: 1, marginBottom: 10 },
  reportText: { color: "#B7C0CC", fontSize: 11, lineHeight: 17, marginTop: 6 },
  warningTitle: { color: "#E2C58B", fontSize: 10, fontWeight: "800", marginTop: 16 },
  warningText: { color: "#D0A77C", fontSize: 10, lineHeight: 16, marginTop: 6 },
  removeButton: { alignSelf: "flex-start", borderWidth: 1, borderColor: "#704747", borderRadius: 7, paddingHorizontal: 10, paddingVertical: 8, marginTop: 12 },
  removeText: { color: "#D49A9A", fontSize: 9, fontWeight: "800", letterSpacing: 0.7 },
  footer: { color: "#7D8999", fontSize: 10, lineHeight: 16, marginTop: 22 },
});
