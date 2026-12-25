import { useState } from "react";
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, TextInput, View } from "react-native";
import { useResearchWorkspace } from "../../src/core/research-store";

export default function BackupScreen() {
  const { sources, comparisons, claims, chronologyEvents, ready, storageError, replaceWorkspace } = useResearchWorkspace();
  const [feedback, setFeedback] = useState("");
  const [importText, setImportText] = useState("");

  async function exportBackup() {
    if (!ready) {
      setFeedback("Aguarde o carregamento dos dados locais antes de exportar.");
      return;
    }
    const backup = {
      format: "nexus-historia-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      note: "Arquivo de dados fornecidos pelo pesquisador. A exportação não verifica autenticidade, exatidão ou verdade histórica.",
      data: { sources, comparisons, claims, chronologyEvents },
    };
    try {
      const result = await Share.share({
        title: "Backup NEXUS HISTORIA",
        message: JSON.stringify(backup, null, 2),
      });
      setFeedback(result.action === Share.sharedAction
        ? "Dados enviados ao aplicativo escolhido no compartilhamento."
        : "Compartilhamento cancelado. Seus dados locais não foram alterados.");
    } catch {
      setFeedback("Não foi possível abrir o compartilhamento neste dispositivo.");
    }
  }

  function requestRestore() {
    if (!ready) {
      setFeedback("Aguarde o carregamento dos dados antes de restaurar.");
      return;
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(importText);
    } catch {
      setFeedback("JSON inválido. Cole o conteúdo completo de um backup exportado pelo NEXUS.");
      return;
    }
    const backup = parsed as { format?: unknown; version?: unknown; data?: Record<string, unknown> };
    const data = backup?.data;
    const keys = ["sources", "comparisons", "claims", "chronologyEvents"] as const;
    if (backup?.format !== "nexus-historia-backup" || backup?.version !== 1 ||
        !data || keys.some((key) => !Array.isArray(data[key]))) {
      setFeedback("Formato incompatível. É necessário um backup NEXUS versão 1.");
      return;
    }
    const isObject = (value: unknown): value is Record<string, unknown> =>
      typeof value === "object" && value !== null && !Array.isArray(value);
    const isText = (value: unknown): value is string => typeof value === "string";
    const isTextArray = (value: unknown): value is string[] =>
      Array.isArray(value) && value.every(isText);
    const sourceKinds = ["primary", "secondary_academic", "reference", "other"];
    const claimStatuses = ["well_supported", "supported", "debated", "hypothesis", "unverified", "rejected"];
    const comparisonCategories = ["factual_contradiction", "interpretive_disagreement", "chronology_difference", "scope_or_definition", "no_direct_conflict", "uncertain"];
    const datingKinds = ["established", "approximate", "disputed", "unknown"];
    const validSource = (item: unknown) => isObject(item) &&
      isText(item.id) && !!item.id.trim() && isText(item.title) &&
      sourceKinds.includes(String(item.kind)) && isText(item.provenanceNotes) &&
      isTextArray(item.limitations) &&
      (item.authorOrInstitution === undefined || isText(item.authorOrInstitution)) &&
      (item.publicationDate === undefined || isText(item.publicationDate)) &&
      (item.originalDate === undefined || isText(item.originalDate)) &&
      (item.url === undefined || isText(item.url)) &&
      (item.archiveUrl === undefined || isText(item.archiveUrl)) &&
      (item.language === undefined || isText(item.language));
    const validClaim = (item: unknown) => isObject(item) &&
      isText(item.id) && !!item.id.trim() && isText(item.statement) &&
      claimStatuses.includes(String(item.status)) && isTextArray(item.sourceIds) &&
      isText(item.reasoning) && isTextArray(item.counterEvidence) &&
      (item.confidence === undefined || (typeof item.confidence === "number" && item.confidence >= 0 && item.confidence <= 1)) &&
      (item.lastReviewedAt === undefined || isText(item.lastReviewedAt));
    const validPosition = (item: unknown) => isObject(item) &&
      isText(item.summary) && isTextArray(item.sourceIds) &&
      (item.excerpt === undefined || isText(item.excerpt)) &&
      (item.locator === undefined || isText(item.locator)) &&
      (item.context === undefined || isText(item.context));
    const validComparison = (item: unknown) => isObject(item) &&
      isText(item.id) && !!item.id.trim() && isText(item.subject) &&
      comparisonCategories.includes(String(item.category)) &&
      validPosition(item.positionA) && validPosition(item.positionB) &&
      isText(item.reviewerNotes) && isText(item.createdAt);
    const validEvent = (item: unknown) => isObject(item) &&
      isText(item.id) && !!item.id.trim() && isText(item.title) &&
      typeof item.startYear === "number" && Number.isInteger(item.startYear) &&
      typeof item.endYear === "number" && Number.isInteger(item.endYear) &&
      item.startYear <= item.endYear && datingKinds.includes(String(item.dating)) &&
      isTextArray(item.sourceIds) && isText(item.explanation);
    const recordsValid =
      (data.sources as unknown[]).every(validSource) &&
      (data.claims as unknown[]).every(validClaim) &&
      (data.comparisons as unknown[]).every(validComparison) &&
      (data.chronologyEvents as unknown[]).every(validEvent);
    const ids = keys.flatMap((key) => (data[key] as unknown[]).map((item) =>
      isObject(item) && isText(item.id) ? item.id : ""
    ));
    const validSources = (data.sources as unknown[]).filter(validSource) as Array<{ id: string }>;
    const validClaims = (data.claims as unknown[]).filter(validClaim) as Array<{ sourceIds: string[] }>;
    const validComparisons = (data.comparisons as unknown[]).filter(validComparison) as Array<{
      positionA: { sourceIds: string[] };
      positionB: { sourceIds: string[] };
    }>;
    const validEvents = (data.chronologyEvents as unknown[]).filter(validEvent) as Array<{ sourceIds: string[] }>;
    const knownSourceIds = new Set(validSources.map((item) => item.id));
    const referencesValid =
      validClaims.every((item) => item.sourceIds.every((id) => knownSourceIds.has(id))) &&
      validEvents.every((item) => item.sourceIds.every((id) => knownSourceIds.has(id))) &&
      validComparisons.every((item) =>
        [...item.positionA.sourceIds, ...item.positionB.sourceIds].every((id) => knownSourceIds.has(id))
      );
    const invalid = !recordsValid || !referencesValid || ids.some((id) => !id.trim()) || new Set(ids).size !== ids.length;
    if (invalid) {
      setFeedback("O backup contém registros inválidos, IDs duplicados ou vínculos com fontes inexistentes. Nenhum dado foi alterado.");
      return;
    }
    Alert.alert("Substituir os dados locais?",
      "A restauração substituirá fontes, comparações, afirmações e eventos atuais. Exporte os dados atuais antes, se quiser preservá-los.",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Restaurar backup", style: "destructive", onPress: () => {
          replaceWorkspace({
            sources: data.sources as typeof sources,
            comparisons: data.comparisons as typeof comparisons,
            claims: data.claims as typeof claims,
            chronologyEvents: data.chronologyEvents as typeof chronologyEvents,
          });
          setImportText("");
          setFeedback("Backup restaurado no armazenamento local deste dispositivo.");
        }},
      ]);
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>NEXUS / DATA PORTABILITY</Text>
      <Text style={styles.title}>Backup dos seus dados</Text>
      <Text style={styles.subtitle}>Exporte uma cópia dos registros de pesquisa armazenados neste dispositivo. O arquivo inclui fontes, comparações, afirmações e acontecimentos da cronologia.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>{ready ? "ARMAZENAMENTO CARREGADO" : "CARREGANDO DADOS"}</Text>
        <Text style={styles.noticeText}>Os dados permanecem no seu dispositivo. A exportação usa o menu de compartilhamento do Android e não envia nada automaticamente para um servidor do NEXUS.</Text>
        {!!storageError && <Text style={styles.noticeText}>{storageError}</Text>}
      </View>
      <View style={styles.stats}>
        <Count label="FONTES" value={sources.length} />
        <Count label="COMPARAÇÕES" value={comparisons.length} />
        <Count label="AFIRMAÇÕES" value={claims.length} />
        <Count label="EVENTOS" value={chronologyEvents.length} />
      </View>
      <Pressable disabled={!ready} onPress={exportBackup} style={[styles.button, !ready && styles.disabled]}>
        <Text style={styles.buttonText}>EXPORTAR CÓPIA JSON</Text>
      </Pressable>
      {!!feedback && <Text style={styles.feedback}>{feedback}</Text>}
      <Text style={styles.section}>RESTAURAR BACKUP JSON</Text>
      <Text style={styles.body}>Cole abaixo o conteúdo completo de um backup exportado pelo NEXUS. A restauração substitui os registros atuais e só ocorre após sua confirmação.</Text>
      <TextInput
        value={importText}
        onChangeText={setImportText}
        placeholder="Cole aqui o conteúdo JSON do backup..."
        placeholderTextColor="#718095"
        style={styles.importInput}
        multiline
        autoCapitalize="none"
        autoCorrect={false}
        textAlignVertical="top"
      />
      <Pressable disabled={!ready || !importText.trim()} onPress={requestRestore} style={[styles.restoreButton, (!ready || !importText.trim()) && styles.disabled]}>
        <Text style={styles.restoreButtonText}>VALIDAR E RESTAURAR BACKUP</Text>
      </Pressable>
      <Text style={styles.section}>IMPORTANTE</Text>
      <Text style={styles.body}>• Guarde a cópia em um local seguro e que você controle.</Text>
      <Text style={styles.body}>• O arquivo pode conter anotações pessoais e referências de pesquisa; não compartilhe publicamente sem revisar seu conteúdo.</Text>
      <Text style={styles.body}>• A restauração aceita backups NEXUS versão 1 e substitui os registros atuais somente após confirmação.</Text>
      <Text style={styles.body}>• Exportar dados não significa que as fontes ou afirmações tenham sido verificadas historicamente.</Text>
      <Text style={styles.footer}>NEXUS HISTORIA · BACKUP LOCAL · SEM SINCRONIZAÇÃO EM NUVEM</Text>
    </ScrollView>
  );
}

function Count({ label, value }: { label: string; value: number }) {
  return <View style={styles.count}><Text style={styles.countValue}>{value}</Text><Text style={styles.countLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 44 },
  kicker: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  title: { color: "#F0F2F5", fontSize: 28, fontWeight: "700", marginTop: 12 },
  subtitle: { color: "#9DA8B7", fontSize: 13, lineHeight: 20, marginTop: 10 },
  notice: { backgroundColor: "#18202B", borderColor: "#394252", borderWidth: 1, borderRadius: 10, padding: 14, marginTop: 20 },
  noticeTitle: { color: "#D6B879", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  noticeText: { color: "#AAB4C1", fontSize: 11, lineHeight: 17, marginTop: 7 },
  stats: { flexDirection: "row", flexWrap: "wrap", gap: 9, marginTop: 18 },
  count: { minWidth: "46%", flexGrow: 1, backgroundColor: "#111925", borderWidth: 1, borderColor: "#263344", borderRadius: 10, padding: 14 },
  countValue: { color: "#E5CC95", fontSize: 23, fontWeight: "800" },
  countLabel: { color: "#8F9BAC", fontSize: 9, letterSpacing: 1, marginTop: 5 },
  button: { backgroundColor: "#C8A96B", borderRadius: 9, padding: 15, alignItems: "center", marginTop: 22 },
  disabled: { opacity: 0.45 },
  buttonText: { color: "#111722", fontSize: 10, fontWeight: "900", letterSpacing: 1 },
  importInput: { minHeight: 170, backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 9, color: "#F4F6F8", padding: 12, fontSize: 11, marginTop: 10 },
  restoreButton: { backgroundColor: "#26384B", borderColor: "#60758C", borderWidth: 1, borderRadius: 9, padding: 14, alignItems: "center", marginTop: 10 },
  restoreButtonText: { color: "#E7EDF4", fontSize: 10, fontWeight: "900", letterSpacing: 0.7 },
  feedback: { color: "#D6B879", fontSize: 11, lineHeight: 17, marginTop: 12 },
  section: { color: "#C8A96B", fontSize: 10, letterSpacing: 1.5, fontWeight: "800", marginTop: 28, marginBottom: 10 },
  body: { color: "#AEB8C6", fontSize: 12, lineHeight: 19, marginTop: 7 },
  footer: { color: "#5D6878", fontSize: 9, letterSpacing: 0.8, lineHeight: 15, marginTop: 28, textAlign: "center" },
});
