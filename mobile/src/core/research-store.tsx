import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ClaimRecord, SourceRecord } from "./research";
import type { SourceComparison } from "./source-comparison";
import type { ChronologyEvent } from "./chronology-engine";

const STORAGE_KEY = "nexus-historia:research-workspace:v2";

interface ResearchWorkspace {
  sources: SourceRecord[];
  comparisons: SourceComparison[];
  claims: ClaimRecord[];
  chronologyEvents: ChronologyEvent[];
  addSource: (source: SourceRecord) => void;
  addComparison: (comparison: SourceComparison) => void;
  addClaim: (claim: ClaimRecord) => void;
  addChronologyEvent: (event: ChronologyEvent) => void;
  removeSource: (id: string) => void;
  removeComparison: (id: string) => void;
  removeClaim: (id: string) => void;
  removeChronologyEvent: (id: string) => void;
  replaceWorkspace: (data: { sources: SourceRecord[]; comparisons: SourceComparison[]; claims: ClaimRecord[]; chronologyEvents: ChronologyEvent[] }) => void;
  ready: boolean;
  storageError: string;
}

const WorkspaceContext = createContext<ResearchWorkspace | null>(null);

export function ResearchWorkspaceProvider({ children }: { children: ReactNode }) {
  const [sources, setSources] = useState<SourceRecord[]>([]);
  const [comparisons, setComparisons] = useState<SourceComparison[]>([]);
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [chronologyEvents, setChronologyEvents] = useState<ChronologyEvent[]>([]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      AsyncStorage.getItem(STORAGE_KEY),
      AsyncStorage.getItem("nexus-historia:research-workspace:v1"),
    ])
      .then(([currentRaw, legacyRaw]) => {
        if (!active) return;
        const raw = currentRaw ?? legacyRaw;
        if (raw) {
          try {
            const parsed = JSON.parse(raw) as {
              sources?: SourceRecord[];
              comparisons?: SourceComparison[];
              claims?: ClaimRecord[];
              chronologyEvents?: ChronologyEvent[];
            };
            setSources(Array.isArray(parsed.sources) ? parsed.sources : []);
            setComparisons(Array.isArray(parsed.comparisons) ? parsed.comparisons : []);
            setClaims(Array.isArray(parsed.claims) ? parsed.claims : []);
            setChronologyEvents(Array.isArray(parsed.chronologyEvents) ? parsed.chronologyEvents : []);
          } catch {
            setStorageError("Os dados locais não puderam ser interpretados. O conteúdo armazenado foi preservado.");
          }
        }
        setReady(true);
      })
      .catch(() => {
        if (!active) return;
        setStorageError("Não foi possível ler o armazenamento local deste dispositivo.");
        setReady(true);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!ready) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 2, sources, comparisons, claims, chronologyEvents }))
      .then(() => setStorageError(""))
      .catch(() => setStorageError("Falha ao salvar. Mantenha o aplicativo aberto e confira o espaço disponível."));
  }, [sources, comparisons, claims, chronologyEvents, ready]);

  const value = useMemo<ResearchWorkspace>(() => ({
    sources,
    comparisons,
    claims,
    chronologyEvents,
    addSource: (source) => setSources((current) => [source, ...current]),
    addComparison: (comparison) => setComparisons((current) => [comparison, ...current]),
    addClaim: (claim) => setClaims((current) => [claim, ...current]),
    addChronologyEvent: (event) => setChronologyEvents((current) => [event, ...current]),
    removeSource: (id) => {
      setSources((current) => current.filter((item) => item.id !== id));
      setClaims((current) => current.map((claim) => ({ ...claim, sourceIds: claim.sourceIds.filter((sourceId) => sourceId !== id) })));
      setChronologyEvents((current) => current.map((event) => ({ ...event, sourceIds: event.sourceIds.filter((sourceId) => sourceId !== id) })));
      setComparisons((current) => current.map((comparison) => ({
        ...comparison,
        positionA: { ...comparison.positionA, sourceIds: comparison.positionA.sourceIds.filter((sourceId) => sourceId !== id) },
        positionB: { ...comparison.positionB, sourceIds: comparison.positionB.sourceIds.filter((sourceId) => sourceId !== id) },
      })));
    },
    removeComparison: (id) => setComparisons((current) => current.filter((item) => item.id !== id)),
    removeClaim: (id) => setClaims((current) => current.filter((item) => item.id !== id)),
    removeChronologyEvent: (id) => setChronologyEvents((current) => current.filter((item) => item.id !== id)),
    replaceWorkspace: (data) => {
      setSources(data.sources);
      setComparisons(data.comparisons);
      setClaims(data.claims);
      setChronologyEvents(data.chronologyEvents);
      setStorageError("");
    },
    ready,
    storageError,
  }), [sources, comparisons, claims, chronologyEvents, ready, storageError]);

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useResearchWorkspace() {
  const value = useContext(WorkspaceContext);
  if (!value) throw new Error("useResearchWorkspace precisa estar dentro de ResearchWorkspaceProvider.");
  return value;
}
