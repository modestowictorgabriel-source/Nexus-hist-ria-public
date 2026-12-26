import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, Pressable, View } from "react-native";
import { router } from "expo-router";
import { useNexusAuth } from "../src/core/auth-context";

export default function AccountScreen() {
  const { session, user, role, loading, signIn, signUp, signOut, refreshRole } = useNexusAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [bootstrapSecret, setBootstrapSecret] = useState("");
  const [bootstrapBusy, setBootstrapBusy] = useState(false);

  useEffect(() => {
    if (user) void refreshRole();
  }, [user?.id, refreshRole]);

  async function submit() {
    setBusy(true); setError(""); setMessage("");
    try {
      if (!email.trim() || !password) throw new Error("Informe e-mail e senha.");
      if (mode === "signup" && password.length < 8) throw new Error("Use uma senha com pelo menos 8 caracteres.");
      if (mode === "login") {
        await signIn(email, password);
        setMessage("Acesso realizado.");
      } else {
        const confirmation = await signUp(email, password);
        setMessage(confirmation
          ? "Cadastro recebido. Confirme seu e-mail para entrar. A função de administrador ainda depende da configuração segura do banco de dados."
          : "Conta criada. A função da conta será carregada pelo sistema.");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Não foi possível concluir a operação.");
    } finally { setBusy(false); }
  }

  async function activateFirstAdmin() {
    if (!session?.access_token || !bootstrapSecret.trim()) {
      setError("Entre na conta e informe o código de provisionamento.");
      return;
    }
    setBootstrapBusy(true); setError(""); setMessage("");
    try {
      const response = await fetch("https://gwnhqbwlprnzkakmymjf.supabase.co/functions/v1/bootstrap-first-admin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": "Bearer " + session.access_token,
          "x-nexus-bootstrap-secret": bootstrapSecret.trim(),
        },
        body: JSON.stringify({}),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(typeof payload.error === "string" ? payload.error : "Não foi possível ativar o primeiro administrador.");
      setBootstrapSecret("");
      setMessage("Primeiro administrador provisionado. Atualizando permissões...");
      await refreshRole();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Falha no provisionamento.");
    } finally { setBootstrapBusy(false); }
  }

  async function logout() {
    setBusy(true); setError("");
    try { await signOut(); setMessage("Sessão encerrada."); }
    catch (reason) { setError(reason instanceof Error ? reason.message : "Falha ao sair."); }
    finally { setBusy(false); }
  }

  return (
    <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.kicker}>NEXUS / CONTA</Text>
      <Text style={styles.heading}>Acesso à plataforma</Text>
      <Text style={styles.subtitle}>Sua conta mantém suas pesquisas vinculadas ao seu acesso. As permissões são verificadas no banco, nunca pelo formulário.</Text>
      {loading ? <ActivityIndicator color="#D6B879" /> : user ? (
        <View style={styles.card}>
          <Text style={styles.label}>SESSÃO ATIVA</Text>
          <Text style={styles.email}>{user.email}</Text>
          <Text style={styles.role}>PERFIL: {role === "admin" ? "ADMINISTRADOR" : "USUÁRIO"}</Text>
          {role !== "admin" && (
            <View style={styles.bootstrapBox}>
              <Text style={styles.hint}>PROVISIONAMENTO INICIAL — disponível somente para o e-mail autorizado no servidor e antes da criação do primeiro administrador.</Text>
              <TextInput
                value={bootstrapSecret}
                onChangeText={setBootstrapSecret}
                secureTextEntry
                autoCapitalize="none"
                placeholder="Código de provisionamento"
                placeholderTextColor="#788497"
                style={styles.input}
              />
              <Pressable style={styles.secondary} onPress={activateFirstAdmin} disabled={bootstrapBusy}>
                <Text style={styles.secondaryText}>{bootstrapBusy ? "VERIFICANDO..." : "ATIVAR PRIMEIRO ADMINISTRADOR"}</Text>
              </Pressable>
            </View>
          )}
          {role === "admin" && <Pressable style={styles.button} onPress={() => router.push("/admin")}><Text style={styles.buttonText}>ABRIR PAINEL ADMINISTRATIVO ↗</Text></Pressable>}
          <Pressable style={styles.secondary} onPress={logout} disabled={busy}><Text style={styles.secondaryText}>{busy ? "AGUARDE..." : "ENCERRAR SESSÃO"}</Text></Pressable>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.switcher}>
            <Pressable onPress={() => {setMode("login");setMessage("");setError("");}}><Text style={[styles.switchText, mode === "login" && styles.active]}>ENTRAR</Text></Pressable>
            <Pressable onPress={() => {setMode("signup");setMessage("");setError("");}}><Text style={[styles.switchText, mode === "signup" && styles.active]}>CRIAR CONTA</Text></Pressable>
          </View>
          <Text style={styles.label}>E-MAIL</Text>
          <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="seu@email.com" placeholderTextColor="#788497" style={styles.input} />
          <Text style={styles.label}>SENHA</Text>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === "login" ? "current-password" : "new-password"} placeholder="Mínimo de 8 caracteres" placeholderTextColor="#788497" style={styles.input} />
          <Pressable style={styles.button} onPress={submit} disabled={busy}>
            {busy ? <ActivityIndicator color="#101722" /> : <Text style={styles.buttonText}>{mode === "login" ? "ENTRAR NA CONTA" : "CRIAR CONTA"}</Text>}
          </Pressable>
          {mode === "signup" && <Text style={styles.hint}>O cadastro não concede privilégios administrativos. A atribuição segura do primeiro administrador ainda será configurada no servidor.</Text>}
        </View>
      )}
      {!user && <Pressable style={styles.guestButton} onPress={() => router.replace("/")}><Text style={styles.guestButtonText}>CONTINUAR COMO CONVIDADO</Text></Pressable>}
      {!!message && <Text style={styles.message}>{message}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Pressable onPress={() => router.back()}><Text style={styles.back}>← VOLTAR</Text></Pressable>
      <Text style={styles.footer}>NEXUS HISTORIA · AUTENTICAÇÃO</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page:{flex:1,backgroundColor:"#090D14"},content:{padding:22,paddingTop:34,paddingBottom:50},
  kicker:{color:"#C8A96B",fontSize:10,letterSpacing:2,fontWeight:"700"},heading:{color:"#F0F2F5",fontSize:29,fontWeight:"700",marginTop:12},
  subtitle:{color:"#9DA8B7",fontSize:13,lineHeight:20,marginTop:10},card:{backgroundColor:"#111925",borderColor:"#293445",borderWidth:1,borderRadius:13,padding:18,marginTop:25},
  switcher:{flexDirection:"row",gap:24,marginBottom:25},switchText:{color:"#758194",fontSize:11,fontWeight:"700",letterSpacing:1},active:{color:"#D6B879"},
  label:{color:"#C8A96B",fontSize:9,letterSpacing:1.5,fontWeight:"700",marginBottom:8,marginTop:14},
  input:{backgroundColor:"#0B111A",borderColor:"#293445",borderWidth:1,borderRadius:9,color:"#F4F6F8",paddingHorizontal:13,paddingVertical:13,fontSize:13},
  button:{backgroundColor:"#C8A96B",borderRadius:9,padding:15,alignItems:"center",marginTop:22},buttonText:{color:"#101722",fontSize:11,fontWeight:"800",letterSpacing:1},
  hint:{color:"#8995A6",fontSize:11,lineHeight:17,marginTop:13},bootstrapBox:{marginTop:18,paddingTop:14,borderTopWidth:1,borderTopColor:"#293445"},
  guestButton:{borderColor:"#C8A96B",borderWidth:1,borderRadius:9,padding:15,alignItems:"center",marginTop:15,backgroundColor:"#151D29"},guestButtonText:{color:"#E5D1A5",fontSize:11,fontWeight:"800",letterSpacing:1},message:{color:"#B9D6BE",fontSize:12,marginTop:16,lineHeight:19},error:{color:"#F1A6A6",fontSize:12,marginTop:16,lineHeight:19},
  email:{color:"#F1F4F8",fontSize:16,fontWeight:"700",marginTop:10},role:{color:"#D6B879",fontSize:10,letterSpacing:1.2,marginTop:12},
  secondary:{borderColor:"#425064",borderWidth:1,borderRadius:9,padding:14,alignItems:"center",marginTop:13},secondaryText:{color:"#CBD4DF",fontSize:10,fontWeight:"700"},
  back:{color:"#D6B879",fontSize:11,fontWeight:"700",marginTop:24},footer:{color:"#5D6878",fontSize:9,letterSpacing:1,marginTop:30,textAlign:"center"}
});
