import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { useNexusAuth } from "../../src/core/auth-context";
import { supabase } from "../../src/core/supabase";

type PostType = "curiosity" | "research" | "question" | "feedback" | "reply";
type Post = { id: string; user_id: string; post_type: PostType; parent_post_id: string | null; title: string | null; body: string; source_url: string | null; created_at: string };
type Filter = "all" | "curiosity" | "research" | "question";

const labels: Record<string,string> = { curiosity: "CURIOSIDADE", research: "PESQUISA", question: "PERGUNTA", reply: "RESPOSTA", feedback: "FEEDBACK PRIVADO" };

export default function CommunityScreen() {
  const { user, loading: authLoading } = useNexusAuth();
  const [filter, setFilter] = useState<Filter>("all");
  const [posts, setPosts] = useState<Post[]>([]);
  const [replies, setReplies] = useState<Record<string,Post[]>>({});
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [kind, setKind] = useState<"curiosity"|"research"|"question">("curiosity");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [feedback, setFeedback] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string,string>>({});
  const [replyingTo, setReplyingTo] = useState<string|null>(null);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    if (!user) { setPosts([]); setReplies({}); return; }
    setLoading(true); setMessage("");
    try {
      let query = supabase.from("nexus_community_posts").select("id,user_id,post_type,parent_post_id,title,body,source_url,created_at")
        .neq("post_type","feedback").is("parent_post_id",null).eq("status","published")
        .order("created_at",{ascending:false}).limit(50);
      if (filter !== "all") query = query.eq("post_type",filter);
      const {data,error} = await query;
      if (error) throw error;
      const rows = (data ?? []) as Post[];
      setPosts(rows);
      if (rows.length) {
        const {data: childRows,error: childError} = await supabase.from("nexus_community_posts")
          .select("id,user_id,post_type,parent_post_id,title,body,source_url,created_at")
          .in("parent_post_id",rows.map(p=>p.id)).eq("post_type","reply").eq("status","published")
          .order("created_at",{ascending:true});
        if (childError) throw childError;
        const grouped: Record<string,Post[]> = {};
        for (const reply of (childRows ?? []) as Post[]) {
          if (!reply.parent_post_id) continue;
          (grouped[reply.parent_post_id] ??= []).push(reply);
        }
        setReplies(grouped);
      } else setReplies({});
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível carregar a comunidade.");
    } finally { setLoading(false); }
  },[user?.id,filter]);

  useFocusEffect(useCallback(()=>{ void load(); },[load]));

  async function publish() {
    if (!user) { router.push("/conta"); return; }
    if (title.trim().length < 3 || body.trim().length < 2) { setMessage("Preencha um título e um conteúdo válido."); return; }
    if (sourceUrl.trim() && !/^https:\/\//i.test(sourceUrl.trim())) { setMessage("A fonte deve começar com https://"); return; }
    setSending(true); setMessage("");
    try {
      const {error} = await supabase.from("nexus_community_posts").insert({
        user_id:user.id, post_type:kind, title:title.trim(), body:body.trim(),
        source_url:sourceUrl.trim() || null, status:"published"
      });
      if (error) throw error;
      setTitle(""); setBody(""); setSourceUrl(""); setMessage("Publicação enviada à comunidade.");
      await load();
    } catch(e) { setMessage(e instanceof Error ? e.message : "Falha ao publicar. Verifique se a comunidade já foi ativada no servidor."); }
    finally { setSending(false); }
  }

  async function sendReply(parentId:string) {
    if (!user) { router.push("/conta"); return; }
    const text = (replyDrafts[parentId] ?? "").trim();
    if (text.length < 2) return;
    setSending(true); setMessage("");
    try {
      const {error} = await supabase.from("nexus_community_posts").insert({user_id:user.id,post_type:"reply",parent_post_id:parentId,body:text,status:"published"});
      if (error) throw error;
      setReplyDrafts(s=>({...s,[parentId]:""})); setReplyingTo(null); await load();
    } catch(e) { setMessage(e instanceof Error ? e.message : "Não foi possível enviar a resposta."); }
    finally { setSending(false); }
  }

  async function sendFeedback() {
    if (!user) { router.push("/conta"); return; }
    if (feedback.trim().length < 5) { setMessage("Escreva um feedback com pelo menos 5 caracteres."); return; }
    setSending(true); setMessage("");
    try {
      const {error} = await supabase.from("nexus_community_posts").insert({user_id:user.id,post_type:"feedback",body:feedback.trim(),status:"published"});
      if (error) throw error;
      setFeedback(""); setMessage("Feedback enviado em privado à equipe NEXUS.");
    } catch(e) { setMessage(e instanceof Error ? e.message : "Não foi possível enviar o feedback."); }
    finally { setSending(false); }
  }

  if (authLoading) return <View style={s.center}><ActivityIndicator color="#D6B879"/><Text style={s.muted}>Verificando acesso...</Text></View>;
  if (!user) return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Text style={s.kicker}>NEXUS / COMUNIDADE</Text><Text style={s.heading}>Conhecimento compartilhado</Text>
    <Text style={s.subtitle}>Um espaço para curiosidades históricas, pesquisas, perguntas, respostas e sugestões para melhorar a plataforma.</Text>
    <View style={s.card}><Text style={s.cardTitle}>A comunidade é exclusiva para membros.</Text><Text style={s.muted}>Entre ou crie uma conta gratuita para publicar, responder e enviar feedback. A navegação como convidado continua disponível no restante do NEXUS.</Text>
    <Pressable style={s.primary} onPress={()=>router.push("/conta")}><Text style={s.primaryText}>ENTRAR OU CRIAR CONTA</Text></Pressable></View>
  </ScrollView>;

  return <ScrollView style={s.page} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <Text style={s.kicker}>NEXUS / COMUNIDADE</Text>
    <Text style={s.heading}>Conhecimento compartilhado</Text>
    <Text style={s.subtitle}>Publique descobertas, compartilhe fontes, faça perguntas e ajude a aprimorar o NEXUS. Apenas contas autenticadas podem participar.</Text>
    <View style={s.card}>
      <Text style={s.section}>NOVA PUBLICAÇÃO</Text>
      <View style={s.chips}>
        {(["curiosity","research","question"] as const).map(v=><Pressable key={v} onPress={()=>setKind(v)} style={[s.chip,kind===v&&s.chipActive]}><Text style={[s.chipText,kind===v&&s.chipTextActive]}>{labels[v]}</Text></Pressable>)}
      </View>
      <Text style={s.label}>TÍTULO</Text><TextInput value={title} onChangeText={setTitle} maxLength={140} placeholder="Qual é a descoberta?" placeholderTextColor="#7D899A" style={s.input}/>
      <Text style={s.label}>CONTEÚDO</Text><TextInput value={body} onChangeText={setBody} multiline maxLength={12000} textAlignVertical="top" placeholder="Explique a curiosidade, pesquisa ou pergunta. Diferencie evidência de hipótese." placeholderTextColor="#7D899A" style={[s.input,s.multiline]}/>
      <Text style={s.label}>FONTE / LINK (OPCIONAL)</Text><TextInput value={sourceUrl} onChangeText={setSourceUrl} autoCapitalize="none" keyboardType="url" placeholder="https://..." placeholderTextColor="#7D899A" style={s.input}/>
      <Pressable style={s.primary} onPress={publish} disabled={sending}><Text style={s.primaryText}>{sending?"ENVIANDO...":"PUBLICAR NA COMUNIDADE"}</Text></Pressable>
    </View>
    <View style={s.card}>
      <Text style={s.section}>FEEDBACK DO SITE</Text><Text style={s.muted}>Seu feedback é privado: somente você e a equipe administradora podem visualizá-lo.</Text>
      <TextInput value={feedback} onChangeText={setFeedback} multiline maxLength={5000} textAlignVertical="top" placeholder="Conte o que está funcionando, o que está confuso ou o que deveria melhorar..." placeholderTextColor="#7D899A" style={[s.input,s.multiline]}/>
      <Pressable style={s.secondary} onPress={sendFeedback} disabled={sending}><Text style={s.secondaryText}>ENVIAR FEEDBACK PRIVADO</Text></Pressable>
    </View>
    <Text style={s.section}>PUBLICAÇÕES DOS MEMBROS</Text>
    <View style={s.chips}>
      {(["all","curiosity","research","question"] as const).map(v=><Pressable key={v} onPress={()=>setFilter(v)} style={[s.chip,filter===v&&s.chipActive]}><Text style={[s.chipText,filter===v&&s.chipTextActive]}>{v==="all"?"TODAS":labels[v]}</Text></Pressable>)}
    </View>
    {loading?<ActivityIndicator color="#D6B879" style={{margin:20}}/>:posts.length===0?<Text style={s.muted}>Ainda não há publicações nesta categoria. Seja o primeiro a compartilhar uma descoberta.</Text>:posts.map(post=><View key={post.id} style={s.post}>
      <Text style={s.postType}>{labels[post.post_type]??"PUBLICAÇÃO"}</Text>
      {!!post.title&&<Text style={s.postTitle}>{post.title}</Text>}
      <Text style={s.postBody}>{post.body}</Text>
      {!!post.source_url&&<Pressable onPress={()=>Linking.openURL(post.source_url!)}><Text style={s.source}>ABRIR FONTE ↗</Text></Pressable>}
      <Text style={s.date}>{new Date(post.created_at).toLocaleString("pt-BR")}</Text>
      {(replies[post.id]??[]).map(reply=><View key={reply.id} style={s.reply}><Text style={s.replyLabel}>RESPOSTA</Text><Text style={s.postBody}>{reply.body}</Text></View>)}
      {replyingTo===post.id?<View style={{marginTop:10}}><TextInput value={replyDrafts[post.id]??""} onChangeText={v=>setReplyDrafts(old=>({...old,[post.id]:v}))} multiline placeholder="Escreva uma resposta..." placeholderTextColor="#7D899A" style={s.input}/><Pressable style={s.secondary} onPress={()=>sendReply(post.id)} disabled={sending}><Text style={s.secondaryText}>ENVIAR RESPOSTA</Text></Pressable></View>:<Pressable onPress={()=>setReplyingTo(post.id)}><Text style={s.replyAction}>RESPONDER +</Text></Pressable>}
    </View>)}
    {!!message&&<Text style={s.notice}>{message}</Text>}
  </ScrollView>;
}

const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#090D14"},content:{padding:20,paddingTop:32,paddingBottom:55},center:{flex:1,backgroundColor:"#090D14",alignItems:"center",justifyContent:"center",gap:12},
 kicker:{color:"#C8A96B",fontSize:10,letterSpacing:2,fontWeight:"800"},heading:{color:"#F0F2F5",fontSize:28,fontWeight:"800",marginTop:12},subtitle:{color:"#9DA8B7",fontSize:13,lineHeight:20,marginTop:10},
 card:{backgroundColor:"#111925",borderColor:"#293445",borderWidth:1,borderRadius:13,padding:16,marginTop:20},cardTitle:{color:"#F1F4F8",fontSize:17,fontWeight:"800",marginBottom:10},
 section:{color:"#D6B879",fontSize:11,fontWeight:"800",letterSpacing:1.4,marginTop:18,marginBottom:12},label:{color:"#C8A96B",fontSize:9,letterSpacing:1.3,fontWeight:"800",marginTop:14,marginBottom:7},
 input:{backgroundColor:"#0B111A",borderColor:"#293445",borderWidth:1,borderRadius:9,color:"#F4F6F8",padding:12,fontSize:13},multiline:{minHeight:105,textAlignVertical:"top"},
 chips:{flexDirection:"row",flexWrap:"wrap",gap:7,marginVertical:8},chip:{borderColor:"#354255",borderWidth:1,borderRadius:20,paddingVertical:8,paddingHorizontal:10},chipActive:{backgroundColor:"#D6B879",borderColor:"#D6B879"},chipText:{color:"#AEB8C6",fontSize:9,fontWeight:"800"},chipTextActive:{color:"#111722"},
 primary:{backgroundColor:"#C8A96B",borderRadius:9,padding:15,alignItems:"center",marginTop:16,minHeight:46,justifyContent:"center"},primaryText:{color:"#101722",fontSize:10,fontWeight:"900",letterSpacing:1},
 secondary:{borderColor:"#8A7549",borderWidth:1,borderRadius:9,padding:13,alignItems:"center",marginTop:12,minHeight:44,justifyContent:"center"},secondaryText:{color:"#E4D1A7",fontSize:10,fontWeight:"800",letterSpacing:.7},
 muted:{color:"#929EAE",fontSize:12,lineHeight:19},post:{backgroundColor:"#111925",borderColor:"#293445",borderWidth:1,borderRadius:12,padding:15,marginTop:12},postType:{color:"#D6B879",fontSize:9,fontWeight:"900",letterSpacing:1.2},postTitle:{color:"#F2F4F7",fontSize:17,fontWeight:"800",marginTop:9},postBody:{color:"#C2CBD6",fontSize:13,lineHeight:20,marginTop:8},source:{color:"#D6B879",fontSize:10,fontWeight:"800",marginTop:12},date:{color:"#788598",fontSize:9,marginTop:12},reply:{marginTop:12,marginLeft:10,paddingLeft:12,borderLeftWidth:2,borderLeftColor:"#76633F"},replyLabel:{color:"#8F9CAF",fontSize:9,fontWeight:"800",letterSpacing:1},replyAction:{color:"#D6B879",fontSize:10,fontWeight:"900",marginTop:14},notice:{color:"#D5C18F",fontSize:12,lineHeight:18,marginTop:14}
});
