# NEXUS HISTÓRIA — configuração segura de backend

## Estado e ordem de ativação

Este diretório contém a implementação preparada. Não execute a migração enquanto o projeto Supabase estiver indisponível ou antes de comparar o esquema atual. A conexão SQL precisa responder e as tabelas existentes precisam ser inspecionadas primeiro.

1. Confirmar o projeto Supabase e listar tabelas/migrações.
2. Comparar o estado atual com \`supabase/migrations/20261226000000_nexus_auth_roles_ai_limits.sql\`.
3. Aplicar a migração em ambiente de desenvolvimento ou após backup e revisão.
4. Verificar RLS, grants, trigger e as funções RPC com testes de usuário anônimo, usuário comum e service role.
5. Implantar as Edge Functions.
6. Configurar os segredos abaixo no Supabase Dashboard, em Edge Functions → Secrets.

## Segredos necessários

- \`NEXUS_FIRST_ADMIN_EMAIL\`: e-mail exato da conta que será autorizada a solicitar o primeiro provisionamento.
- \`NEXUS_BOOTSTRAP_SECRET\`: segredo aleatório com pelo menos 32 caracteres. Não reutilize senha pessoal.
- \`OPENAI_API_KEY\`: chave privada do projeto OpenAI, nunca no app ou no GitHub.
- \`OPENAI_MODEL\`: identificador do modelo habilitado na conta OpenAI.

O Supabase injeta as chaves internas do projeto no runtime das Edge Functions. O código aceita as variáveis atuais \`SUPABASE_SECRET_KEYS\` e \`SUPABASE_PUBLISHABLE_KEYS\`, com fallback para as variáveis legadas.

Não coloque nenhum desses valores em arquivos versionados, issues, mensagens ou variáveis públicas do Expo.

## Implantação

- \`bootstrap-first-admin\`: implantar com verificação JWT habilitada. Exige usuário autenticado, e-mail autorizado e cabeçalho secreto. A operação no banco é atômica e só funciona enquanto não houver administrador.
- \`research-assistant\`: implantar com verificação JWT desabilitada para preservar a pesquisa de convidado. A função exige trechos de fontes, limita o tamanho da entrada e aplica limite por IP com hash HMAC. Se o banco ou o controle de uso falhar, a análise é bloqueada.

## Contrato da pesquisa por IA

POST JSON:
\`\`\`json
{
  "question": "Qual é a evidência documental para ...?",
  "sources": [
    {
      "id": "source-1",
      "title": "Título do documento",
      "url": "https://instituicao.example/registro",
      "author": "Autor ou instituição",
      "year": 1890,
      "source_type": "fonte primária",
      "excerpt": "Trecho efetivamente consultado..."
    }
  ]
}
\`\`\`

A função não faz raspagem nem leitura integral de PDFs por conta própria. O cliente ou um serviço de recuperação precisa enviar trechos reais, com proveniência. Sem isso, a síntese não deve ser apresentada como pesquisa documental completa.

## Verificações obrigatórias antes de produção

- O cadastro cria perfil e papel \`user\`, nunca \`admin\`.
- Usuário comum só lê o próprio perfil e papel.
- Administrador lê as contas, mas não altera papéis pelo navegador.
- Anon não lê tabelas de perfis, papéis ou limites.
- A função de bootstrap rejeita qualquer segunda execução e qualquer e-mail diferente do autorizado.
- A função de IA não aceita citações com IDs ausentes do conjunto enviado.
- O cliente móvel contém somente URL e publishable key; nunca secret/service-role.
- Testar limites de uso, falhas de provedor, respostas incompletas e conteúdo adversarial nos trechos.

## Observação sobre custos

A função de IA consome a cota e a cobrança da conta OpenAI configurada. Defina limites de uso e orçamento no provedor antes de abrir o endpoint ao público.
