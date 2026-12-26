# NEXUS HISTORIA — aplicativo móvel

Aplicativo Expo / React Native com TypeScript, preparado para Android, iOS e web.

## Estado da primeira versão funcional

- Interface de apresentação responsiva e módulos de pesquisa com navegação Expo Router.
- Base editorial inicial com oito verbetes de orientação sobre Mesopotâmia, Suméria, Babilônia, Egito Antigo, períodos egípcios, escrita cuneiforme e método histórico.
- Cada verbete apresenta resumo, questões de investigação, cautelas e instituições para iniciar a consulta. O conteúdo é introdutório, não um conjunto de dossiês documentais concluídos.
- Research Engine transforma perguntas em planos com recorte, subperguntas, tipos de fontes, método e cautelas.
- Busca bibliográfica e de acervos em paralelo: OpenAlex, Crossref, Internet Archive e Library of Congress. Os resultados são pistas de pesquisa, não provas nem confirmação automática de revisão por pares.
- Ordenação lexical dos resultados pela correspondência com a pergunta e deduplicação por DOI/título; o ranking não mede qualidade nem verdade histórica.
- Busca visual em Wikimedia Commons e The Metropolitan Museum of Art. No The Met, somente imagens com marcação explícita de domínio público/CC0 são exibidas, preservando página do objeto e dados de atribuição.
- Cadastro de fontes com procedência, limitações, normalização de URLs e sinalização de possíveis duplicatas.
- Comparação estruturada de posições com excertos, localizadores, contexto, fontes e alertas de documentação.
- Registro de afirmações com estado editorial humano, referências, raciocínio e contraevidências.
- Cronologia com conversão de anos a.C./d.C., validação de intervalos, relações temporais e vínculos conferidos com fontes cadastradas.
- Fontes, comparações, afirmações e cronologia persistidas localmente via AsyncStorage. O armazenamento migra os dados da versão local anterior.
- Tela de backup que compartilha os registros em JSON pelo menu do Android e permite restaurar uma cópia colada no campo de importação, após validação estrutural e confirmação explícita.
- Remoção de fontes, comparações, afirmações e eventos com confirmação; ao remover uma fonte, os vínculos correspondentes são limpos dos demais registros.
- CI executa verificação TypeScript, testes automatizados dos motores de cronologia, fontes, evidências, pesquisa e comparação, além da exportação estática web.

## Como usar a metodologia

1. Formule uma pergunta com período, região, atores e conceitos delimitados.
2. Use o plano de pesquisa para decompor a pergunta.
3. Localize documentos, objetos, estudos e catálogos; confira cada publicação fora do resultado de busca.
4. Cadastre a fonte com autoria, edição/data, proveniência, endereço e limitações.
5. Registre afirmações e vincule apenas fontes que realmente consultou.
6. Compare interpretações registrando excertos, localizadores e contexto.
7. Use a cronologia para organizar intervalos e explicitar incertezas.
8. Exporte um backup JSON regularmente.

## Princípios e limites

- Fontes primárias, estudos acadêmicos e obras de referência são categorias distintas.
- Uma fonte primária não é automaticamente imparcial ou verdadeira em tudo.
- Metadados do OpenAlex não comprovam revisão por pares, autenticidade ou correção histórica.
- Alertas e validações são estruturais; não autenticam documentos nem determinam a verdade histórica.
- Estados como “sustentada” e “bem sustentada” são classificações editoriais informadas pelo pesquisador, não vereditos automáticos.
- Datas e cronologias são informadas pelo pesquisador; o aplicativo organiza intervalos, mas não verifica datas externamente.
- Os dados ficam no dispositivo. A exportação é manual pelo compartilhamento de texto JSON; a restauração exige colar o conteúdo e confirmar a substituição. Não há sincronização em nuvem ou backup remoto.
- Não há IA generativa integrada, autenticação ou banco de dados remoto nesta versão.

## Executar em ambiente de desenvolvimento

Na pasta `mobile`:

```bash
npm install
npm run typecheck
npm run test:core
npx expo start
```

Para gerar a versão web:

```bash
npx expo export --platform web
```

## Estrutura

- `app/`: telas e navegação Expo Router.
- `src/core/`: modelos, motores e base editorial.
- `tests/`: testes automatizados dos motores centrais.
- `app.json`: configuração Expo.
- `package.json`: dependências e comandos.

## Próximas etapas que exigem recursos ou validação externa

- Teste visual e funcional em aparelho Android físico, inclusive redes móveis. A exportação estática e a publicação GitHub Pages foram executadas com sucesso em 26/12/2026; a validação visual independente em navegador e aparelho ainda está pendente.
- Integração de IA generativa somente após definir provedor, orçamento, privacidade, limites, proteção de chave e avaliação de respostas com citações.
- Exportação como arquivo JSON dedicado e validação em aparelho Android físico.
- Integração segura de IA generativa, autenticação, sincronização em nuvem e ingestão de documentos, ainda não disponíveis nesta versão.

A NEXUS HISTORIA é uma ferramenta de apoio à investigação. Não é um historiador autônomo e não substitui a leitura crítica de fontes nem a revisão humana.
