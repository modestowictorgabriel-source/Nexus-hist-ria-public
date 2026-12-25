const test = require("node:test");
const assert = require("node:assert/strict");
const chronology = require("../.test-build/chronology-engine.js");
const sources = require("../.test-build/source-engine.js");

test("converte anos a.C. e d.C. sem ano zero histórico", () => {
  assert.equal(chronology.toAstronomicalYear(1, "BCE"), 0);
  assert.equal(chronology.toAstronomicalYear(2, "BCE"), -1);
  assert.equal(chronology.toAstronomicalYear(1, "CE"), 1);
  assert.equal(chronology.formatHistoricalYear(0), "1 a.C.");
});

test("rejeita ano zero digitado pelo usuário", () => {
  assert.throws(() => chronology.toAstronomicalYear(0, "BCE"));
});

test("intervalos sobrepostos não são classificados como contradição", () => {
  const a = { id: "a", title: "A", startYear: -500, endYear: -400, dating: "approximate", sourceIds: [], explanation: "estimativa" };
  const b = { id: "b", title: "B", startYear: -450, endYear: -350, dating: "approximate", sourceIds: [], explanation: "estimativa" };
  assert.equal(chronology.compareChronologyEvents(a, b).relation, "overlap");
});

test("datação marcada como estabelecida exige fonte", () => {
  const issues = chronology.validateChronologyEvent({
    id: "x", title: "Evento", startYear: 10, endYear: 10,
    dating: "established", sourceIds: [], explanation: "sem fonte"
  });
  assert.ok(issues.some((issue) => issue.code === "ESTABLISHED_WITHOUT_SOURCE"));
});

test("normaliza URL removendo rastreadores e fragmento", () => {
  assert.equal(
    sources.normalizeSourceUrl("HTTPS://Example.org/item/?utm_source=test#section"),
    "https://example.org/item"
  );
});

test("não aceita esquemas de URL que não sejam HTTP(S)", () => {
  assert.equal(sources.normalizeSourceUrl("javascript:alert(1)"), undefined);
});
