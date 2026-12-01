import { useState, useEffect, useCallback } from 'react';
import type { ScenarioConfig, WorldState, DecisionOption, RpgEvent } from '../types/scenario';
import { DEFAULT_SCENARIO } from '../scenarios/defaultScenario';
import { soundEngine } from './sound';

const STORAGE_KEY = 'atlas-3d-scenario-v2';

export interface CharacterRuntime {
  hp: number;
  status: string;
}

export interface LastResolution {
  title: string;
  isVeto: boolean;
  analysis: string;
  metricEffects: Record<string, number>;
  rpgEvents: RpgEvent[];
}

interface Snapshot {
  roundIndex: number;
  metrics: Record<string, number>;
  world: WorldState;
  characters: Record<string, CharacterRuntime>;
}

const clamp = (n: number, min = 0, max = 100) => Math.max(min, Math.min(max, n));

function loadSavedScenario(): ScenarioConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SCENARIO);
    const parsed = JSON.parse(raw) as ScenarioConfig;
    if (parsed && Array.isArray(parsed.rounds) && Array.isArray(parsed.characters)) {
      return parsed;
    }
  } catch {
    // fallback silencioso
  }
  return structuredClone(DEFAULT_SCENARIO);
}

function buildInitialMetrics(cfg: ScenarioConfig): Record<string, number> {
  const m: Record<string, number> = {};
  cfg.metrics.forEach((item) => {
    m[item.id] = item.initial;
  });
  return m;
}

function buildInitialCharacters(cfg: ScenarioConfig): Record<string, CharacterRuntime> {
  const map: Record<string, CharacterRuntime> = {};
  cfg.characters.forEach((c) => {
    map[c.id] = { hp: c.initialHp, status: 'Estável' };
  });
  return map;
}

export function useSimulator() {
  const [scenario, setScenario] = useState<ScenarioConfig>(() => loadSavedScenario());
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<'decision' | 'resolution' | 'final'>('decision');
  const [metrics, setMetrics] = useState<Record<string, number>>(() => buildInitialMetrics(loadSavedScenario()));
  const [world, setWorld] = useState<WorldState>(() => structuredClone(loadSavedScenario().initialWorld));
  const [characters, setCharacters] = useState<Record<string, CharacterRuntime>>(() =>
    buildInitialCharacters(loadSavedScenario())
  );
  const [history, setHistory] = useState<Snapshot[]>([]);
  const [lastResolution, setLastResolution] = useState<LastResolution | null>(null);

  // Timer estilo reunião
  const [timerTotal, setTimerTotal] = useState(scenario.defaultTimerSeconds);
  const [timerRemaining, setTimerRemaining] = useState(scenario.defaultTimerSeconds);
  const [timerRunning, setTimerRunning] = useState(false);

  const currentRound = scenario.rounds[roundIndex] ?? null;

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setTimerRemaining((prev) => {
        const next = prev - 1;
        if (next > 0 && next <= scenario.warningSeconds) {
          soundEngine.tick();
        }
        if (next <= 0) {
          setTimerRunning(false);
          soundEngine.timeUp();
          return 0;
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, scenario.warningSeconds]);

  const resetTimerForRound = useCallback(
    (idx: number, cfg: ScenarioConfig = scenario) => {
      setTimerRunning(false);
      const secs = cfg.rounds[idx]?.timerSeconds ?? cfg.defaultTimerSeconds;
      setTimerTotal(secs);
      setTimerRemaining(secs);
    },
    [scenario]
  );

  const restart = useCallback(
    (nextCfg: ScenarioConfig = scenario) => {
      setRoundIndex(0);
      setPhase('decision');
      setMetrics(buildInitialMetrics(nextCfg));
      setWorld(structuredClone(nextCfg.initialWorld));
      setCharacters(buildInitialCharacters(nextCfg));
      setHistory([]);
      setLastResolution(null);
      resetTimerForRound(0, nextCfg);
    },
    [scenario, resetTimerForRound]
  );

  const updateScenario = useCallback(
    (nextCfg: ScenarioConfig) => {
      setScenario(nextCfg);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCfg));
      } catch {
        // ignore quota
      }
      restart(nextCfg);
    },
    [restart]
  );

  const restoreDefaultScenario = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    const fresh = structuredClone(DEFAULT_SCENARIO);
    setScenario(fresh);
    restart(fresh);
  }, [restart]);

  const applyOutcome = useCallback(
    (
      title: string,
      analysis: string,
      metricEffects: Record<string, number>,
      worldChanges: Partial<WorldState>,
      rpgEvents: RpgEvent[],
      isVeto: boolean
    ) => {
      setTimerRunning(false);
      setHistory((prev) => [
        ...prev,
        {
          roundIndex,
          metrics: structuredClone(metrics),
          world: structuredClone(world),
          characters: structuredClone(characters)
        }
      ]);

      setMetrics((prev) => {
        const next = { ...prev };
        Object.entries(metricEffects).forEach(([k, delta]) => {
          if (next[k] !== undefined) next[k] = clamp(next[k] + delta);
        });
        return next;
      });

      setWorld((prev) => ({ ...prev, ...worldChanges }));

      setCharacters((prev) => {
        const next = structuredClone(prev);
        rpgEvents.forEach((ev) => {
          if (next[ev.characterId]) {
            next[ev.characterId].hp = clamp(next[ev.characterId].hp + ev.hpDelta, 0, 200);
            next[ev.characterId].status = ev.status;
          }
        });
        return next;
      });

      if (isVeto) {
        soundEngine.veto();
      } else {
        const envDelta = metricEffects.environment ?? Object.values(metricEffects)[0] ?? 0;
        if (envDelta >= 0) soundEngine.positive();
        else soundEngine.negative();
      }

      setLastResolution({ title, isVeto, analysis, metricEffects, rpgEvents });
      setPhase('resolution');
    },
    [roundIndex, metrics, world, characters]
  );

  const chooseOption = useCallback(
    (opt: DecisionOption) => {
      applyOutcome(opt.title, opt.analysis, opt.metricEffects, opt.worldChanges, opt.rpgEvents, false);
    },
    [applyOutcome]
  );

  const applyVeto = useCallback(() => {
    const v = scenario.veto;
    applyOutcome(v.title, v.statement, v.metricEffects, v.worldChanges, v.rpgEvents, true);
  }, [scenario.veto, applyOutcome]);

  const nextRound = useCallback(() => {
    const nextIdx = roundIndex + 1;
    if (nextIdx >= scenario.rounds.length) {
      setPhase('final');
      setTimerRunning(false);
    } else {
      setRoundIndex(nextIdx);
      setPhase('decision');
      resetTimerForRound(nextIdx);
    }
  }, [roundIndex, scenario.rounds.length, resetTimerForRound]);

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const snap = prev[prev.length - 1];
      setRoundIndex(snap.roundIndex);
      setMetrics(snap.metrics);
      setWorld(snap.world);
      setCharacters(snap.characters);
      setPhase('decision');
      setLastResolution(null);
      resetTimerForRound(snap.roundIndex);
      return prev.slice(0, -1);
    });
  }, [resetTimerForRound]);

  const startTimer = useCallback(() => {
    if (timerRemaining <= 0) {
      setTimerRemaining(timerTotal);
    }
    soundEngine.meetingStart();
    setTimerRunning(true);
  }, [timerRemaining, timerTotal]);

  const pauseTimer = useCallback(() => setTimerRunning(false), []);

  const addTimerSeconds = useCallback((delta: number) => {
    setTimerRemaining((prev) => {
      const next = Math.max(0, prev + delta);
      setTimerTotal((t) => Math.max(t, next));
      return next;
    });
  }, []);

  const getEnding = useCallback(() => {
    const vals = Object.values(metrics);
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 50;
    const env = metrics.environment ?? avg;
    const soc = metrics.society ?? avg;
    if (env >= 65 && soc >= 60 && avg >= 60) return scenario.endings.sustainable;
    if (env < 40 || soc < 40) return scenario.endings.collapse;
    return scenario.endings.mixed;
  }, [metrics, scenario.endings]);

  return {
    scenario,
    currentRound,
    roundIndex,
    phase,
    metrics,
    world,
    characters,
    lastResolution,
    canUndo: history.length > 0,
    timerTotal,
    timerRemaining,
    timerRunning,
    startTimer,
    pauseTimer,
    addTimerSeconds,
    resetTimer: () => resetTimerForRound(roundIndex),
    chooseOption,
    applyVeto,
    nextRound,
    undo,
    restart,
    updateScenario,
    restoreDefaultScenario,
    getEnding,
    returnToLastRound: () => setPhase('decision')
  };
}
