import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";
import { useNexusAuth } from "../../src/core/auth-context";

const topics = ["Mesopotâmia", "Egito Antigo", "Roma", "Grécia", "Idade Média"];

export default function HomeScreen() {
  const [query, setQuery] = useState("");
  const { user, role } = useNexusAuth();

  function search() {
    router.push({ pathname: "/explore", params: { q: query.trim() } });
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.topline}>
        <Text style={styles.brand}>NEXUS <Text style={styles.brandAccent}>HISTORIA</Text></Text>
        {user ? <TouchableOpacity style={styles.status} onPress={() => router.push("/conta")}><View style={styles.dot} /><Text style={styles.statusText}>{role === "admin" ? "ADMINISTRADOR" : "MINHA CONTA"}</Text></TouchableOpacity> : <View style={styles.status}><View style={styles.dot} /><Text style={styles.statusText}>MODO CONVIDADO · ACESSO LIVRE</Text></View>}
      </View>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>HISTÓRIA COM RIGOR E CONTEXTO</Text>
        <Text style={styles.heading}>O passado merece{"\n"}mais que uma resposta.</Text>
        <Text style={styles.subtitle}>Investigue acontecimentos, compare fontes e separe evidências de interpretações.</Text>
        <View style={styles.searchBox}>
          <TextInput value={query} onChangeText={setQuery} onSubmitEditing={search} placeholder="O que você quer investigar?" placeholderTextColor="#7F899B" style={styles.input} returnKeyType="search" />
          <TouchableOpacity onPress={search} style={styles.searchButton} accessibilityRole="button" accessibilityLabel="Pesquisar"><Text style={styles.searchButtonText}>→</Text></TouchableOpacity>
        </View>
        <Text style={styles.helper}>Ex.: escrita cuneiforme, faraós, queda de Roma...</Text>
        {!user && <TouchableOpacity onPress={() => router.push("/conta")} style={styles.accountLink}><Text style={styles.accountLinkText}>Já tem conta ou quer criar uma? Entrar / cadastrar ↗</Text></TouchableOpacity>}
      </View>

      <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Explorar períodos</Text><Text style={styles.sectionMeta}>TEMAS INICIAIS</Text></View>
      <View style={styles.topicGrid}>
        {topics.map((topic, i) => <TouchableOpacity key={topic} style={styles.topic} onPress={() => router.push({ pathname: "/explore", params: { q: topic } })}><Text style={styles.topicNumber}>0{i + 1}</Text><Text style={styles.topicName}>{topic}</Text><Text style={styles.topicArrow}>↗</Text></TouchableOpacity>)}
      </View>

      <View style={styles.feature}>
        <Text style={styles.featureLabel}>COMO O NEXUS INVESTIGA</Text>
        <Text style={styles.featureTitle}>Nenhuma afirmação sem contexto.</Text>
        <Text style={styles.featureText}>Cada pesquisa deve distinguir registros primários, estudos acadêmicos, interpretações e pontos ainda debatidos.</Text>
        <TouchableOpacity onPress={() => router.push("/metodologia")} style={styles.textLink}><Text style={styles.textLinkText}>Conhecer a metodologia  ↗</Text></TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => router.push("/backup")} style={styles.backupLink}><Text style={styles.backupLinkText}>Abrir backup e restauração de dados ↗</Text></TouchableOpacity>
      <Text style={styles.footer}>NEXUS HISTORIA · VERSÃO DE DESENVOLVIMENTO 0.1</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 24, paddingBottom: 42 },
  topline: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 42, flexWrap: "wrap", gap: 12 },
  brand: { color: "#F1F4F8", fontSize: 16, fontWeight: "800", letterSpacing: 1.4 },
  brandAccent: { color: "#C8A96B" },
  status: { flexDirection: "row", alignItems: "center", gap: 7, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, borderColor: "#293445" },
  dot: { width: 6, height: 6, borderRadius: 4, backgroundColor: "#C8A96B" },
  statusText: { color: "#8993A4", fontSize: 9, letterSpacing: 1.2 },
  hero: { paddingVertical: 24 },
  eyebrow: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700", marginBottom: 17 },
  heading: { color: "#F3F0E9", fontSize: 37, lineHeight: 43, fontWeight: "700", letterSpacing: -1.1 },
  subtitle: { color: "#A5AFBD", fontSize: 14, lineHeight: 22, marginTop: 16, maxWidth: 440 },
  searchBox: { flexDirection: "row", backgroundColor: "#151D29", borderWidth: 1, borderColor: "#293445", borderRadius: 12, padding: 6, marginTop: 27, alignItems: "center" },
  input: { flex: 1, color: "#F4F6F8", paddingHorizontal: 12, paddingVertical: 11, fontSize: 13, minWidth: 0 },
  searchButton: { width: 43, height: 43, borderRadius: 9, backgroundColor: "#C8A96B", alignItems: "center", justifyContent: "center" },
  searchButtonText: { color: "#10151D", fontSize: 25, fontWeight: "700" },
  helper: { color: "#758194", fontSize: 10, marginTop: 10 },
  accountLink: { alignSelf: "flex-start", marginTop: 16, paddingVertical: 8 },
  accountLinkText: { color: "#D6B879", fontSize: 11, fontWeight: "700" },
  sectionHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 35, marginBottom: 14 },
  sectionTitle: { color: "#E9EDF2", fontSize: 17, fontWeight: "700" },
  sectionMeta: { color: "#758194", fontSize: 9, letterSpacing: 1.1 },
  topicGrid: { gap: 9 },
  topic: { flexDirection: "row", alignItems: "center", backgroundColor: "#111925", borderColor: "#202C3A", borderWidth: 1, borderRadius: 10, paddingHorizontal: 15, paddingVertical: 15 },
  topicNumber: { color: "#C8A96B", fontSize: 10, width: 34, fontWeight: "700" },
  topicName: { color: "#E5EAF0", fontSize: 13, fontWeight: "600", flex: 1 },
  topicArrow: { color: "#7E8999", fontSize: 16 },
  feature: { backgroundColor: "#121A25", borderColor: "#293445", borderWidth: 1, borderRadius: 13, padding: 19, marginTop: 29 },
  featureLabel: { color: "#C8A96B", fontSize: 9, letterSpacing: 1.6, fontWeight: "700" },
  featureTitle: { color: "#EDF0F4", fontSize: 20, fontWeight: "700", marginTop: 12 },
  featureText: { color: "#9DA8B7", fontSize: 12, lineHeight: 19, marginTop: 9 },
  textLink: { marginTop: 17, alignSelf: "flex-start", paddingVertical: 6 },
  textLinkText: { color: "#D6B879", fontSize: 12, fontWeight: "700" },
  backupLink: { alignSelf: "flex-start", marginTop: 18, paddingVertical: 8 },
  backupLinkText: { color: "#D6B879", fontSize: 11, fontWeight: "700" },
  footer: { color: "#5D6878", fontSize: 9, letterSpacing: 1, marginTop: 28, textAlign: "center" },
});
