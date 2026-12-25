import { useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import type { ChronologyDating, ChronologyEvent } from "../../src/core/chronology-engine";
import { useResearchWorkspace } from "../../src/core/research-store";
import {
  findChronologyRelations,
  formatDateRange,
  sortChronology,
  toAstronomicalYear,
  validateChronologyEvent,
} from "../../src/core/chronology-engine";

export default function ChronologyScreen() {
  const { chronologyEvents, addChronologyEvent, removeChronologyEvent, sources, ready, storageError } = useResearchWorkspace();
  const [title, setTitle] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [era, setEra] = useState<"BCE" | "CE">("BCE");
  const [dating, setDating] = useState<ChronologyDating>("approximate");
  const [explanation, setExplanation] = useState("");
  const [sourceIdsText, setSourceIdsText] = useState("");
  const [feedback, setFeedback] = useState("");

  const ordered = useMemo(() => sortChronology(chronologyEvents), [chronologyEvents]);
  const relations = useMemo(() => findChronologyRelations(ordered), [ordered]);

  function addEvent() {
    const startNumber = Number(start.trim());
    const endNumber = Number((end || start).trim());
    if (!start.trim() || !Number.isInteger(startNumber) || startNumber < 1 ||
        !Number.isInteger(endNumber) || endNumber < 1) {
      setFeedback("Informe anos inteiros positivos. Escolha a era a.C. ou d.C.");
      return;
    }
    let startYear: number;
    let endYear: number;
    try {
      startYear = toAstronomicalYear(startNumber, era);
      endYear = toAstronomicalYear(endNumber, era);
    } catch {
      setFeedback("Não foi possível interpretar o intervalo.");
      return;
    }
    if (startYear > endYear) {
      setFeedback("O início precisa ser anterior ou igual ao fim. Confira também a era selecionada.");
      return;
    }
    const sourceIds = [...new Set(sourceIdsText.split(",").map((id) => id.trim()).filter(Boolean))];
    const unknown = sourceIds.filter((id) => !sources.some((source) => source.id === id));
    if (unknown.length) {
      setFeedback("IDs de fonte não encontrados no cadastro: " + unknown.join(", "));
      return;
    }
    const event: ChronologyEvent = {
      id: `event-${Date.now()}-${chronologyEvents.length}`,
      title: title.trim(),
      startYear,
      endYear,
      dating,
      sourceIds,
      explanation: explanation.trim(),
    };
    const issues = validateChronologyEvent(event);
    if (issues.length) {
      setFeedback(issues.map((issue) => issue.message).join(" "));
      return;
    }
    addChronologyEvent(event);
    setTitle("");
    setStart("");
    setEnd("");
    setExplanation("");
    setSourceIdsText("");
    setFeedback("Acontecimento salvo no armazenamento local deste dispositivo.");
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / CHRONOLOGY ENGINE</Text>
      <Text style={styles.heading}>Cronologia histórica</Text>
      <Text style={styles.subtitle}>Organize acontecimentos por intervalos, compare estimativas e identifique quando a precisão disponível não permite determinar uma ordem.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>{ready ? "ESPAÇO LOCAL ATIVO" : "CARREGANDO"} · {sources.length} FONTES · {chronologyEvents.length} EVENTOS</Text>
        <Text style={styles.noticeText}>Numeração astronômica interna: 1 d.C. = 1; 1 a.C. = 0; 2 a.C. = -1. A tela usa a era selecionada para os anos digitados.</Text>
        <Text style={styles.noticeText}>As datas são informadas pelo pesquisador e não são verificadas automaticamente em fontes externas.</Text>
        {!!storageError && <Text style={styles.noticeText}>{storageError}</Text>}
      </View>

      <Text style={styles.section}>REGISTRAR ACONTECIMENTO</Text>
      <Text style={styles.label}>Nome do acontecimento *</Text>
      <TextInput value={title} onChangeText={setTitle} placeholder="Ex.: nome do evento histórico" placeholderTextColor="#718095" style={styles.input} />
      <Text style={styles.label}>Era dos anos informados</Text>
      <View style={styles.row}>
        <Choice label="a.C." active={era === "BCE"} onPress={() => setEra("BCE")} />
        <Choice label="d.C." active={era === "CE"} onPress={() => setEra("CE")} />
      </View>
      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>Ano inicial *</Text>
          <TextInput value={start} onChangeText={setStart} keyboardType="number-pad" placeholder="Ex.: 500" placeholderTextColor="#718095" style={styles.input} />
        </View>
        <View style={styles.half}>
          <Text style={styles.label}>Ano final</Text>
          <TextInput value={end} onChangeText={setEnd} keyboardType="number-pad" placeholder="Igual ao inicial" placeholderTextColor="#718095" style={styles.input} />
        </View>
      </View>
      <Text style={styles.label}>Grau de precisão informado</Text>
      <View style={styles.rowWrap}>
        <Choice label="Estabelecida" active={dating === "established"} onPress={() => setDating("established")} />
        <Choice label="Aproximada" active={dating === "approximate"} onPress={() => setDating("approximate")} />
        <Choice label="Disputada" active={dating === "disputed"} onPress={() => setDating("disputed")} />
        <Choice label="Desconhecida" active={dating === "unknown"} onPress={() => setDating("unknown")} />
      </View>
      <Text style={styles.label}>IDs das fontes vinculadas (separados por vírgula)</Text>
      <TextInput value={sourceIdsText} onChangeText={setSourceIdsText} placeholder="Ex.: src-123, src-456" placeholderTextColor="#718095" autoCapitalize="none" style={styles.input} />
      <Text style={styles.eventExplanation}>Os IDs são conferidos com o cadastro de fontes. Uma datação marcada como estabelecida exige ao menos uma fonte cadastrada.</Text>
      <Text style={styles.label}>Justificativa da datação / incerteza *</Text>
      <TextInput value={explanation} onChangeText={setExplanation} placeholder="Registre a fonte, o método de datação ou o motivo da incerteza." placeholderTextColor="#718095" multiline style={[styles.input, styles.multiline]} />
      <Pressable style={styles.addButton} onPress={addEvent}>
        <Text style={styles.addText}>ADICIONAR À CRONOLOGIA</Text>
      </Pressable>
      {!!feedback && <Text style={styles.feedback}>{feedback}</Text>}

      <Text style={styles.section}>LINHA DO TEMPO · {ordered.length}</Text>
      {ordered.length === 0 ? (
        <View style={styles.empty}><Text style={styles.emptyText}>Nenhum acontecimento registrado.</Text></View>
      ) : ordered.map((event, index) => (
        <View key={event.id} style={styles.eventCard}>
          <Text style={styles.eventNumber}>EVENTO {String(index + 1).padStart(2, "0")}</Text>
          <Text style={styles.eventTitle}>{event.title}</Text>
          <Text style={styles.eventDate}>{formatDateRange(event.startYear, event.endYear)}</Text>
          <Text style={styles.eventStatus}>Datação: {datingLabel(event.dating)}</Text>
          {event.sourceIds.length > 0 && <Text style={styles.eventStatus}>Fontes vinculadas: {event.sourceIds.join(", ")}</Text>}
          <Text style={styles.eventExplanation}>{event.explanation}</Text>
          <Pressable style={styles.removeButton} onPress={() => Alert.alert("Excluir acontecimento?", "O evento será removido da cronologia local.", [{ text: "Cancelar", style: "cancel" }, { text: "Excluir", style: "destructive", onPress: () => removeChronologyEvent(event.id) }])}><Text style={styles.removeText}>EXCLUIR EVENTO</Text></Pressable>
        </View>
      ))}

      {relations.length > 0 && <>
        <Text style={styles.section}>COMPARAÇÃO DE INTERVALOS · {relations.length}</Text>
        {relations.map((relation, index) => {
          const first = ordered.find((item) => item.id === relation.firstEventId);
          const second = ordered.find((item) => item.id === relation.secondEventId);
          if (!first || !second) return null;
          return (
            <View key={`${relation.firstEventId}-${relation.secondEventId}-${index}`} style={styles.relationCard}>
              <Text style={styles.relationTitle}>{first.title} × {second.title}</Text>
              <Text style={styles.relationStatus}>{relationLabel(relation.relation)}</Text>
              <Text style={styles.eventExplanation}>{relation.explanation}</Text>
            </View>
          );
        })}
      </>}
      <Text style={styles.footer}>NEXUS HISTORIA · CRONOLOGIA · BACKUP DISPONÍVEL NA TELA DE DADOS</Text>
    </ScrollView>
  );
}

function Choice({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return <Pressable onPress={onPress} style={[styles.choice, active && styles.choiceActive]}><Text style={[styles.choiceText, active && styles.choiceTextActive]}>{label}</Text></Pressable>;
}
function datingLabel(value: ChronologyDating): string {
  switch (value) {
    case "established": return "estabelecida (informada pelo pesquisador)";
    case "approximate": return "aproximada";
    case "disputed": return "disputada";
    default: return "desconhecida";
  }
}
function relationLabel(value: string): string {
  switch (value) {
    case "before": return "PRIMEIRO INTERVALO ANTES DO SEGUNDO";
    case "after": return "PRIMEIRO INTERVALO DEPOIS DO SEGUNDO";
    case "same_range": return "INTERVALOS IDÊNTICOS";
    default: return "INTERVALOS SOBREPOSTOS";
  }
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#090D14" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 42 },
  kicker: { color: "#C8A96B", fontSize: 10, letterSpacing: 2, fontWeight: "700" },
  heading: { color: "#F0F2F5", fontSize: 28, fontWeight: "700", marginTop: 12 },
  subtitle: { color: "#9DA8B7", fontSize: 13, lineHeight: 20, marginTop: 10 },
  notice: { backgroundColor: "#18202B", borderColor: "#394252", borderWidth: 1, borderRadius: 10, padding: 13, marginTop: 18 },
  noticeTitle: { color: "#D6B879", fontSize: 10, fontWeight: "700" },
  noticeText: { color: "#AAB4C1", fontSize: 11, lineHeight: 17, marginTop: 5 },
  section: { color: "#C8A96B", fontSize: 10, letterSpacing: 1.6, fontWeight: "700", marginTop: 25, marginBottom: 12 },
  label: { color: "#AEB8C6", fontSize: 11, marginBottom: 6, marginTop: 10 },
  input: { backgroundColor: "#151D29", borderColor: "#293445", borderWidth: 1, borderRadius: 9, color: "#F4F6F8", paddingHorizontal: 12, paddingVertical: 12, fontSize: 12 },
  multiline: { minHeight: 82, textAlignVertical: "top" },
  row: { flexDirection: "row", gap: 9, marginTop: 4 },
  half: { flex: 1 },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginTop: 4 },
  choice: { borderWidth: 1, borderColor: "#303B4A", borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: "#111925" },
  choiceActive: { borderColor: "#C8A96B", backgroundColor: "#29251D" },
  choiceText: { color: "#9DA8B7", fontSize: 10 },
  choiceTextActive: { color: "#E5CC95", fontWeight: "700" },
  addButton: { backgroundColor: "#C8A96B", borderRadius: 9, padding: 14, alignItems: "center", marginTop: 15 },
  addText: { color: "#111722", fontSize: 11, fontWeight: "800", letterSpacing: 1 },
  feedback: { color: "#D6B879", fontSize: 11, lineHeight: 17, marginTop: 10 },
  empty: { backgroundColor: "#111925", padding: 16, borderRadius: 10 },
  emptyText: { color: "#8793A3", fontSize: 12 },
  eventCard: { backgroundColor: "#111925", borderColor: "#202C3A", borderWidth: 1, borderRadius: 10, padding: 14, marginBottom: 10 },
  eventNumber: { color: "#C8A96B", fontSize: 9, letterSpacing: 1, fontWeight: "700" },
  eventTitle: { color: "#E9EDF2", fontSize: 16, fontWeight: "700", marginTop: 8 },
  eventDate: { color: "#E2C58B", fontSize: 13, marginTop: 7 },
  eventStatus: { color: "#AEB8C6", fontSize: 10, marginTop: 7 },
  eventExplanation: { color: "#98A4B3", fontSize: 11, lineHeight: 17, marginTop: 7 },
  relationCard: { backgroundColor: "#151D29", borderColor: "#303B4A", borderWidth: 1, borderRadius: 9, padding: 13, marginBottom: 8 },
  relationTitle: { color: "#E9EDF2", fontSize: 12, fontWeight: "700" },
  relationStatus: { color: "#D6B879", fontSize: 9, letterSpacing: 0.6, marginTop: 8 },
  removeButton: { alignSelf: "flex-start", borderWidth: 1, borderColor: "#704747", borderRadius: 7, paddingHorizontal: 10, paddingVertical: 8, marginTop: 12 },
  removeText: { color: "#D49A9A", fontSize: 9, fontWeight: "800", letterSpacing: 0.7 },
  footer: { color: "#5D6878", fontSize: 9, letterSpacing: 1, marginTop: 26, textAlign: "center" },
});
