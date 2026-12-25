import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, Pressable, View } from "react-native";

const steps = [
  ["01", "Delimitar a pergunta", "Defina o problema, o recorte temporal e geográfico, os conceitos e o tipo de resposta que a documentação pode sustentar."],
  ["02", "Localizar as fontes", "Procure registros primários, estudos acadêmicos e obras de referência. Registre autoria, data, instituição, proveniência e acesso."],
  ["03", "Avaliar o contexto", "Examine quem produziu o registro, para quem, em que circunstâncias, com qual finalidade e quais limitações sobreviveram."],
  ["04", "Comparar explicações", "Diferencie divergência factual, disputa interpretativa, diferença cronológica e desacordo de definição."],
  ["05", "Explicitar a incerteza", "Registre contraevidências, lacunas e graus de confiança. Não transforme ausência de informação em prova de uma hipótese."],
];

export default function MethodologyPage() {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.nav}>
        <Link href="/" asChild><Pressable><Text style={styles.brand}>NEXUS <Text style={styles.gold}>HISTORIA</Text></Text></Pressable></Link>
        <Link href="/(tabs)/investigate" asChild><Pressable style={styles.navButton}><Text style={styles.navText}>IR À INVESTIGAÇÃO ↗</Text></Pressable></Link>
      </View>
      <View style={styles.hero}>
        <Text style={styles.kicker}>NEXUS / PROTOCOLO</Text>
        <Text style={styles.title}>Uma conclusão precisa mostrar o caminho que a sustenta.</Text>
        <Text style={styles.lead}>A metodologia do Nexus foi desenhada para tornar a pesquisa histórica rastreável: da pergunta inicial à avaliação das fontes, das interpretações e dos limites do que podemos afirmar.</Text>
      </View>
      <View style={styles.steps}>
        {steps.map(([number, title, description]) => <View key={number} style={styles.step}>
          <Text style={styles.number}>{number}</Text>
          <View style={styles.stepBody}><Text style={styles.stepTitle}>{title}</Text><Text style={styles.description}>{description}</Text></View>
        </View>)}
      </View>
      <View style={styles.distinctions}>
        <Text style={styles.kicker}>VOCABULÁRIO EDITORIAL</Text>
        <Text style={styles.sectionTitle}>Não misturar categorias diferentes.</Text>
        <View style={styles.term}><Text style={styles.termTitle}>Evidência</Text><Text style={styles.termText}>Registro ou dado relevante que pode sustentar, limitar ou contrariar uma afirmação.</Text></View>
        <View style={styles.term}><Text style={styles.termTitle}>Interpretação</Text><Text style={styles.termText}>Explicação construída a partir de evidências, conceitos e argumentos.</Text></View>
        <View style={styles.term}><Text style={styles.termTitle}>Hipótese</Text><Text style={styles.termText}>Proposição provisória que precisa ser examinada diante de dados e alternativas.</Text></View>
        <View style={styles.term}><Text style={styles.termTitle}>Debate</Text><Text style={styles.termText}>Divergência documentada entre pesquisadores, escolas ou leituras da evidência.</Text></View>
        <View style={styles.term}><Text style={styles.termTitle}>Não verificado</Text><Text style={styles.termText}>Informação cuja sustentação ainda não foi conferida de modo suficiente.</Text></View>
      </View>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>O QUE O NEXUS NÃO FAZ</Text>
        <Text style={styles.noticeText}>A validação técnica dos campos não autentica documentos. Um resultado de catálogo não é automaticamente uma fonte confiável para qualquer afirmação. A plataforma não decide a verdade histórica por pontuação automática.</Text>
      </View>
      <Link href="/(tabs)/investigate" asChild><Pressable style={styles.cta}><Text style={styles.ctaText}>APLICAR A METODOLOGIA ↗</Text></Pressable></Link>
      <Text style={styles.footer}>NEXUS HISTORIA · METODOLOGIA DE PESQUISA</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:"#090D14"},content:{paddingBottom:40},
  nav:{minHeight:76,paddingHorizontal:23,paddingVertical:16,borderBottomWidth:1,borderBottomColor:"#202A37",flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:12},
  brand:{color:"#F0F2F5",fontSize:15,fontWeight:"900",letterSpacing:1.5},gold:{color:"#C8A96B"},
  navButton:{borderWidth:1,borderColor:"#4A4435",borderRadius:5,paddingHorizontal:12,paddingVertical:10},navText:{color:"#D8C18F",fontSize:9,fontWeight:"800"},
  hero:{paddingHorizontal:24,paddingTop:52,paddingBottom:34,maxWidth:900,width:"100%",alignSelf:"center"},
  kicker:{color:"#C8A96B",fontSize:9,fontWeight:"800",letterSpacing:1.8},
  title:{color:"#F0F2F5",fontSize:35,lineHeight:43,fontWeight:"700",marginTop:17,maxWidth:760},
  lead:{color:"#A5AFBD",fontSize:14,lineHeight:23,marginTop:17,maxWidth:720},
  steps:{paddingHorizontal:24,maxWidth:900,width:"100%",alignSelf:"center"},
  step:{flexDirection:"row",gap:18,paddingVertical:22,borderTopWidth:1,borderTopColor:"#26313F"},
  number:{color:"#C8A96B",fontSize:14,fontWeight:"800",width:30},
  stepBody:{flex:1},stepTitle:{color:"#E8EDF2",fontSize:18,fontWeight:"700"},description:{color:"#9DA8B7",fontSize:12,lineHeight:20,marginTop:8},
  distinctions:{backgroundColor:"#101823",padding:24,marginTop:35},
  sectionTitle:{color:"#EEF1F5",fontSize:25,fontWeight:"700",marginTop:13,marginBottom:14},
  term:{paddingVertical:13,borderBottomWidth:1,borderBottomColor:"#273342"},termTitle:{color:"#D7BC83",fontSize:13,fontWeight:"800"},termText:{color:"#A8B2C0",fontSize:11,lineHeight:18,marginTop:5},
  notice:{maxWidth:850,width:"100%",alignSelf:"center",marginTop:27,padding:17,backgroundColor:"#191A1C",borderWidth:1,borderColor:"#655536",borderRadius:7},
  noticeTitle:{color:"#E0C48B",fontSize:10,fontWeight:"900",letterSpacing:1},noticeText:{color:"#B6B2A8",fontSize:11,lineHeight:18,marginTop:8},
  cta:{alignSelf:"center",backgroundColor:"#C8A96B",paddingHorizontal:20,paddingVertical:15,borderRadius:5,marginTop:25},ctaText:{color:"#10151D",fontSize:10,fontWeight:"900",letterSpacing:0.7},
  footer:{color:"#657184",fontSize:9,letterSpacing:1,textAlign:"center",marginTop:33},
});
