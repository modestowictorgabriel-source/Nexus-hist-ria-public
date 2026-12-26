# NEXUS HISTÓRIA — requisitos do motor de pesquisa

## Objetivo

O motor deve investigar a história e o conhecimento humano com rapidez, precisão, transparência e rastreabilidade. Não deve apenas listar páginas: deve organizar evidências, explicar o que se sabe, como se sabe, o que permanece debatido e quais descobertas a humanidade já realizou.

## Requisitos inegociáveis

### 1. Desempenho
- Consultar provedores independentes em paralelo.
- Aplicar timeout por provedor e tolerar falhas parciais.
- Mostrar resultados progressivamente quando a interface permitir.
- Deduplicar por identificadores persistentes (DOI, identificador de catálogo) e, como fallback, por título normalizado.
- Cache com validade explícita para metadados públicos; nunca confundir cache com verificação.
- Paginação, limites por provedor, cancelamento e telemetria sem dados pessoais desnecessários.
- Medir p50/p95 de latência, taxa de falha e cobertura por provedor antes de declarar o mecanismo rápido.

### 2. Precisão histórica e evidências
- Distinguir fonte primária, fonte secundária, catálogo, objeto material, interpretação e hipótese.
- Guardar a referência exata que sustenta cada afirmação: instituição, autor, título, data, identificador, URL, página/trecho quando disponível e data de consulta.
- Não atribuir revisão por pares, autenticidade ou consenso a partir de metadados de catálogo.
- Procurar contraevidências e registrar desacordos acadêmicos.
- Classificar a força da evidência com justificativa e limitações, sem fabricar percentuais de confiança.
- Distinguir data do evento, data do objeto, data de publicação e data da digitalização.
- Responder "não sabemos" quando a documentação for insuficiente.

### 3. Imagens e comprovação visual
- Descobrir imagens de museus, arquivos, universidades e repositórios abertos.
- Exibir miniatura, título, criador, data, instituição/repositório, licença, crédito e link para a página original quando disponíveis.
- Preferir a página do objeto institucional e o arquivo original, não cópias sem proveniência.
- Não usar imagem ilustrativa como prova direta.
- Relacionar imagem a uma afirmação apenas depois de verificar que o objeto representado é pertinente.
- Respeitar direitos autorais, licenças, atribuição e restrições de reutilização.
- Preservar a distinção entre fotografia atual de um artefato e documento produzido na época do acontecimento.

### 4. Conhecimento e realizações humanas
Para cada tema, o mecanismo deve ser capaz de mostrar:
- O que a humanidade já descobriu ou demonstrou.
- Quais métodos, instrumentos e evidências permitiram a descoberta.
- Quando e onde o conhecimento foi desenvolvido.
- Quais pessoas, comunidades e instituições contribuíram, sem apagar contribuições coletivas.
- Como a explicação mudou com novas evidências.
- O que ainda está em aberto, em disputa ou não pode ser conhecido com os dados disponíveis.

### 5. Estrutura de resposta
1. Resumo direto.
2. O que é bem estabelecido.
3. Evidências documentais e materiais.
4. Imagens verificáveis e seus créditos.
5. Interpretações e controvérsias.
6. O que ainda não sabemos.
7. Fontes citadas, com ligação para o registro original.

## Provedores atuais
- OpenAlex: descoberta de literatura acadêmica.
- Crossref: metadados de publicações e DOI.
- Internet Archive: descoberta de livros e materiais digitalizados.
- Wikimedia Commons: descoberta visual com metadados de atribuição/licença
- The Metropolitan Museum of Art: catálogo institucional e imagens Open Access/CC0, filtradas por marcação explícita de domínio público.

Estes provedores são mecanismos de descoberta. Nenhum deles, isoladamente, certifica a verdade histórica de uma afirmação.

## Próximas integrações prioritárias
1. Catálogos de objetos de museus e coleções institucionais (com identificador e proveniência), priorizando APIs oficiais e metadados de licença.
2. Bibliotecas e arquivos nacionais com APIs e imagens digitais.
3. Europeana e Library of Congress, respeitando condições de API e licenças.
4. Repositórios de dados científicos e arqueológicos, quando disponíveis.
5. Recuperação de texto integral/OCR apenas quando o acesso e os direitos permitirem.

## Estado de implementação nesta versão
- Busca bibliográfica e catalográfica: OpenAlex, Crossref, Internet Archive e Library of Congress.
- Busca visual: Wikimedia Commons e The Metropolitan Museum of Art; imagens do The Met só entram quando o registro marca o objeto como domínio público, com link do objeto e crédito.
- Ainda não implementado: leitura automática de documentos, validação semântica de imagens contra afirmações, síntese generativa citada, busca institucional abrangente, cache persistente e painel de métricas.
