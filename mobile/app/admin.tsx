import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, Pressable, View } from "react-native";
import { router } from "expo-router";
import { supabase } from "../src/core/supabase";
import { useNexusAuth } from "../src/core/auth-context";

type Profile = { user_id: string; email: string; created_at: string; role?: string };

export default function AdminScreen() {
  const { user, role, loading } = useNexusAuth();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user || role !== "admin") { router.replace("/conta"); return; }
    let active = true;
    setBusy(true);
    Promise.all([
      supabase.from("nexus_profiles").select("user_id,email,created_at").order("created_at", { ascending: true }),
      supabase.from("nexus_user_roles").select("user_id,role"),
    ]).then(([profileResult, roleResult]) => {
      if (!active) return;
      if (profileResult.error || roleResult.error) {
        setError("Não foi possível carregar as contas. Verifique se a migração de autenticação do NEXUS foi aplicada no Supabase.");
      } else {
        const roles = new Map((roleResult.data ?? []).map((item) => [item.user_id, item.role]));
        setProfiles((profileResult.data ?? []).map((item) => ({ ...item, role: roles.get(item.user_id) })) as Profile[]);
      }
      setBusy(false);
    }).catch(() => {
      if (active) { setError("Falha ao consultar as contas."); setBusy(false); }
    });
    return () => { active = false; };
  }, [user?.id, role, loading]);

  if (loading || (user && role === "admin" && busy)) return <View style={styles.center}><ActivityIndicator color="#D6B879" /></View>;
  if (!user || role !== "admin") return <View style={styles.center}><Text style={styles.body}>Verificando permissões...</Text></View>;

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      <Text style={styles.kicker}>NEXUS / ADMINISTRAÇÃO</Text>
      <Text style={styles.heading}>Painel administrativo</Text>
      <Text style={styles.subtitle}>Acesso restrito a contas cujo papel de administrador foi confirmado pelo banco.</Text>
      <View style={styles.stats}><Text style={styles.statNumber}>{profiles.length}</Text><Text style={styles.statLabel}>CONTAS REGISTRADAS</Text></View>
      <Text style={styles.section}>CONTAS DA PLATAFORMA</Text>
      {profiles.map((profile) => {
        return <View key={profile.user_id} style={styles.card}>
          <Text style={styles.email}>{profile.email || "E-mail não disponível"}</Text>
          <Text style={styles.role}>{profile.role === "admin" ? "ADMINISTRADOR" : "USUÁRIO"}</Text>
          <Text style={styles.meta}>Criada em {new Date(profile.created_at).toLocaleDateString("pt-BR")}</Text>
          <Text style={styles.id}>ID: {profile.user_id}</Text>
        </View>;
      })}
      {!!error && <Text style={styles.error}>{error}</Text>}
      {!busy && profiles.length === 0 && !error && <Text style={styles.body}>Nenhuma conta encontrada.</Text>}
      <Text style={styles.notice}>Este painel inicial é somente de leitura. Alterações de privilégios, exclusão e bloqueio de contas exigem operações administrativas no servidor; não são expostas como ações no navegador.</Text>
      <Pressable onPress={() => router.replace("/conta")}><Text style={styles.back}>← VOLTAR À CONTA</Text></Pressable>
    </ScrollView>
  );
}
const styles=StyleSheet.create({
  page:{flex:1,backgroundColor:"#090D14"},content:{padding:22,paddingTop:34,paddingBottom:48},center:{flex:1,backgroundColor:"#090D14",alignItems:"center",justifyContent:"center"},
  kicker:{color:"#C8A96B",fontSize:10,letterSpacing:2,fontWeight:"700"},heading:{color:"#F0F2F5",fontSize:29,fontWeight:"700",marginTop:12},
  subtitle:{color:"#9DA8B7",fontSize:13,lineHeight:20,marginTop:10},stats:{backgroundColor:"#151D29",borderColor:"#293445",borderWidth:1,borderRadius:12,padding:18,marginTop:25},
  statNumber:{color:"#F0F2F5",fontSize:34,fontWeight:"800"},statLabel:{color:"#C8A96B",fontSize:9,letterSpacing:1.5,marginTop:4},
  section:{color:"#C8A96B",fontSize:10,letterSpacing:1.5,fontWeight:"700",marginTop:28,marginBottom:12},card:{backgroundColor:"#111925",borderColor:"#263241",borderWidth:1,borderRadius:10,padding:15,marginBottom:9},
  email:{color:"#E9EDF2",fontSize:13,fontWeight:"700"},role:{color:"#D6B879",fontSize:9,letterSpacing:1.2,marginTop:8},meta:{color:"#8D99AA",fontSize:10,marginTop:8},id:{color:"#657286",fontSize:9,marginTop:5},
  body:{color:"#9DA8B7",fontSize:12,lineHeight:19},error:{color:"#F1A6A6",fontSize:12,marginTop:15},notice:{color:"#8995A6",fontSize:11,lineHeight:18,marginTop:24,backgroundColor:"#121A25",padding:14,borderRadius:9},
  back:{color:"#D6B879",fontSize:11,fontWeight:"700",marginTop:25}
});
