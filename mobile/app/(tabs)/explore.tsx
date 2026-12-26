import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams } from "expo-router";
import { searchScholarlyWorks, type ScholarlySearchResult } from "../../src/core/scholarly-search";
import { searchHistoricalImages, type HistoricalImageResult } from "../../src/core/historical-media";

const palette = {
  background: "#090D14",
  card: "#111925",
  border: "#293445",
  text: "#F0F2F5",
  muted: "#9DA8B7",
  accent: "#C8A96B",
  dim: "#778397",
};

export default function ExploreScreen() {
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(typeof params.q === "string" ? params.q : "");
  const [works, setWorks] = useState<ScholarlySearchResult[]>([]);
  const [images, setImages] = useState<HistoricalImageResult[]>([]);
  const [loadingWorks, setLoadingWorks] = useState(false);
  const [loadingImages, setLoadingImages] = useState(false);
  const [errorWorks, setErrorWorks] = useState("");
  const [errorImages, setErrorImages] = useState("");
  const [searched, setSearched] = useState(false);
  const [providerCount, setProviderCount] = useState(0);
  const activeController = useRef<AbortController | null>(null);
  const searchGeneration = useRef(0);

  const runSearch = useCallback(async (rawQuery: string) => {
    activeController.current?.abort();
    const generation = ++searchGeneration.current;
    const clean = rawQuery.trim().replace(/\s+/g, " ");
    if (clean.length < 3) {
      setErrorWorks("Digite pelo menos 3 caracteres para pesquisar.");
      setWorks([]);
      setImages([]);
      setLoadingWorks(false);
      setLoadingImages(false);
      setSearched(false);
      return;
    }

    setSearched(true);
    setLoadingWorks(true);
    setLoadingImages(true);
    setErrorWorks("");
    setErrorImages("");
    setWorks([]);
    setImages([]);
    setProviderCount(0);

    const controller = new AbortController();
    activeController.current = controller;
    const scholarlyTask = searchScholarlyWorks(clean, {
      perPage: 8,
      signal: controller.signal,
      onProviderResults: (partial) => { if (generation === searchGeneration.current) setWorks(partial); },
    }).then((results) => {
      if (generation !== searchGeneration.current) return results;
      setWorks(results);
      setProviderCount(new Set(results.map((item) => item.provider)).size);
      setLoadingWorks(false);
      return results;
    }).catch((reason) => {
      if (generation !== searchGeneration.current) return [];
      setErrorWorks(reason instanceof Error ? reason.message : "Não foi possível consultar os catálogos acadêmicos.");
      setLoadingWorks(false);
      return [];
    });

    const imageTask = searchHistoricalImages(clean, { limit: 8, signal: controller.signal })
      .then((results) => {
        if (generation !== searchGeneration.current) return results;
        setImages(results);
        setLoadingImages(false);
        return results;
      })
      .catch((reason) => {
        if (generation !== searchGeneration.current) return [];
        setErrorImages(reason instanceof Error ? reason.message : "Não foi possível consultar os acervos de imagens.");
        setLoadingImages(false);
        return [];
      });

    await Promise.all([scholarlyTask, imageTask]);
    if (generation === searchGeneration.current) activeController.current = null;
  }, []);

  useEffect(() => {
    if (typeof params.q === "string" && params.q.trim()) {
      setQuery(params.q);
      void runSearch(params.q);
    }
  }, [params.q, runSearch]);

  useEffect(() => () => {
    searchGeneration.current += 1;
    activeController.current?.abort();
  }, []);

  const openSource = (url?: string) => {
    if (url && (url.startsWith("https://") || url.startsWith("http://"))) {
      void Linking.openURL(url).catch(() => {
        setErrorWorks("Não foi possível abrir este endereço neste dispositivo.");
      });
    }
  };

  const submitSearch = () => void runSearch(query);

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / INVESTIGAÇÃO HISTÓRICA</Text>
      <Text style={styles.heading}>Pesquisar evidências e estudos</Text>
      <Text style={styles.subtitle}>
        Consulte catálogos acadêmicos, arquivos e coleções museológicas. Os resultados são pistas bibliográficas e registros de acervo: cada fonte precisa ser aberta, examinada e contextualizada antes de sustentar uma conclusão.
      </Text>

      <View style={styles.searchBox}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submitSearch}
          placeholder="Ex.: comércio no Egito Antigo"
          placeholderTextColor={palette.dim}
          style={styles.input}
          returnKeyType="search"
          accessibilityLabel="Tema histórico para pesquisar"
        />
        <Pressable onPress={submitSearch} style={styles.searchButton} accessibilityRole="button">
          <Text style={styles.searchButtonText}>PESQUISAR</Text>
        </Pressable>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Estudos e documentos catalogados</Text>
        <Text style={styles.sectionMeta}>OPENALEX · CROSSREF · INTERNET ARCHIVE · LOC</Text>
      </View>
      {loadingWorks && (
        <View style={styles.loading}><ActivityIndicator color={palette.accent} /><Text style={styles.loadingText}>Consultando catálogos acadêmicos e arquivos...</Text></View>
      )}
      {!!errorWorks && <Text style={styles.error}>{errorWorks}</Text>}
      {searched && !loadingWorks && works.length > 0 && (
        <Text style={styles.resultMeta}>{works.length} REGISTROS · {providerCount} CATÁLOGO(S) COM RESULTADOS</Text>
      )}
      {works.map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.provider}>{item.provider.toUpperCase()}</Text>
          <Text style={styles.resultTitle}>{item.title}</Text>
          {!!item.authors.length && <Text style={styles.meta}>Autoria: {item.authors.join(", ")}</Text>}
          <Text style={styles.meta}>
            {[item.year, item.venue, item.workType].filter(Boolean).join(" · ") || "Metadados bibliográficos incompletos"}
          </Text>
          {!!item.doi && <Text style={styles.meta}>DOI: {item.doi}</Text>}
          <Text style={styles.caution}>{item.metadataNote}</Text>
          <Pressable onPress={() => openSource(item.openAccessUrl || item.landingPage)} disabled={!item.openAccessUrl && !item.landingPage}>
            <Text style={styles.link}>{item.openAccessUrl ? "ABRIR TEXTO / ACESSO ABERTO ↗" : "ABRIR REGISTRO ORIGINAL ↗"}</Text>
          </Pressable>
        </View>
      ))}
      {searched && !loadingWorks && !errorWorks && works.length === 0 && (
        <Text style={styles.empty}>Nenhum registro retornou para esta consulta nos catálogos disponíveis.</Text>
      )}

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Imagens de acervos históricos</Text>
        <Text style={styles.sectionMeta}>WIKIMEDIA COMMONS · THE MET</Text>
      </View>
      {loadingImages && (
        <View style={styles.loading}><ActivityIndicator color={palette.accent} /><Text style={styles.loadingText}>Consultando coleções e metadados de imagem...</Text></View>
      )}
      {!!errorImages && <Text style={styles.error}>{errorImages}</Text>}
      {images.map((item) => (
        <View key={item.id} style={styles.imageCard}>
          <Image source={{ uri: item.thumbnailUrl }} style={styles.image} resizeMode="contain" />
          <View style={styles.imageDetails}>
            <Text style={styles.resultTitle}>{item.title}</Text>
            <Text style={styles.provider}>{item.provider.toUpperCase()}</Text>
            {!!item.creator && <Text style={styles.meta}>Criador: {item.creator}</Text>}
            {!!item.date && <Text style={styles.meta}>Data informada: {item.date}</Text>}
            {!!item.license && <Text style={styles.meta}>Licença: {item.license}</Text>}
            {!!item.credit && <Text style={styles.meta}>Crédito: {item.credit}</Text>}
            {!!item.description && <Text style={styles.meta}>{item.description}</Text>}
            <Text style={styles.caution}>{item.caution}</Text>
            <Pressable onPress={() => openSource(item.sourcePageUrl)}>
              <Text style={styles.link}>VER FICHA ORIGINAL E PROCEDÊNCIA ↗</Text>
            </Pressable>
          </View>
        </View>
      ))}
      {searched && !loadingImages && !errorImages && images.length === 0 && (
        <Text style={styles.empty}>Nenhuma imagem correspondente foi encontrada nos acervos consultados.</Text>
      )}

      {!searched && (
        <View style={styles.noteCard}>
          <Text style={styles.noteTitle}>Como interpretar os resultados</Text>
          <Text style={styles.noteText}>• Um registro de catálogo não garante que o material seja uma fonte primária.</Text>
          <Text style={styles.noteText}>• Um artigo ou livro encontrado não significa, por si só, consenso acadêmico.</Text>
          <Text style={styles.noteText}>• Uma imagem de objeto não comprova automaticamente um acontecimento.</Text>
          <Text style={styles.noteText}>• A pesquisa atual reúne fontes e metadados; ainda não produz uma síntese por IA com leitura integral de cada documento.</Text>
        </View>
      )}
      <Text style={styles.footer}>NEXUS HISTORIA · PESQUISA DOCUMENTAL EM DESENVOLVIMENTO</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: palette.background },
  content: { padding: 20, paddingTop: 30, paddingBottom: 46 },
  kicker: { color: palette.accent, fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  heading: { color: palette.text, fontSize: 28, lineHeight: 35, fontWeight: "700", marginTop: 12 },
  subtitle: { color: palette.muted, fontSize: 13, lineHeight: 21, marginTop: 12 },
  searchBox: { marginTop: 22, gap: 9 },
  input: { backgroundColor: "#151D29", borderColor: palette.border, borderWidth: 1, borderRadius: 10, color: palette.text, paddingHorizontal: 14, paddingVertical: 14, fontSize: 13 },
  searchButton: { backgroundColor: palette.accent, borderRadius: 9, padding: 15, alignItems: "center" },
  searchButtonText: { color: "#101722", fontSize: 11, fontWeight: "800", letterSpacing: 1.1 },
  sectionHeader: { marginTop: 30, marginBottom: 12 },
  sectionTitle: { color: palette.text, fontSize: 17, fontWeight: "700" },
  sectionMeta: { color: palette.dim, fontSize: 8, letterSpacing: 1, marginTop: 6, lineHeight: 13 },
  loading: { flexDirection: "row", alignItems: "center", gap: 10, paddingVertical: 14 },
  loadingText: { color: palette.muted, fontSize: 12, flex: 1 },
  resultMeta: { color: palette.accent, fontSize: 9, letterSpacing: 1.1, marginBottom: 10 },
  card: { backgroundColor: palette.card, borderColor: "#202C3A", borderWidth: 1, borderRadius: 11, padding: 15, marginBottom: 10 },
  provider: { color: palette.accent, fontSize: 9, letterSpacing: 1.1, fontWeight: "700" },
  resultTitle: { color: palette.text, fontSize: 15, lineHeight: 21, fontWeight: "700", marginTop: 7 },
  meta: { color: palette.muted, fontSize: 10, lineHeight: 16, marginTop: 6 },
  caution: { color: "#8D99AA", fontSize: 10, lineHeight: 16, marginTop: 10 },
  link: { color: "#E3C98E", fontSize: 10, letterSpacing: 0.7, fontWeight: "700", marginTop: 12 },
  error: { color: "#F1A6A6", backgroundColor: "#26191D", padding: 12, borderRadius: 8, fontSize: 11, lineHeight: 17, marginTop: 8 },
  empty: { color: palette.muted, fontSize: 12, lineHeight: 19, backgroundColor: palette.card, borderRadius: 9, padding: 14 },
  imageCard: { backgroundColor: palette.card, borderColor: "#202C3A", borderWidth: 1, borderRadius: 11, overflow: "hidden", marginBottom: 11 },
  image: { width: "100%", height: 210, backgroundColor: "#0D131D" },
  imageDetails: { padding: 14 },
  noteCard: { backgroundColor: palette.card, borderColor: palette.border, borderWidth: 1, borderRadius: 11, padding: 15, marginTop: 18 },
  noteTitle: { color: palette.accent, fontSize: 12, fontWeight: "800", marginBottom: 8 },
  noteText: { color: palette.muted, fontSize: 11, lineHeight: 18, marginTop: 4 },
  footer: { color: "#5D6878", fontSize: 8, letterSpacing: 1, marginTop: 28, textAlign: "center" },
});
