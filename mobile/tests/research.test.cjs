const test = require("node:test");
const assert = require("node:assert/strict");
const research = require("../.test-build/research.js");
const evidence = require("../.test-build/evidence.js");
const engine = require("../.test-build/research-engine.js");
const comparison = require("../.test-build/source-comparison.js");
const scholarly = require("../.test-build/scholarly-search.js");
const media = require("../.test-build/historical-media.js");

const source = {
  id: "s1",
  title: "Inscrição de exemplo",
  authorOrInstitution: "Museu",
  kind: "primary",
  publicationDate: "2020",
  originalDate: "c. 500 a.C.",
  url: "https://example.org/item",
  language: "Akkadian",
  provenanceNotes: "Catálogo institucional, item 123.",
  limitations: ["Tradução moderna."],
};
const claim = {
  id: "c1",
  statement: "Afirmação de teste",
  status: "supported",
  sourceIds: ["s1"],
  reasoning: "A fonte é pertinente, mas requer contextualização.",
  counterEvidence: [],
};

test("dossiê detecta referência a fonte inexistente", () => {
  const issues = research.validateDossier({
    id: "d1", title: "Teste", question: "Pergunta?", scope: "Escopo",
    sources: [source], claims: [{ ...claim, sourceIds: ["missing"] }],
    updatedAt: "2026-01-01",
  });
  assert.ok(issues.some((item) => item.code === "SOURCE_REFERENCE_MISSING"));
});

test("dossiê rejeita confiança fora do intervalo", () => {
  const issues = research.validateDossier({
    id: "d1", title: "Teste", question: "Pergunta?", scope: "Escopo",
    sources: [source], claims: [{ ...claim, confidence: 1.2 }],
    updatedAt: "2026-01-01",
  });
  assert.ok(issues.some((item) => item.code === "CONFIDENCE_OUT_OF_RANGE"));
});

test("revisão de evidência alerta sobre ausência de contraevidência", () => {
  const warnings = evidence.reviewClaimEvidence(claim, {
    id: "d1", title: "Teste", question: "Pergunta?", scope: "Escopo",
    sources: [source], claims: [claim], updatedAt: "2026-01-01",
  });
  assert.ok(warnings.some((item) => item.code === "NO_COUNTER_EVIDENCE_REVIEW"));
});

test("plano de pesquisa exige pergunta minimamente específica", () => {
  assert.throws(() => engine.createResearchPlan("Roma?"), /mais específica/);
});

test("plano de pesquisa identifica questões de datação", () => {
  const plan = engine.createResearchPlan("Quando ocorreu a fundação de Roma?");
  assert.ok(plan.subquestions.some((item) => item.toLowerCase().includes("datação")));
  assert.ok(plan.cautions.length >= 3);
});

test("comparação sinaliza posições sem fonte e sem localização", () => {
  const result = comparison.reviewSourceComparison({
    id: "cmp1", subject: "Tema", category: "uncertain",
    positionA: { summary: "Posição A", sourceIds: [] },
    positionB: { summary: "Posição B", sourceIds: [] },
    reviewerNotes: "", createdAt: "2026-01-01",
  }, []);
  assert.ok(result.warnings.some((item) => item.includes("fontes vinculadas")));
  assert.ok(result.warnings.some((item) => item.includes("página")));
});

test("busca acadêmica rejeita consulta curta sem acessar a rede", async () => {
  await assert.rejects(() => scholarly.searchScholarlyWorks("Ur"), /pelo menos 3 caracteres/);
});

test("busca acadêmica rejeita resposta fora do formato esperado", async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({ ok: true, json: async () => ({ results: {} }) });
  try {
    await assert.rejects(() => scholarly.searchScholarlyWorks("história antiga"), /catálogos de pesquisa estão indisponíveis/);
  } finally {
    global.fetch = originalFetch;
  }
});


test("normalização de títulos remove acentos e diferenças de pontuação", () => {
  assert.equal(
    scholarly.normalizeResearchTitle("  A Fundação de Ur: evidências! "),
    "a fundacao de ur evidencias",
  );
});

test("busca acadêmica rejeita consulta vazia ou curta antes de acessar os catálogos", async () => {
  await assert.rejects(() => scholarly.searchScholarlyWorks("  "), /pelo menos 3 caracteres/);
});


test("busca visual rejeita consultas curtas antes de acessar a rede", async () => {
  await assert.rejects(
    () => media.searchHistoricalImages("Ur"),
    /pelo menos 3 caracteres/,
  );
});


test("plano inclui evolução do conhecimento e conquistas humanas", () => {
  const plan = engine.createResearchPlan("Como a humanidade desenvolveu a escrita na Mesopotâmia?");
  assert.ok(plan.knowledgeDevelopment.some((item) => item.includes("descoberto")));
  assert.ok(plan.knowledgeDevelopment.some((item) => item.includes("métodos")));
  assert.ok(plan.knowledgeDevelopment.some((item) => item.includes("sem resposta")));
});


test("resultados de catálogos são deduplicados por DOI", () => {
  const base = {
    id: "a", title: "Ancient Cities", authors: ["A. Author"], year: 2020,
    doi: "https://doi.org/10.1234/example", provider: "OpenAlex",
    metadataNote: "Registro de catálogo.",
  };
  const merged = scholarly.mergeScholarlyResults([
    base,
    { ...base, id: "b", provider: "Crossref", authors: ["A. Author", "B. Author"] },
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].authors.length, 2);
});

test("resultados acadêmicos são ordenados por relevância lexical da consulta", () => {
  const make = (id, title) => ({
    id, title, authors: [], provider: "OpenAlex", metadataNote: "Registro de catálogo.",
  });
  const ranked = scholarly.rankScholarlyResults([
    make("a", "A história do Mediterrâneo"),
    make("b", "Fundação de Roma: fontes e debates"),
    make("c", "Roma antiga"),
  ], "fundação de Roma");
  assert.equal(ranked[0].id, "b");
});

test("registros sem título não são fundidos em uma única entrada", () => {
  const merged = scholarly.mergeScholarlyResults([
    { id: "a1", title: "", authors: [], provider: "OpenAlex", metadataNote: "A" },
    { id: "b1", title: "", authors: [], provider: "Crossref", metadataNote: "B" },
  ]);
  assert.equal(merged.length, 2);
});
