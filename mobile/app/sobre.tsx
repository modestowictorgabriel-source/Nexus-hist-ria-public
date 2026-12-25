import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, Pressable, View } from "react-native";

export default function AboutPage() {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.nav}>
        <Link href="/" asChild><Pressable><Text style={styles.brand}>NEXUS <Text style={styles.gold}>HISTORIA</Text></Text></Pressable></Link>
        <Link href="/(tabs)" asChild><Pressable style={styles.navButton}><Text style={styles.navText}>ABRIR PLATAFORMA ↗</Text></Pressable></Link>
      </View>
      <View style={styles.hero}>
        <Text style={styles.kicker}>NEXUS / SOBRE O PROJETO</Text>
        <Text style={styles.title}>Tecnologia a serviço da investigação histórica.</Text>
        <Text style={styles.lead}>O Nexus é um ambiente de trabalho para quem quer formular perguntas melhores, organizar referências e avaliar explicações sobre o passado com transparência.</Text>
      </View>
      <View style={styles.panel}>
        <Text style={styles.panelKicker}>NOSSO PRINCÍPIO</Text>
        <Text style={styles.quote}>A confiança não vem de uma resposta que soa convincente. Vem de evidências rastreáveis, contexto e possibilidade de revisão.</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.heading}>O que está disponível nesta versão</Text>
        {[
          ["Pesquisa e planejamento", "Organização de perguntas, subquestões, recortes e estratégias de busca."],
          ["Fontes", "Cadastro de referências, procedência, limitações e possíveis duplicatas."],
          ["Comparação", "Estruturação de posições e divergências sem escolher automaticamente um vencedor."],
          ["Afirmações", "Registro de proposições, justificativas, referências e contraevidências."],
          ["Cronologia", "Organização de intervalos e relações temporais, com datas aproximadas ou disputadas."],
          ["Base de conhecimento", "Verbetes introdutórios que indicam caminhos para aprofundamento."],
        ].map(([title, description]) => <View key={title} style={styles.feature}><Text style={styles.featureTitle}>{title}</Text><Text style={styles.featureText}>{description}</Text></View>)}
        <Text style={styles.heading}>O que ainda está em desenvolvimento</Text>
        <Text style={styles.paragraph}>Esta versão não possui contas de usuário, painel administrativo, IA generativa integrada, sincronização em nuvem ou publicação pública. Os dados de pesquisa são armazenados localmente no dispositivo. Essas funções exigem implementação e validação próprias antes de serem anunciadas como disponíveis.</Text>
        <Text style={styles.paragraph}>O projeto prioriza uma base verificável antes de adicionar automações que possam dar aparência de certeza a informações não conferidas.</Text>
      </View>
      <Link href="/metodologia" asChild><Pressable style={styles.cta}><Text style={styles.ctaText}>CONHECER A METODOLOGIA ↗</Text></Pressable></Link>
      <Text style={styles.footer}>NEXUS HISTORIA · PROJETO EM DESENVOLVIMENTO</Text>
    </ScrollView>
  );
}

const styles=StyleSheet.create({
 page:{flex:1,backgroundColor:"#090D14"},content:{paddingBottom:40},
 nav:{minHeight:76,paddingHorizontal:23,paddingVertical:16,borderBottomWidth:1,borderBottomColor:"#202A37",flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:12},
 brand:{color:"#F0F2F5",fontSize:15,fontWeight:"900",letterSpacing:1.5},gold:{color:"#C8A96B"},
 navButton:{borderWidth:1,borderColor:"#4A4435",borderRadius:5,paddingHorizontal:12,paddingVertical:10},navText:{color:"#D8C18F",fontSize:9,fontWeight:"800"},
 hero:{paddingHorizontal:24,paddingTop:52,paddingBottom:36,maxWidth:900,width:"100%",alignSelf:"center"},
 kicker:{color:"#C8A96B",fontSize:9,fontWeight:"800",letterSpacing:1.8},
 title:{color:"#F0F2F5",fontSize:35,lineHeight:43,fontWeight:"700",marginTop:17,maxWidth:760},
 lead:{color:"#A5AFBD",fontSize:14,lineHeight:23,marginTop:17,maxWidth:720},
 panel:{backgroundColor:"#121B27",borderTopWidth:1,borderBottomWidth:1,borderColor:"#2B3949",padding:24},
 panelKicker:{color:"#C8A96B",fontSize:9,fontWeight:"800",letterSpacing:1.5},
 quote:{color:"#E8EDF2",fontSize:21,lineHeight:30,fontWeight:"600",marginTop:13,maxWidth:850},
 body:{paddingHorizontal:24,paddingTop:35,maxWidth:900,width:"100%",alignSelf:"center"},
 heading:{color:"#EDF0F4",fontSize:23,fontWeight:"700",marginTop:18,marginBottom:17},
 feature:{paddingVertical:14,borderBottomWidth:1,borderBottomColor:"#25313E"},
 featureTitle:{color:"#D7BC83",fontSize:14,fontWeight:"800"},
 featureText:{color:"#A3AFBD",fontSize:12,lineHeight:19,marginTop:6},
 paragraph:{color:"#A5AFBD",fontSize:12,lineHeight:21,marginBottom:13},
 cta:{alignSelf:"center",backgroundColor:"#C8A96B",paddingHorizontal:20,paddingVertical:15,borderRadius:5,marginTop:28},
 ctaText:{color:"#10151D",fontSize:10,fontWeight:"900",letterSpacing:0.7},
 footer:{color:"#657184",fontSize:9,letterSpacing:1,textAlign:"center",marginTop:33},
});
