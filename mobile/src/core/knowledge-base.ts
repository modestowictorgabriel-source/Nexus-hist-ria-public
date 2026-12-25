/**
 * NEXUS HISTORIA — initial orientation knowledge base.
 * Entries are curated study starting points, not adjudicated historical claims.
 * Date ranges are approximate and region-dependent; consult the linked institutions.
 */
export type KnowledgeCategory = "civilization" | "period" | "topic" | "method";
export interface KnowledgeEntry {
  id: string;
  title: string;
  category: KnowledgeCategory;
  region: string;
  dateLabel: string;
  summary: string;
  questions: string[];
  cautions: string[];
  sourceLeads: { institution: string; title: string; url: string }[];
}

const MET = "https://www.metmuseum.org/essays";
const BM = "https://www.britishmuseum.org/collection";
const PENN = "https://www.penn.museum/collections";

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: "mesopotamia",
    title: "Mesopotâmia",
    category: "civilization",
    region: "Oriente Próximo · entre Tigre e Eufrates",
    dateLabel: "Antiguidade; cronologias variam conforme cidade e período",
    summary: "Região histórica marcada por cidades, reinos e impérios diversos. Sumérios, acádios, babilônios e assírios não formaram uma única sociedade contínua e homogênea.",
    questions: ["Como a urbanização se desenvolveu em diferentes cidades?", "O que os textos cuneiformes permitem conhecer — e o que deixam de fora?", "Como variaram poder, religião e economia entre os reinos?"],
    cautions: ["Não tratar 'Mesopotâmia' como um Estado ou povo único.", "Distinguir a data do objeto, a data da inscrição e a data da cópia preservada."],
    sourceLeads: [
      { institution: "The Metropolitan Museum of Art", title: "Essays — Ancient Near Eastern Art", url: MET },
      { institution: "The British Museum", title: "Collection — objects and records", url: BM },
      { institution: "Penn Museum", title: "Collections", url: PENN }
    ]
  },
  {
    id: "sumer",
    title: "Suméria e primeiras cidades",
    category: "topic",
    region: "Sul da Mesopotâmia",
    dateLabel: "Final do 4º e 3º milênios a.C. (aproximação ampla)",
    summary: "Estudos sobre cidades como Uruk e Ur investigam urbanização, administração, escrita e redes de troca. A documentação é desigual e depende muito de escavações e textos sobreviventes.",
    questions: ["Quais evidências sustentam a cronologia da escrita?", "Como eram organizados templos, palácios e trabalho?", "O que os registros administrativos não revelam sobre a vida cotidiana?"],
    cautions: ["Evitar narrativas lineares de 'invenção' sem discutir evidências e definições.", "Contexto arqueológico e história de aquisição são essenciais para objetos."],
    sourceLeads: [
      { institution: "The Metropolitan Museum of Art", title: "Essays — Ancient Near Eastern Art", url: MET },
      { institution: "Penn Museum", title: "Collections", url: PENN }
    ]
  },
  {
    id: "babylon",
    title: "Babilônia",
    category: "civilization",
    region: "Centro-sul da Mesopotâmia",
    dateLabel: "Vários períodos; destaque para o 2º e 1º milênios a.C.",
    summary: "Babilônia foi centro político e cultural em diferentes fases. O nome pode referir-se à cidade, ao reino ou a tradições posteriores; a pesquisa deve explicitar qual sentido está usando.",
    questions: ["Como diferenciar o período paleobabilônico do neobabilônico?", "Como leis e textos reais funcionavam em seus contextos?", "Que fontes sustentam reconstruções da cidade?"],
    cautions: ["Não projetar automaticamente práticas de um período sobre outro.", "Textos normativos não provam, por si só, como todos viviam na prática."],
    sourceLeads: [
      { institution: "The British Museum", title: "Collection — Babylonian objects", url: BM },
      { institution: "The Metropolitan Museum of Art", title: "Essays", url: MET }
    ]
  },
  {
    id: "egypt",
    title: "Egito Antigo",
    category: "civilization",
    region: "Vale e delta do Nilo, com conexões regionais",
    dateLabel: "Da pré-história ao período romano; periodização convencional",
    summary: "A história egípcia abrange sociedades e regimes diversos ao longo de milênios. A periodização em Reino Antigo, Médio e Novo é uma ferramenta historiográfica, não uma descrição de continuidade sem rupturas.",
    questions: ["Como se constroem cronologias a partir de fontes distintas?", "Como variaram Estado, religião e relações sociais?", "Como arqueologia e textos se complementam?"],
    cautions: ["Evitar tratar todos os períodos como culturalmente idênticos.", "Considerar preservação desigual, reutilização de monumentos e contexto de escavação."],
    sourceLeads: [
      { institution: "The Metropolitan Museum of Art", title: "Essays — Egyptian Art", url: MET },
      { institution: "The British Museum", title: "Collection — Ancient Egypt", url: BM }
    ]
  },
  {
    id: "old-kingdom",
    title: "Reino Antigo do Egito",
    category: "period",
    region: "Egito",
    dateLabel: "Cronologia convencional aproximada: c. 2686–2181 a.C.",
    summary: "Período associado à consolidação da monarquia e a grandes complexos funerários. As datas e a própria divisão dos períodos podem variar entre cronologias acadêmicas.",
    questions: ["Quais evidências informam a organização do trabalho?", "Como interpretar inscrições e complexos funerários?", "Que limites existem nas estimativas de população e logística?"],
    cautions: ["A datação é aproximada e pode variar por convenção.", "Não inferir automaticamente coerção ou voluntariedade a partir de um único tipo de evidência."],
    sourceLeads: [
      { institution: "The Metropolitan Museum of Art", title: "Essays — Egyptian Art", url: MET },
      { institution: "The British Museum", title: "Collection", url: BM }
    ]
  },
  {
    id: "new-kingdom",
    title: "Reino Novo do Egito",
    category: "period",
    region: "Egito e redes diplomáticas do Mediterrâneo oriental",
    dateLabel: "Cronologia convencional aproximada: c. 1550–1069 a.C.",
    summary: "Fase de expansão e intensa atividade diplomática, monumental e militar. A interpretação depende de fontes egípcias e de registros de outras sociedades, que têm agendas próprias.",
    questions: ["Como comparar inscrições reais com correspondência diplomática?", "Como avaliar representações de campanhas militares?", "O que os arquivos internacionais revelam sobre alianças?"],
    cautions: ["Inscrições régias são fontes situadas e frequentemente comemorativas.", "Comparar versões e gêneros documentais antes de concluir."],
    sourceLeads: [
      { institution: "The Metropolitan Museum of Art", title: "Essays — Egyptian Art", url: MET },
      { institution: "The British Museum", title: "Collection", url: BM }
    ]
  },
  {
    id: "cuneiform",
    title: "Escrita cuneiforme",
    category: "topic",
    region: "Mesopotâmia e regiões vizinhas",
    dateLabel: "Uso por milênios, em línguas e contextos diversos",
    summary: "Sistema de escrita registrado sobretudo em suportes de argila. Foi empregado para línguas diferentes e em gêneros variados, de contas administrativas a literatura e diplomacia.",
    questions: ["Qual é a língua do texto e qual é o sistema de escrita?", "A tabuinha é original, cópia escolar ou cópia posterior?", "Como tradução, transliteração e edição foram produzidas?"],
    cautions: ["Cuneiforme não é uma língua.", "Traduções podem divergir; citar edição, tradutor e número de catálogo quando possível."],
    sourceLeads: [
      { institution: "The British Museum", title: "Collection — cuneiform objects", url: BM },
      { institution: "Penn Museum", title: "Collections", url: PENN }
    ]
  },
  {
    id: "historical-method",
    title: "Como avaliar uma fonte histórica",
    category: "method",
    region: "Método aplicável a diferentes períodos e regiões",
    dateLabel: "Aplicação transversal",
    summary: "Uma fonte não fala sozinha. É necessário identificar autoria, data, suporte, proveniência, público, finalidade, transmissão, edição e limites antes de usá-la para sustentar uma afirmação.",
    questions: ["Quem produziu o registro, quando e para quem?", "O objeto foi encontrado em contexto arqueológico documentado?", "Há fontes independentes ou todas repetem a mesma origem?"],
    cautions: ["Autenticidade material, interpretação e representatividade são problemas distintos.", "Um catálogo institucional é ponto de partida, não substitui a leitura crítica do registro e da bibliografia."],
    sourceLeads: [
      { institution: "The Metropolitan Museum of Art", title: "Heilbrunn Timeline of Art History", url: MET },
      { institution: "The British Museum", title: "Collection research", url: BM }
    ]
  }
];

export function searchKnowledgeBase(query: string): KnowledgeEntry[] {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return KNOWLEDGE_BASE;
  return KNOWLEDGE_BASE.filter((entry) => [
    entry.title, entry.region, entry.dateLabel, entry.summary,
    ...entry.questions, ...entry.cautions
  ].join(" ").toLocaleLowerCase().includes(normalized));
}
