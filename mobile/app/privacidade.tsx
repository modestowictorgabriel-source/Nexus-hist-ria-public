import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, Pressable, View } from "react-native";

export default function PrivacyPage() {
  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.nav}>
        <Link href="/" asChild><Pressable><Text style={styles.brand}>NEXUS <Text style={styles.gold}>HISTORIA</Text></Text></Pressable></Link>
        <Link href="/(tabs)" asChild><Pressable style={styles.navButton}><Text style={styles.navText}>VOLTAR À PLATAFORMA</Text></Pressable></Link>
      </View>
      <View style={styles.body}>
        <Text style={styles.kicker}>NEXUS / DADOS E PRIVACIDADE</Text>
        <Text style={styles.title}>Seus registros de pesquisa ficam no dispositivo nesta versão.</Text>
        <Text style={styles.lead}>Esta página descreve o comportamento técnico conhecido do protótipo atual. Não é uma promessa de política para serviços futuros.</Text>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Armazenamento local</Text>
          <Text style={styles.text}>Fontes, comparações e afirmações são gravadas no armazenamento local do aplicativo usando AsyncStorage. Não há sincronização ou backup remoto configurado.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pesquisa bibliográfica</Text>
          <Text style={styles.text}>A ferramenta de investigação pode consultar o catálogo público OpenAlex para recuperar metadados bibliográficos. A consulta envolve o envio dos termos pesquisados ao serviço externo.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contas e administração</Text>
          <Text style={styles.text}>Cadastro, autenticação e painel administrativo ainda não foram implementados. Não insira senhas nem dados pessoais esperando que exista uma conta Nexus.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Limitações</Text>
          <Text style={styles.text}>Desinstalar ou limpar os dados do aplicativo pode apagar os registros locais. Como ainda não existe backup remoto, exporte ou preserve manualmente informações importantes antes de trocar de dispositivo.</Text>
        </View>
        <Text style={styles.updated}>ESTADO DOCUMENTADO: VERSÃO DE DESENVOLVIMENTO 0.1</Text>
      </View>
      <Text style={styles.footer}>NEXUS HISTORIA · TRANSPARÊNCIA TÉCNICA</Text>
    </ScrollView>
  );
}

const styles=StyleSheet.create({
 page:{flex:1,backgroundColor:"#090D14"},content:{paddingBottom:40},
 nav:{minHeight:76,paddingHorizontal:23,paddingVertical:16,borderBottomWidth:1,borderBottomColor:"#202A37",flexDirection:"row",justifyContent:"space-between",alignItems:"center",gap:12},
 brand:{color:"#F0F2F5",fontSize:15,fontWeight:"900",letterSpacing:1.5},gold:{color:"#C8A96B"},
 navButton:{borderWidth:1,borderColor:"#4A4435",borderRadius:5,paddingHorizontal:12,paddingVertical:10},navText:{color:"#D8C18F",fontSize:9,fontWeight:"800"},
 body:{paddingHorizontal:24,paddingTop:48,maxWidth:850,width:"100%",alignSelf:"center"},
 kicker:{color:"#C8A96B",fontSize:9,fontWeight:"800",letterSpacing:1.8},
 title:{color:"#F0F2F5",fontSize:33,lineHeight:42,fontWeight:"700",marginTop:17},
 lead:{color:"#A5AFBD",fontSize:13,lineHeight:21,marginTop:15,marginBottom:25},
 card:{backgroundColor:"#111925",borderWidth:1,borderColor:"#263342",borderRadius:7,padding:17,marginBottom:11},
 cardTitle:{color:"#D7BC83",fontSize:14,fontWeight:"800"},
 text:{color:"#AAB4C1",fontSize:12,lineHeight:20,marginTop:8},
 updated:{color:"#758194",fontSize:9,letterSpacing:1,marginTop:18},
 footer:{color:"#657184",fontSize:9,letterSpacing:1,textAlign:"center",marginTop:35},
});
