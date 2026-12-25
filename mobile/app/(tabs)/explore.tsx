import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useLocalSearchParams } from "expo-router";

const entries = [
  { title: "Mesopotâmia", period: "ANTIGUIDADE", summary: "Cidades, escrita cuneiforme, redes comerciais e formações políticas entre os rios Tigre e Eufrates.", tags: "suméria acádia babilônia assíria uruk" },
  { title: "Egito Antigo", period: "ANTIGUIDADE", summary: "Organização do Estado, religião, cultura material, cronologia dinástica e relações com povos vizinhos.", tags: "faraó pirâmides nilo hieróglifos" },
  { title: "Grécia Antiga", period: "ANTIGUIDADE", summary: "Cidades-Estado, conflitos, pensamento, práticas religiosas e diversidade do mundo grego.", tags: "atenas esparta democracia filosofia" },
  { title: "Roma Antiga", period: "ANTIGUIDADE", summary: "Da cidade-Estado ao império: instituições, expansão, sociedade, economia e transformações políticas.", tags: "república império júlio césar queda" },
  { title: "Idade Média", period: "PERÍODO MEDIEVAL", summary: "Sociedades diversas, poderes locais, comércio, religião, cidades e conexões afro-eurasiáticas.", tags: "feudalismo bizâncio islã cruzadas" },
];

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(typeof params.q === "string" ? params.q : "");
  const filtered = useMemo(() => entries.filter(item => (item.title + " " + item.summary + " " + item.tags).toLowerCase().includes(query.toLowerCase().trim())), [query]);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / PESQUISA</Text>
      <Text style={styles.heading}>Biblioteca de temas</Text>
      <Text style={styles.subtitle}>Explore os assuntos disponíveis nesta versão inicial. Os textos abaixo são descrições introdutórias, não resultados de pesquisa documental.</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Filtrar por tema ou palavra-chave..." placeholderTextColor="#778397" style={styles.input} />
      <Text style={styles.count}>{filtered.length} {filtered.length === 1 ? "TEMA" : "TEMAS"} ENCONTRADOS</Text>
      {filtered.map((item, index) => <View key={item.title} style={styles.card}><View style={styles.cardTop}><Text style={styles.number}>DOSSIÊ 0{index + 1}</Text><Text style={styles.period}>{item.period}</Text></View><Text style={styles.title}>{item.title}</Text><Text style={styles.summary}>{item.summary}</Text><View style={styles.rule} /><Text style={styles.note}>Estado: catálogo demonstrativo · fontes ainda não vinculadas</Text></View>)}
      {filtered.length === 0 && <View style={styles.empty}><Text style={styles.emptyTitle}>Nenhum tema encontrado</Text><Text style={styles.summary}>Tente outro termo ou volte à página inicial para explorar os períodos.</Text></View>}
      <Text style={styles.footer}>NEXUS HISTORIA · CATÁLOGO INICIAL</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 42 },
  kicker: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  heading: { color: "#F0F2F5", fontSize: 29, fontWeight: "700", marginTop: 12 },
  subtitle: { color: "#9DA8B7", fontSize: 13, lineHeight: 20, marginTop: 10 },
  input: { backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 10, color: "#F4F6F8", paddingHorizontal: 14, paddingVertical: 14, marginTop: 23, fontSize: 13 },
  count: { color: "#788496", fontSize: 9, letterSpacing: 1.5, marginTop: 24, marginBottom: 12 },
  card: { backgroundColor: "#111925", borderColor: "#202C3A", borderWidth: 1, borderRadius: 12, padding: 17, marginBottom: 11 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  number: { color: "#C8A96B", fontSize: 9, letterSpacing: 1, fontWeight: "700" },
  period: { color: "#778397", fontSize: 9, letterSpacing: 1 },
  title: { color: "#E9EDF2", fontSize: 18, fontWeight: "700", marginTop: 12 },
  summary: { color: "#A1ACBA", fontSize: 12, lineHeight: 19, marginTop: 8 },
  rule: { height: 1, backgroundColor: "#263241", marginTop: 15, marginBottom: 11 },
  note: { color: "#778397", fontSize: 10 },
  empty: { backgroundColor: "#111925", borderRadius: 12, padding: 18, marginTop: 10 },
  emptyTitle: { color: "#E9EDF2", fontSize: 16, fontWeight: "700" },
  footer: { color: "#5D6878", fontSize: 9, letterSpacing: 1, marginTop: 26, textAlign: "center" },
});
