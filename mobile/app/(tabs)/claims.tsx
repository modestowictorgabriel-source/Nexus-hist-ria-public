import { useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from "react-native";
import type { ClaimRecord, ClaimStatus } from "../../src/core/research";
import { useResearchWorkspace } from "../../src/core/research-store";

const statuses: ClaimStatus[] = ["unverified", "hypothesis", "debated", "supported", "well_supported", "rejected"];
const labels: Record<ClaimStatus, string> = {
  unverified: "Não verificada",
  hypothesis: "Hipótese",
  debated: "Debatida",
  supported: "Sustentada",
  well_supported: "Bem sustentada",
  rejected: "Rejeitada"
};

export default function ClaimsScreen() {
  const { claims, sources, addClaim, removeClaim, ready, storageError } = useResearchWorkspace();
  const [statement, setStatement] = useState("");
  const [status, setStatus] = useState<ClaimStatus>("unverified");
  const [sourceIds, setSourceIds] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [counter, setCounter] = useState("");
  const [feedback, setFeedback] = useState("");

  function save() {
    const ids = sourceIds.split(",").map(x => x.trim()).filter(Boolean);
    const unknown = ids.filter(id => !sources.some(source => source.id === id));
    if (!statement.trim() || !reasoning.trim()) {
      setFeedback("Preencha a afirmação e explique o raciocínio.");
      return;
    }
    if ((status === "supported" || status === "well_supported") && ids.length === 0) {
      setFeedback("Uma afirmação classificada como sustentada precisa apontar pelo menos uma fonte cadastrada.");
      return;
    }
    if (unknown.length) {
      setFeedback("IDs de fonte não encontrados: " + unknown.join(", "));
      return;
    }
    const claim: ClaimRecord = {
      id: "claim-" + Date.now(),
      statement: statement.trim(),
      status,
      sourceIds: ids,
      reasoning: reasoning.trim(),
      counterEvidence: counter.split("\n").map(x => x.trim()).filter(Boolean),
      lastReviewedAt: new Date().toISOString()
    };
    addClaim(claim);
    setStatement(""); setSourceIds(""); setReasoning(""); setCounter("");
    setStatus("unverified");
    setFeedback("Afirmação salva no armazenamento local.");
  }

  return <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
    <Text style={styles.kicker}>NEXUS / CLAIM REGISTER</Text>
    <Text style={styles.title}>Afirmações históricas</Text>
    <Text style={styles.subtitle}>Registre o que está sendo afirmado, em que fontes se apoia e quais elementos podem contrariar a interpretação. O estado é uma classificação humana provisória, nunca um selo automático de verdade.</Text>
    <View style={styles.notice}>
      <Text style={styles.noticeTitle}>{ready ? "ESPAÇO LOCAL ATIVO" : "CARREGANDO"} · {sources.length} FONTES · {claims.length} AFIRMAÇÕES</Text>
      {!!storageError && <Text style={styles.note}>{storageError}</Text>}
    </View>
    <Text style={styles.label}>AFIRMAÇÃO *</Text>
    <TextInput value={statement} onChangeText={setStatement} placeholder="Escreva uma afirmação específica e verificável..." placeholderTextColor="#718095" style={styles.input} multiline />
    <Text style={styles.label}>ESTADO EDITORIAL</Text>
    <View style={styles.options}>{statuses.map(item => <Pressable key={item} onPress={() => setStatus(item)} style={[styles.option, status === item && styles.selected]}><Text style={[styles.optionText, status === item && styles.selectedText]}>{labels[item]}</Text></Pressable>)}</View>
    <Text style={styles.label}>IDs DAS FONTES CADASTRADAS (separados por vírgula)</Text>
    <TextInput value={sourceIds} onChangeText={setSourceIds} placeholder="Ex.: src-123, src-456" placeholderTextColor="#718095" style={styles.input} autoCapitalize="none" />
    <Text style={styles.label}>RACIOCÍNIO E LIGAÇÃO COM AS EVIDÊNCIAS *</Text>
    <TextInput value={reasoning} onChangeText={setReasoning} placeholder="Explique por que as fontes sustentam, limitam ou desafiam a afirmação..." placeholderTextColor="#718095" style={[styles.input, styles.multiline]} multiline />
    <Text style={styles.label}>CONTRAEVIDÊNCIAS / DÚVIDAS (uma por linha)</Text>
    <TextInput value={counter} onChangeText={setCounter} placeholder="Registre dados que enfraquecem ou complicam a afirmação..." placeholderTextColor="#718095" style={[styles.input, styles.multiline]} multiline />
    <Pressable style={styles.button} onPress={save}><Text style={styles.buttonText}>SALVAR AFIRMAÇÃO</Text></Pressable>
    {!!feedback && <Text style={styles.feedback}>{feedback}</Text>}
    <Text style={styles.section}>REGISTROS SALVOS · {claims.length}</Text>
    {claims.length === 0 ? <Text style={styles.empty}>Nenhuma afirmação registrada.</Text> : claims.map(item => <View key={item.id} style={styles.card}>
      <Text style={styles.status}>{labels[item.status].toUpperCase()}</Text>
      <Text style={styles.claim}>{item.statement}</Text>
      <Text style={styles.meta}>Fontes: {item.sourceIds.length ? item.sourceIds.join(", ") : "nenhuma vinculada"}</Text>
      <Text style={styles.body}>{item.reasoning}</Text>
      {item.counterEvidence.map((line, i) => <Text key={i} style={styles.meta}>Contraevidência: {line}</Text>)}
      <Pressable style={styles.removeButton} onPress={() => Alert.alert("Excluir afirmação?", "Este registro será removido do armazenamento local.", [{ text: "Cancelar", style: "cancel" }, { text: "Excluir", style: "destructive", onPress: () => removeClaim(item.id) }])}><Text style={styles.removeText}>EXCLUIR AFIRMAÇÃO</Text></Pressable>
    </View>)}
    <Text style={styles.footer}>Os registros permanecem neste dispositivo. Use a tela Backup para exportar ou restaurar uma cópia JSON; não há sincronização em nuvem.</Text>
  </ScrollView>;
}

const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:"#090D14"},content:{padding:22,paddingTop:30,paddingBottom:44},
  kicker:{color:"#C8A96B",fontSize:10,letterSpacing:2,fontWeight:"700"},title:{color:"#F0F2F5",fontSize:28,fontWeight:"700",marginTop:12},
  subtitle:{color:"#9DA8B7",fontSize:13,lineHeight:20,marginTop:10},notice:{backgroundColor:"#18202B",borderColor:"#394252",borderWidth:1,borderRadius:10,padding:13,marginTop:18,marginBottom:18},
  noticeTitle:{color:"#D6B879",fontSize:10,fontWeight:"800"},note:{color:"#AAB4C1",fontSize:10,marginTop:6},
  label:{color:"#AEB8C6",fontSize:10,letterSpacing:.7,marginTop:14,marginBottom:7},input:{backgroundColor:"#151D29",borderColor:"#293445",borderWidth:1,borderRadius:9,color:"#F4F6F8",padding:12,fontSize:12},
  multiline:{minHeight:85,textAlignVertical:"top"},options:{gap:7},option:{backgroundColor:"#111925",borderWidth:1,borderColor:"#303B4A",padding:10,borderRadius:8},selected:{borderColor:"#C8A96B",backgroundColor:"#29251D"},
  optionText:{color:"#9DA8B7",fontSize:11},selectedText:{color:"#E5CC95",fontWeight:"700"},button:{backgroundColor:"#C8A96B",borderRadius:9,padding:15,alignItems:"center",marginTop:18},
  buttonText:{color:"#111722",fontSize:10,fontWeight:"900",letterSpacing:1},feedback:{color:"#D6B879",fontSize:11,lineHeight:17,marginTop:10},
  section:{color:"#C8A96B",fontSize:10,letterSpacing:1.5,fontWeight:"800",marginTop:27,marginBottom:12},empty:{color:"#8793A3",fontSize:12},
  card:{backgroundColor:"#111925",borderColor:"#202C3A",borderWidth:1,borderRadius:10,padding:14,marginBottom:10},removeButton:{alignSelf:"flex-start",borderWidth:1,borderColor:"#704747",borderRadius:7,paddingHorizontal:10,paddingVertical:8,marginTop:12},removeText:{color:"#D49A9A",fontSize:9,fontWeight:"800",letterSpacing:.7},status:{color:"#D6B879",fontSize:9,fontWeight:"800",letterSpacing:1},
  claim:{color:"#E9EDF2",fontSize:14,fontWeight:"700",lineHeight:20,marginTop:8},meta:{color:"#98A4B3",fontSize:10,lineHeight:16,marginTop:7},
  body:{color:"#B7C0CC",fontSize:11,lineHeight:17,marginTop:8},footer:{color:"#7D8999",fontSize:10,lineHeight:16,marginTop:20}
});
