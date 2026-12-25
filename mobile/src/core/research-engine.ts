import type { ClaimRecord, ResearchDossier, SourceRecord } from "./research";
import { reviewClaimEvidence, type EvidenceWarning } from "./evidence";
import { reviewSourceRecord } from "./source-engine";

export interface ResearchPlan {
  question: string;
  normalizedQuestion: string;
  scope: string;
  subquestions: string[];
  sourceTargets: string[];
  method: string[];
  knowledgeDevelopment: string[];
  cautions: string[];
  createdAt: string;
}

export interface ClaimAssessment {
  claim: ClaimRecord;
  sources: SourceRecord[];
  warnings: EvidenceWarning[];
}

export interface DossierAssessment {
  title: string;
  question: string;
  sourceCount: number;
  claimCount: number;
  assessments: ClaimAssessment[];
  sourceGaps: Array<{ sourceId: string; title: string; missing: string[] }>;
  limitations: string[];
  summary: string;
}

/**
 * Creates a research workflow from a question. It does not retrieve sources,
 * generate historical facts, or answer the question from model memory.
 */
export function createResearchPlan(question: string): ResearchPlan {
  const cleanQuestion = question.trim().replace(/\s+/g, " ");
  if (cleanQuestion.length < 12) {
    throw new Error("Escreva uma pergunta histórica mais específica (pelo menos 12 caracteres).");
  }

  const normalized = cleanQuestion.toLocaleLowerCase();
  const isDating = /quando|data|século|ano|cronolog|period/.test(normalized);
  const isCause = /por que|porque|causa|provocou|levou a|origem/.test(normalized);
  const isComparison = /compar|diferença|semelhança|entre .* e /.test(normalized);
  const isPerson = /quem foi|quem eram|rei|rainha|faraó|imperador/.test(normalized);

  const subquestions = [
    "Qual é exatamente o acontecimento, prática ou conceito investigado?",
    "Quais são os testemunhos mais próximos do período e como foram preservados?",
    "Quem produziu cada registro, para qual público e em qual contexto?",
    "Quais interpretações acadêmicas existem e onde elas divergem?",
    "Que evidências contrárias, lacunas ou explicações alternativas precisam ser consideradas?",
  ];
  if (isDating) subquestions.unshift("Quais métodos sustentam a datação e qual é a margem de incerteza?");
  if (isCause) subquestions.unshift("A relação causal é demonstrável ou apenas uma sequência temporal?");
  if (isComparison) subquestions.unshift("Os termos comparados pertencem ao mesmo contexto histórico e escala de análise?");
  if (isPerson) subquestions.unshift("Quais registros contemporâneos identificam a pessoa e quais são posteriores?");

  return {
    question: cleanQuestion,
    normalizedQuestion: normalized,
    scope: "A delimitar com período, região, atores e intervalo cronológico antes de concluir.",
    subquestions,
    sourceTargets: [
      "Fontes primárias: inscrições, documentos, objetos, imagens, registros administrativos ou testemunhos contemporâneos, quando existentes.",
      "Estudos acadêmicos: artigos revisados por pares, livros universitários e publicações de especialistas.",
      "Catálogos institucionais: museus, arquivos, bibliotecas e projetos epigráficos ou arqueológicos.",
      "Obras de referência: úteis para orientação, mas não substituem a análise das fontes.",
    ],
    knowledgeDevelopment: [
      "O que já foi descoberto ou demonstrado sobre este tema, e quais evidências sustentam cada resultado?",
      "Quais métodos, instrumentos, tecnologias, escavações ou documentos permitiram essas descobertas?",
      "Quais pessoas, povos, comunidades e instituições contribuíram para o desenvolvimento desse conhecimento?",
      "Como as explicações mudaram diante de novas evidências?",
      "Quais perguntas continuam sem resposta ou permanecem em debate?",
    ],
    method: [
      "Definir termos, recorte geográfico e intervalo cronológico.",
      "Localizar fontes e registrar edição, autoria, data, idioma e procedência.",
      "Separar o que a fonte afirma da interpretação moderna sobre ela.",
      "Comparar testemunhos independentes e verificar se dependem de uma mesma tradição.",
      "Registrar contraevidências, limites de preservação e divergências acadêmicas.",
      "Só então formular uma conclusão proporcional à qualidade da evidência.",
    ],
    cautions: [
      "Uma fonte primária não é automaticamente imparcial nem verdadeira em tudo.",
      "Várias páginas que repetem a mesma referência não constituem confirmação independente.",
      "Ausência de registro não prova, por si só, que algo não aconteceu.",
      "Sem fontes consultadas, este plano é apenas uma rota de investigação, não uma resposta histórica.",
    ],
    createdAt: new Date().toISOString(),
  };
}

/**
 * Audits only the claims and sources already recorded in a dossier.
 * It never upgrades a claim's status or assigns a truth score.
 */
export function assessResearchDossier(dossier: ResearchDossier): DossierAssessment {
  const assessments = dossier.claims.map((claim) => ({
    claim,
    sources: dossier.sources.filter((source) => claim.sourceIds.includes(source.id)),
    warnings: reviewClaimEvidence(claim, dossier),
  }));
  const sourceGaps = dossier.sources.map((source) => {
    const review = reviewSourceRecord(source);
    return { sourceId: source.id, title: source.title, missing: review.missingFields };
  }).filter((item) => item.missing.length > 0);

  const limitations: string[] = [];
  if (dossier.sources.length === 0) limitations.push("Nenhuma fonte foi cadastrada.");
  if (dossier.claims.length === 0) limitations.push("Nenhuma afirmação foi registrada para avaliação.");
  if (assessments.some((item) => item.warnings.some((warning) => warning.code === "NO_COUNTER_EVIDENCE_REVIEW"))) {
    limitations.push("Há afirmações sem revisão documentada de contraevidências.");
  }
  if (sourceGaps.length > 0) limitations.push("Existem registros de fontes com metadados incompletos.");

  return {
    title: dossier.title,
    question: dossier.question,
    sourceCount: dossier.sources.length,
    claimCount: dossier.claims.length,
    assessments,
    sourceGaps,
    limitations,
    summary: dossier.claims.length === 0
      ? "Ainda não há afirmações registradas. O dossiê não permite uma avaliação de evidências."
      : `${dossier.claims.length} afirmação(ões) foram examinadas estruturalmente com ${dossier.sources.length} fonte(s) cadastrada(s). Os avisos indicam lacunas de pesquisa, não um veredito sobre a verdade histórica.`,
  };
}
