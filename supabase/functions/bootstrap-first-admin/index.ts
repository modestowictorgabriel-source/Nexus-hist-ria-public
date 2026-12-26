import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-nexus-bootstrap-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function respond(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const left = encoder.encode(a);
  const right = encoder.encode(b);
  let mismatch = left.length ^ right.length;
  const size = Math.max(left.length, right.length);
  for (let i = 0; i < size; i++) mismatch |= (left[i] ?? 0) ^ (right[i] ?? 0);
  return mismatch === 0;
}

function getKey(rawName: string, legacyName: string): string | null {
  const raw = Deno.env.get(rawName);
  if (raw) {
    try {
      const keys = JSON.parse(raw);
      if (typeof keys.default === "string") return keys.default;
    } catch {
      // New key variables are JSON maps; fall back to legacy variable below.
    }
  }
  return Deno.env.get(legacyName) ?? null;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return respond(405, { error: "Método não permitido." });

  const expectedSecret = Deno.env.get("NEXUS_BOOTSTRAP_SECRET");
  const allowedEmail = (Deno.env.get("NEXUS_FIRST_ADMIN_EMAIL") ?? "").trim().toLowerCase();
  const suppliedSecret = req.headers.get("x-nexus-bootstrap-secret") ?? "";
  if (!expectedSecret || expectedSecret.length < 32 || !allowedEmail) {
    return respond(503, { error: "Configuração segura do primeiro administrador incompleta." });
  }
  if (!constantTimeEqual(suppliedSecret, expectedSecret)) {
    return respond(401, { error: "Credencial de provisionamento inválida." });
  }

  const authorization = req.headers.get("Authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return respond(401, { error: "Entre na sua conta antes de solicitar o provisionamento." });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKey = getKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
  const secretKey = getKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !publishableKey || !secretKey) {
    return respond(503, { error: "Credenciais internas do Supabase indisponíveis." });
  }

  const authClient = createClient(supabaseUrl, publishableKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) return respond(401, { error: "Sessão inválida ou expirada." });

  const actualEmail = (authData.user.email ?? "").trim().toLowerCase();
  if (!actualEmail || actualEmail !== allowedEmail) {
    return respond(403, { error: "Esta conta não está autorizada para o provisionamento inicial." });
  }

  const adminClient = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await adminClient.rpc("nexus_bootstrap_first_admin", {
    p_user_id: authData.user.id,
  });

  if (error) {
    console.error("NEXUS bootstrap database error:", error.message);
    return respond(503, { error: "Não foi possível concluir o provisionamento no banco." });
  }
  if (data !== true) {
    return respond(409, { error: "O primeiro administrador já foi provisionado. Esta operação é de uso único." });
  }

  return respond(200, { ok: true, message: "Primeiro administrador provisionado. Entre novamente para atualizar suas permissões." });
});
