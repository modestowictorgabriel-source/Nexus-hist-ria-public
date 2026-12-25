import { useMemo, useState } from "react";
import { Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { KNOWLEDGE_BASE, searchKnowledgeBase, type KnowledgeCategory } from "../../src/core/knowledge-base";

const labels: Record<KnowledgeCategory, string> = {
  civilization: "CIVILIZAÇÃO",
  period: "PERÍODO",
  topic: "TEMA",
  method: "MÉTODO"
};

export default function KnowledgeScreen() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const results = useMemo(() => searchKnowledgeBase(query), [query]);
  const active = results.find((item) => item.id === selected) ?? KNOWLEDGE_BASE.find((item) => item.id === selected);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>NEXUS CORE · CONHECIMENTO</Text>
      <Text style={styles.title}>Base de conhecimento</Text>
      <Text style={styles.subtitle}>Pontos de partida organizados para investigação. Cada verbete indica questões, cautelas e instituições para aprofundar a pesquisa.</Text>
      <TextInput value={query} onChangeText={setQuery} placeholder="Buscar civilização, período ou tema..." placeholderTextColor="#788496" style={styles.search} />
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>ESTADO EDITORIAL: INICIAL</Text>
        <Text style={styles.noticeText}>Estes verbetes são orientações de estudo, não dossiês documentais concluídos. Datas são aproximadas quando indicado; consulte as fontes e registre evidências antes de afirmar conclusões.</Text>
      </View>
      {active ? (
        <View style={styles.detail}>
          <TouchableOpacity onPress={() => setSelected(null)} style={styles.back}><Text style={styles.backText}>← VOLTAR À LISTA</Text></TouchableOpacity>
          <Text style={styles.tag}>{labels[active.category]}</Text>
          <Text style={styles.detailTitle}>{active.title}</Text>
          <Text style={styles.meta}>{active.region}</Text>
          <Text style={styles.meta}>{active.dateLabel}</Text>
          <Text style={styles.section}>VISÃO GERAL</Text>
          <Text style={styles.body}>{active.summary}</Text>
          <Text style={styles.section}>PERGUNTAS PARA INVESTIGAR</Text>
          {active.questions.map((q) => <Text key={q} style={styles.bullet}>• {q}</Text>)}
          <Text style={styles.section}>CUIDADOS DE INTERPRETAÇÃO</Text>
          {active.cautions.map((c) => <Text key={c} style={styles.bullet}>• {c}</Text>)}
          <Text style={styles.section}>PONTOS DE PARTIDA BIBLIOGRÁFICOS</Text>
          {active.sourceLeads.map((source) => <TouchableOpacity key={source.institution + source.title} onPress={() => Linking.openURL(source.url)} style={styles.source}><Text style={styles.sourceName}>{source.institution}</Text><Text style={styles.sourceTitle}>{source.title} ↗</Text></TouchableOpacity>)}
          <Text style={styles.disclaimer}>A presença de uma instituição nesta lista não significa que cada afirmação deste verbete foi verificada por ela. Abra o catálogo, identifique o item específico e registre sua procedência.</Text>
        </View>
      ) : (
        <>
          <Text style={styles.count}>{results.length} VERBETE(S) ENCONTRADO(S)</Text>
          {results.map((entry) => <TouchableOpacity key={entry.id} onPress={() => setSelected(entry.id)} style={styles.card}>
            <View style={styles.cardTop}><Text style={styles.tag}>{labels[entry.category]}</Text><Text style={styles.arrow}>↗</Text></View>
            <Text style={styles.cardTitle}>{entry.title}</Text>
            <Text style={styles.cardMeta}>{entry.region} · {entry.dateLabel}</Text>
            <Text style={styles.cardSummary} numberOfLines={3}>{entry.summary}</Text>
          </TouchableOpacity>)}
          {results.length === 0 && <Text style={styles.empty}>Nenhum verbete corresponde à busca. Tente outro termo.</Text>}
        </>
      )}
      <Text style={styles.footer}>NEXUS HISTORIA · BASE INICIAL · CONTEÚDO EM REVISÃO</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 20, paddingTop: 27, paddingBottom: 44 },
  eyebrow: { color: "#C8A96B", fontSize: 10, letterSpacing: 1.8, fontWeight: "700" },
  title: { color: "#F1F4F8", fontSize: 29, fontWeight: "800", marginTop: 10 },
  subtitle: { color: "#A5AFBD", fontSize: 13, lineHeight: 20, marginTop: 10 },
  search: { backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 10, color: "#F3F5F8", paddingHorizontal: 14, paddingVertical: 13, marginTop: 20, fontSize: 13 },
  notice: { backgroundColor: "#171B22", borderColor: "#655536", borderWidth: 1, borderRadius: 10, padding: 14, marginTop: 14 },
  noticeTitle: { color: "#D6B879", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  noticeText: { color: "#B4BCC7", fontSize: 11, lineHeight: 17, marginTop: 7 },
  count: { color: "#758194", fontSize: 9, letterSpacing: 1.2, marginTop: 23, marginBottom: 10 },
  card: { backgroundColor: "#111925", borderColor: "#202C3A", borderWidth: 1, borderRadius: 11, padding: 15, marginBottom: 9 },
  cardTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  tag: { color: "#D6B879", fontSize: 9, letterSpacing: 1, fontWeight: "800" },
  arrow: { color: "#8A96A7", fontSize: 17 },
  cardTitle: { color: "#EDF1F5", fontSize: 17, fontWeight: "700", marginTop: 8 },
  cardMeta: { color: "#8490A1", fontSize: 10, marginTop: 5, lineHeight: 15 },
  cardSummary: { color: "#ADB6C2", fontSize: 12, lineHeight: 18, marginTop: 9 },
  detail: { backgroundColor: "#111925", borderColor: "#263344", borderWidth: 1, borderRadius: 12, padding: 16, marginTop: 20 },
  back: { alignSelf: "flex-start", paddingVertical: 8, marginBottom: 10 },
  backText: { color: "#D6B879", fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  detailTitle: { color: "#F1F4F8", fontSize: 25, fontWeight: "800", marginTop: 8 },
  meta: { color: "#8D99AA", fontSize: 11, marginTop: 6, lineHeight: 16 },
  section: { color: "#D6B879", fontSize: 10, fontWeight: "800", letterSpacing: 1.1, marginTop: 22, marginBottom: 9 },
  body: { color: "#C1C9D3", fontSize: 13, lineHeight: 21 },
  bullet: { color: "#B7C0CC", fontSize: 12, lineHeight: 19, marginBottom: 7 },
  source: { borderTopColor: "#283445", borderTopWidth: 1, paddingVertical: 11 },
  sourceName: { color: "#E5EAF0", fontSize: 12, fontWeight: "700" },
  sourceTitle: { color: "#D6B879", fontSize: 11, marginTop: 4 },
  disclaimer: { color: "#7E8999", fontSize: 10, lineHeight: 16, marginTop: 15 },
  empty: { color: "#A5AFBD", fontSize: 12, paddingVertical: 25 },
  footer: { color: "#5D6878", fontSize: 9, letterSpacing: 1, marginTop: 25, textAlign: "center" }
});
