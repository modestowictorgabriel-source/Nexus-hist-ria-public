import { Link } from "expo-router";
import { ScrollView, StyleSheet, Text, Pressable, View, useWindowDimensions } from "react-native";

const pillars = [
  ["01", "Investigar com método", "Transforme uma dúvida em perguntas menores, recortes claros e caminhos de pesquisa verificáveis."],
  ["02", "Rastrear as fontes", "Registre autoria, data, proveniência, contexto, localização e limitações de cada material."],
  ["03", "Comparar interpretações", "Coloque argumentos lado a lado sem confundir divergência interpretativa com contradição factual."],
];

const modules = [
  ["PESQUISA", "Biblioteca de temas e busca inicial por assunto.", "/(tabs)/explore"],
  ["INVESTIGAÇÃO", "Planos de pesquisa e consulta bibliográfica OpenAlex.", "/(tabs)/investigate"],
  ["FONTES", "Cadastro de referências, procedência e limitações.", "/(tabs)/sources"],
  ["COMPARAÇÃO", "Exame estruturado de posições e divergências.", "/(tabs)/compare"],
  ["AFIRMAÇÕES", "Registro de argumentos, referências e contraevidências.", "/(tabs)/claims"],
  ["CRONOLOGIA", "Intervalos históricos e relações temporais.", "/(tabs)/chronology"],
  ["BACKUP", "Exporte uma cópia local dos seus registros de pesquisa.", "/(tabs)/backup"],
];

export default function WebsiteHome() {
  const { width } = useWindowDimensions();
  const compact = width < 600;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <View style={styles.nav}>
        <Link href="/" asChild><Pressable><Text style={styles.brand}>NEXUS <Text style={styles.gold}>HISTORIA</Text></Text><Text style={styles.brandSub}>PESQUISA HISTÓRICA COM RIGOR</Text></Pressable></Link>
        <View style={styles.navLinks}>
          <Link href="/metodologia" asChild><Pressable><Text style={styles.navLink}>METODOLOGIA</Text></Pressable></Link>
          <Link href="/sobre" asChild><Pressable><Text style={styles.navLink}>SOBRE</Text></Pressable></Link>
          <Link href="/privacidade" asChild><Pressable><Text style={styles.navLink}>PRIVACIDADE</Text></Pressable></Link>
          <Link href="/(tabs)/investigate" asChild><Pressable style={styles.navButton}><Text style={styles.navButtonText}>ABRIR PLATAFORMA ↗</Text></Pressable></Link>
        </View>
      </View>

      <View style={styles.hero}>
        <Text style={styles.eyebrow}>CONHECIMENTO · EVIDÊNCIA · CONTEXTO</Text>
        <Text style={[styles.headline, compact && styles.headlineCompact]}>O passado merece{"\n"}mais que uma resposta.</Text>
        <Text style={styles.lead}>Uma plataforma de investigação histórica para organizar fontes, examinar evidências e compreender como o conhecimento sobre o passado é construído.</Text>
        <View style={styles.actions}>
          <Link href="/(tabs)/investigate" asChild><Pressable style={styles.primary}><Text style={styles.primaryText}>COMEÇAR A INVESTIGAR ↗</Text></Pressable></Link>
          <Link href="/metodologia" asChild><Pressable style={styles.secondary}><Text style={styles.secondaryText}>CONHECER O MÉTODO</Text></Pressable></Link>
        </View>
        <View style={styles.heroRule} />
        <View style={styles.principleRow}>
          <View style={styles.principle}><Text style={styles.principleValue}>01</Text><Text style={styles.principleLabel}>EVIDÊNCIA ANTES DA CONCLUSÃO</Text></View>
          <View style={styles.principle}><Text style={styles.principleValue}>02</Text><Text style={styles.principleLabel}>FONTES COM PROCEDÊNCIA</Text></View>
          <View style={styles.principle}><Text style={styles.principleValue}>03</Text><Text style={styles.principleLabel}>INCERTEZA EXPLÍCITA</Text></View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionKicker}>A METODOLOGIA</Text>
        <Text style={styles.sectionTitle}>Não basta encontrar informação. É preciso saber o que ela sustenta.</Text>
        <Text style={styles.sectionLead}>O Nexus separa o registro documental da leitura que fazemos dele. Uma fonte pode ser relevante sem responder sozinha a uma pergunta.</Text>
        <View style={styles.pillars}>
          {pillars.map(([number, title, description]) => <View key={number} style={styles.pillar}><Text style={styles.pillarNumber}>{number}</Text><Text style={styles.pillarTitle}>{title}</Text><Text style={styles.pillarText}>{description}</Text></View>)}
        </View>
        <Link href="/metodologia" asChild><Pressable style={styles.inlineLink}><Text style={styles.inlineLinkText}>LER O PROTOCOLO COMPLETO ↗</Text></Pressable></Link>
      </View>

      <View style={styles.modulesSection}>
        <View style={styles.sectionInner}>
          <Text style={styles.sectionKicker}>AMBIENTE DE PESQUISA</Text>
          <Text style={styles.sectionTitle}>Ferramentas para acompanhar cada etapa da investigação.</Text>
          <Text style={styles.sectionLead}>Entre em um módulo para experimentar os recursos disponíveis na versão de desenvolvimento.</Text>
          <View style={styles.moduleGrid}>
            {modules.map(([name, description, href], index) => <Link key={name} href={href as any} asChild><Pressable style={styles.moduleCard}><Text style={styles.moduleNumber}>0{index + 1} / NEXUS CORE</Text><Text style={styles.moduleTitle}>{name}</Text><Text style={styles.moduleText}>{description}</Text><Text style={styles.moduleArrow}>ABRIR MÓDULO ↗</Text></Pressable></Link>)}
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionKicker}>COMO FUNCIONA</Text>
        <Text style={styles.sectionTitle}>Da pergunta à conclusão, sem pular etapas.</Text>
        <Text style={styles.sectionLead}>O Nexus organiza o percurso da pesquisa para que cada decisão possa ser examinada e revista.</Text>
        <View style={styles.workflow}>
          <View style={styles.workflowItem}><Text style={styles.workflowNumber}>01 / PERGUNTA</Text><Text style={styles.workflowTitle}>Defina o problema</Text><Text style={styles.workflowText}>Delimite período, lugar, conceitos e o que você realmente quer descobrir.</Text></View>
          <View style={styles.workflowItem}><Text style={styles.workflowNumber}>02 / DOCUMENTAÇÃO</Text><Text style={styles.workflowTitle}>Reúna as fontes</Text><Text style={styles.workflowText}>Registre autoria, origem, contexto e limites dos materiais consultados.</Text></View>
          <View style={styles.workflowItem}><Text style={styles.workflowNumber}>03 / ANÁLISE</Text><Text style={styles.workflowTitle}>Compare e revise</Text><Text style={styles.workflowText}>Relacione evidências, interpretações, divergências e contraevidências.</Text></View>
        </View>
      </View>

      <View style={styles.modulesSection}>
        <View style={styles.sectionInner}>
          <Text style={styles.sectionKicker}>PERGUNTAS FREQUENTES</Text>
          <Text style={styles.sectionTitle}>Transparência sobre o que a plataforma faz.</Text>
          <View style={styles.faqList}>
            <View style={styles.faqItem}><Text style={styles.faqQuestion}>O Nexus determina se uma afirmação histórica é verdadeira?</Text><Text style={styles.faqAnswer}>Não. Ele ajuda a organizar fontes e argumentos. A avaliação histórica exige análise crítica e revisão humana.</Text></View>
            <View style={styles.faqItem}><Text style={styles.faqQuestion}>Os resultados do OpenAlex são provas?</Text><Text style={styles.faqAnswer}>Não. São metadados bibliográficos e pistas para localizar trabalhos que precisam ser conferidos.</Text></View>
            <View style={styles.faqItem}><Text style={styles.faqQuestion}>Meus registros ficam sincronizados na nuvem?</Text><Text style={styles.faqAnswer}>Ainda não. Nesta versão, os registros ficam no armazenamento local do dispositivo.</Text></View>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionKicker}>TRANSPARÊNCIA</Text>
        <Text style={styles.sectionTitle}>Uma plataforma em desenvolvimento, sem promessas falsas.</Text>
        <Text style={styles.sectionLead}>O núcleo atual organiza pesquisas e referências localmente. Ainda não há contas de usuário, painel administrativo, IA generativa integrada ou sincronização em nuvem.</Text>
        <View style={styles.transparency}>
          <Text style={styles.transparencyTitle}>O que isso significa?</Text>
          <Text style={styles.transparencyText}>Os dados cadastrados ficam no armazenamento local do dispositivo. A busca bibliográfica consulta metadados públicos do OpenAlex. Nenhum resultado é automaticamente certificado como verdadeiro.</Text>
          <Link href="/privacidade" asChild><Pressable style={styles.inlineLink}><Text style={styles.inlineLinkText}>VER DADOS E PRIVACIDADE ↗</Text></Pressable></Link>
        </View>
      </View>

      <View style={styles.footer}>
        <View style={styles.footerTop}>
          <View><Text style={styles.footerBrand}>NEXUS <Text style={styles.gold}>HISTORIA</Text></Text><Text style={styles.footerText}>PESQUISA HISTÓRICA COM RIGOR</Text></View>
          <View style={styles.footerNav}>
            <Link href="/sobre" asChild><Pressable><Text style={styles.footerLink}>Sobre o projeto</Text></Pressable></Link>
            <Link href="/metodologia" asChild><Pressable><Text style={styles.footerLink}>Metodologia</Text></Pressable></Link>
            <Link href="/privacidade" asChild><Pressable><Text style={styles.footerLink}>Privacidade</Text></Pressable></Link>
          </View>
        </View>
        <View style={styles.footerRule} />
        <Text style={styles.disclaimer}>NEXUS HISTORIA · VERSÃO DE DESENVOLVIMENTO 0.1 · O Nexus organiza processos de pesquisa; não autentica automaticamente documentos nem determina a verdade histórica.</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
 page:{flex:1,backgroundColor:"#090D14"},content:{paddingBottom:0},
 nav:{minHeight:82,paddingHorizontal:26,paddingVertical:16,borderBottomWidth:1,borderBottomColor:"#202A37",flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:18,flexWrap:"wrap"},
 brand:{color:"#F0F2F5",fontSize:16,fontWeight:"900",letterSpacing:1.7},gold:{color:"#C8A96B"},brandSub:{color:"#768396",fontSize:8,letterSpacing:1.4,marginTop:5},
 navLinks:{flexDirection:"row",alignItems:"center",gap:17,flexWrap:"wrap"},navLink:{color:"#AAB4C1",fontSize:9,fontWeight:"700",letterSpacing:0.7,paddingVertical:12},
 navButton:{borderWidth:1,borderColor:"#6B593A",paddingHorizontal:13,paddingVertical:11,borderRadius:5},navButtonText:{color:"#D8C18F",fontSize:9,fontWeight:"800",letterSpacing:0.5},
 hero:{paddingHorizontal:26,paddingTop:74,paddingBottom:36,maxWidth:1050,width:"100%",alignSelf:"center"},
 eyebrow:{color:"#C8A96B",fontSize:9,letterSpacing:2.1,fontWeight:"800"},headline:{color:"#F1F3F5",fontSize:48,lineHeight:55,fontWeight:"700",letterSpacing:-1.8,marginTop:23},headlineCompact:{fontSize:36,lineHeight:42,letterSpacing:-1.1},
 lead:{color:"#A7B1BF",fontSize:15,lineHeight:25,maxWidth:620,marginTop:20},actions:{flexDirection:"row",alignItems:"center",flexWrap:"wrap",gap:12,marginTop:28},
 primary:{backgroundColor:"#C8A96B",borderRadius:5,paddingHorizontal:19,paddingVertical:16},primaryText:{color:"#10151D",fontSize:10,fontWeight:"900",letterSpacing:0.6},
 secondary:{borderWidth:1,borderColor:"#465364",borderRadius:5,paddingHorizontal:18,paddingVertical:15},secondaryText:{color:"#C4CEDA",fontSize:9,fontWeight:"800",letterSpacing:0.6},
 heroRule:{height:1,backgroundColor:"#283341",marginTop:62},principleRow:{flexDirection:"row",flexWrap:"wrap",gap:24,paddingTop:22},
 principle:{minWidth:145,flex:1},principleValue:{color:"#C8A96B",fontSize:18,fontWeight:"700"},principleLabel:{color:"#8793A3",fontSize:8,letterSpacing:1.1,marginTop:7},
 section:{paddingHorizontal:26,paddingTop:60,paddingBottom:62,maxWidth:1050,width:"100%",alignSelf:"center"},
 sectionKicker:{color:"#C8A96B",fontSize:9,letterSpacing:1.8,fontWeight:"800"},sectionTitle:{color:"#EDF0F4",fontSize:29,lineHeight:37,fontWeight:"700",maxWidth:690,marginTop:15},
 sectionLead:{color:"#9CA8B7",fontSize:13,lineHeight:21,maxWidth:680,marginTop:13},
 workflow:{gap:12,marginTop:28},workflowItem:{backgroundColor:"#111925",borderColor:"#263342",borderWidth:1,borderRadius:7,padding:18},workflowNumber:{color:"#C8A96B",fontSize:9,fontWeight:"900",letterSpacing:1},workflowTitle:{color:"#E7EBF0",fontSize:16,fontWeight:"800",marginTop:10},workflowText:{color:"#9BA7B6",fontSize:12,lineHeight:19,marginTop:6},
 pillars:{flexDirection:"row",flexWrap:"wrap",gap:12,marginTop:32},pillar:{flex:1,minWidth:220,backgroundColor:"#111925",borderColor:"#263342",borderWidth:1,borderRadius:7,padding:18},
 pillarNumber:{color:"#C8A96B",fontSize:10,fontWeight:"800"},pillarTitle:{color:"#E7EBF0",fontSize:16,fontWeight:"700",marginTop:18},pillarText:{color:"#9BA7B6",fontSize:11,lineHeight:18,marginTop:9},
 inlineLink:{alignSelf:"flex-start",paddingVertical:12,marginTop:12},inlineLinkText:{color:"#D8BC7F",fontSize:9,fontWeight:"900",letterSpacing:0.8},
 modulesSection:{backgroundColor:"#0F1722",paddingVertical:56},sectionInner:{paddingHorizontal:26,maxWidth:1050,width:"100%",alignSelf:"center"},
 moduleGrid:{flexDirection:"row",flexWrap:"wrap",gap:12,marginTop:28},moduleCard:{flex:1,minWidth:230,backgroundColor:"#141F2C",borderColor:"#2B3949",borderWidth:1,borderRadius:7,padding:17,minHeight:155},
 moduleNumber:{color:"#8A96A7",fontSize:8,letterSpacing:1.1,fontWeight:"800"},moduleTitle:{color:"#E7EBF0",fontSize:16,fontWeight:"800",marginTop:17},moduleText:{color:"#9DA9B8",fontSize:11,lineHeight:18,marginTop:7},moduleArrow:{color:"#D5B879",fontSize:9,fontWeight:"900",letterSpacing:0.6,marginTop:17},
 faqList:{marginTop:22},faqItem:{paddingVertical:17,borderBottomWidth:1,borderBottomColor:"#2A3644"},faqQuestion:{color:"#E7EBF0",fontSize:14,fontWeight:"800",lineHeight:21},faqAnswer:{color:"#A4AFBD",fontSize:12,lineHeight:20,marginTop:7},
 transparency:{backgroundColor:"#111925",borderWidth:1,borderColor:"#293747",borderRadius:7,padding:18,marginTop:25},transparencyTitle:{color:"#D9C18F",fontSize:13,fontWeight:"800"},transparencyText:{color:"#A4AFBD",fontSize:11,lineHeight:19,marginTop:8},
 footer:{paddingHorizontal:26,paddingTop:29,paddingBottom:34,maxWidth:1050,width:"100%",alignSelf:"center"},footerTop:{flexDirection:"row",justifyContent:"space-between",gap:20,flexWrap:"wrap"},
 footerBrand:{color:"#E8ECF1",fontSize:13,fontWeight:"900",letterSpacing:1.5},footerText:{color:"#748194",fontSize:8,letterSpacing:1.2,marginTop:7},
 footerNav:{flexDirection:"row",gap:16,flexWrap:"wrap"},footerLink:{color:"#9CA8B7",fontSize:10,paddingVertical:12},footerRule:{height:1,backgroundColor:"#26313E",marginTop:24,marginBottom:16},
 disclaimer:{color:"#788496",fontSize:9,lineHeight:15,maxWidth:720},
});
