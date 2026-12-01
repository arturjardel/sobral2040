import { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Plus,
  Minus,
  ArrowRight,
  Clock,
  Maximize2,
  Minimize2
} from 'lucide-react';
import type { RoundConfig, DecisionOption, ScenarioConfig } from '../types/scenario';
import type { LastResolution } from '../engine/useSimulator';

interface RoundDrawerProps {
  open: boolean;
  scenario: ScenarioConfig;
  round: RoundConfig | null;
  roundIndex: number;
  phase: 'decision' | 'resolution' | 'final';
  lastResolution: LastResolution | null;
  timerRemaining: number;
  timerTotal: number;
  timerRunning: boolean;
  onStartTimer: () => void;
  onPauseTimer: () => void;
  onAddTimer: (s: number) => void;
  onResetTimer: () => void;
  onChooseOption: (opt: DecisionOption) => void;
  onNextRound: () => void;
}

function formatClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}

export function RoundDrawer({
  open,
  scenario,
  round,
  roundIndex,
  phase,
  lastResolution,
  timerRemaining,
  timerTotal,
  timerRunning,
  onStartTimer,
  onPauseTimer,
  onAddTimer,
  onResetTimer,
  onChooseOption,
  onNextRound
}: RoundDrawerProps) {
  const [expanded, setExpanded] = useState(false);

  // Fecha o modo expandido automaticamente ao registrar decisão ou mudar de fase
  useEffect(() => {
    if (phase !== 'decision') {
      setExpanded(false);
    }
  }, [phase]);

  // Fecha com tecla Esc
  useEffect(() => {
    if (!expanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expanded]);

  if (!open || phase === 'final') return null;

  const isWarning = timerRunning && timerRemaining <= scenario.warningSeconds && timerRemaining > 0;
  const isTimeUp = timerRemaining === 0;
  const progressPct = timerTotal > 0 ? (timerRemaining / timerTotal) * 100 : 0;

  const handleSelectOption = (opt: DecisionOption) => {
    setExpanded(false);
    onChooseOption(opt);
  };

  const renderCharacterImpacts = (opt: DecisionOption, detailed = false) => {
    if (!opt.rpgEvents || opt.rpgEvents.length === 0) return null;
    return (
      <div className="option-impacts">
        <span className="option-impacts-label">Impacto nos personagens</span>
        <div className={detailed ? 'option-impacts-list-detailed' : 'option-impacts-chips'}>
          {opt.rpgEvents.map((ev, idx) => {
            const ch = scenario.characters.find((c) => c.id === ev.characterId);
            if (!ch) return null;
            const sign = ev.hpDelta > 0 ? `+${ev.hpDelta}` : `${ev.hpDelta}`;
            const toneCls = ev.hpDelta > 0 ? 'pos' : ev.hpDelta < 0 ? 'neg' : 'neu';
            if (detailed) {
              return (
                <div key={idx} className="impact-detail-row">
                  <div className="impact-detail-head">
                    <span className="char-dot" style={{ backgroundColor: ch.accentColor }} />
                    <strong>{ch.name}</strong>
                    <span className={`impact-delta ${toneCls}`}>{sign} pts</span>
                  </div>
                  <p>{ev.outcome}</p>
                </div>
              );
            }
            return (
              <span key={idx} className={`impact-chip ${toneCls}`} title={ev.outcome}>
                <span className="char-dot" style={{ backgroundColor: ch.accentColor }} />
                <span>{ch.name}</span>
                <strong>{sign}</strong>
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const renderTimerControls = () => (
    <div className="timer-btns">
      {!timerRunning ? (
        <button className="btn-solid-sm" onClick={onStartTimer}>
          <Play size={13} /> Iniciar
        </button>
      ) : (
        <button className="btn-outline-sm" onClick={onPauseTimer}>
          <Pause size={13} /> Pausar
        </button>
      )}
      <button className="btn-outline-sm" onClick={() => onAddTimer(-30)} title="Remover 30 segundos">
        <Minus size={12} />30s
      </button>
      <button className="btn-outline-sm" onClick={() => onAddTimer(30)} title="Adicionar 30 segundos">
        <Plus size={12} />30s
      </button>
      <button className="btn-outline-sm" onClick={() => onAddTimer(60)} title="Adicionar 1 minuto">
        <Plus size={12} />1m
      </button>
      <button className="btn-outline-sm" onClick={onResetTimer} title="Resetar timer">
        <RotateCcw size={13} />
      </button>
    </div>
  );

  return (
    <>
      <aside className="round-drawer">
        {phase === 'decision' && round && (
          <div className="drawer-content">
            <div className="drawer-meta">
              <span className="kicker">
                Pauta {roundIndex + 1} de {scenario.rounds.length} • {round.category}
              </span>
              <span className="speaker-tag">{round.speaker}</span>
            </div>

            <h1 className="drawer-title">{round.title}</h1>
            <p className="drawer-prompt">{round.prompt}</p>

            <div className="evidence-note">
              <span className="evidence-label">Referência empírica</span>
              <p>{round.evidence}</p>
            </div>

            {/* Cronômetro + Botão de Expandir Cards e Timer */}
            <div className={`timer-card ${isWarning || isTimeUp ? 'timer-alert' : ''}`}>
              <div className="timer-top">
                <div className="timer-readout">
                  <Clock size={16} />
                  <span className="timer-digits">{formatClock(timerRemaining)}</span>
                  <span className="timer-state">
                    {isTimeUp
                      ? 'Tempo encerrado'
                      : isWarning
                      ? 'Levantem os cartões'
                      : timerRunning
                      ? 'Debate aberto'
                      : 'Cronômetro'}
                  </span>
                </div>
                <button
                  className="btn-outline-sm"
                  onClick={() => setExpanded(true)}
                  title="Expandir cards e cronômetro em tela cheia para a turma"
                >
                  <Maximize2 size={13} /> Expandir
                </button>
              </div>
              <div className="timer-controls-row">{renderTimerControls()}</div>
              <div className="timer-bar-track">
                <div className="timer-bar-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            {/* Opções de decisão (Cards maiores + Impacto nos personagens) */}
            <div className="options-stack">
              <div className="options-stack-header">
                <span className="section-label">Decisão do comitê</span>
              </div>
              {round.options.map((opt) => (
                <button
                  key={opt.id}
                  className={`option-card option-card-lg tone-${opt.tone}`}
                  onClick={() => handleSelectOption(opt)}
                >
                  <div className="option-head">
                    <span className="option-card-label">{opt.cardLabel}</span>
                  </div>
                  <strong className="option-title">{opt.title}</strong>
                  <span className="option-summary">{opt.summary}</span>
                  {renderCharacterImpacts(opt, false)}
                </button>
              ))}
            </div>
          </div>
        )}

        {phase === 'resolution' && lastResolution && (
          <div className="drawer-content">
            <div className="drawer-meta">
              <span className={`kicker ${lastResolution.isVeto ? 'kicker-veto' : ''}`}>
                {lastResolution.isVeto ? 'Intervenção aplicada' : 'Resolução registrada'}
              </span>
            </div>

            <h2 className="drawer-title">{lastResolution.title}</h2>

            <div className="delta-row">
              {scenario.metrics.map((m) => {
                const d = lastResolution.metricEffects[m.id] ?? 0;
                return (
                  <span key={m.id} className={`delta-badge ${d > 0 ? 'pos' : d < 0 ? 'neg' : 'neu'}`}>
                    {m.shortLabel} {d > 0 ? `+${d}` : d}%
                  </span>
                );
              })}
            </div>

            <p className="resolution-analysis">{lastResolution.analysis}</p>

            <div className="rpg-section">
              <span className="section-label">Impacto nos personagens (RPG)</span>
              <div className="rpg-list">
                {lastResolution.rpgEvents.map((ev, i) => {
                  const char = scenario.characters.find((c) => c.id === ev.characterId);
                  if (!char) return null;
                  return (
                    <div key={i} className="rpg-item">
                      <div className="rpg-item-head">
                        <span className="char-dot" style={{ backgroundColor: char.accentColor }} />
                        <strong>{char.name}</strong>
                        <span className="rpg-status-pill">{ev.status}</span>
                        <span className={`rpg-hp ${ev.hpDelta >= 0 ? 'pos' : 'neg'}`}>
                          {ev.hpDelta > 0 ? `+${ev.hpDelta}` : ev.hpDelta} pts
                        </span>
                      </div>
                      <p>{ev.outcome}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <button className="btn-primary-full" onClick={onNextRound}>
              {roundIndex >= scenario.rounds.length - 1
                ? `Gerar relatório ${scenario.endYear}`
                : `Avançar para pauta ${roundIndex + 2}`}
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </aside>

      {/* ===================================================================
          MODO EXPANDIDO: TIMER GIGANTE + 3 CARDS LADO A LADO COM IMPACTOS RPG
      ==================================================================== */}
      {expanded && phase === 'decision' && round && (
        <div className="expanded-backdrop">
          <div className="expanded-stage">
            <div className="expanded-header">
              <div>
                <span className="kicker">
                  Pauta {roundIndex + 1} de {scenario.rounds.length} • {round.category} • {round.speaker}
                </span>
                <h1 className="expanded-title">{round.title}</h1>
                <p className="expanded-prompt">{round.prompt}</p>
              </div>
              <button className="btn-outline" onClick={() => setExpanded(false)}>
                <Minimize2 size={15} /> Voltar ao diorama 3D
              </button>
            </div>

            <div className={`expanded-timer-bar ${isWarning || isTimeUp ? 'timer-alert' : ''}`}>
              <div className="expanded-timer-left">
                <Clock size={26} />
                <span className="expanded-timer-digits">{formatClock(timerRemaining)}</span>
                <span className="expanded-timer-state">
                  {isTimeUp
                    ? 'TEMPO ENCERRADO — LEVANTEM OS CARTÕES'
                    : isWarning
                    ? 'ÚLTIMOS SEGUNDOS — PREPAREM OS CARTÕES'
                    : timerRunning
                    ? 'DEBATE DO COMITÊ EM ANDAMENTO'
                    : 'CRONÔMETRO PAUSADO'}
                </span>
              </div>
              <div className="expanded-timer-controls">{renderTimerControls()}</div>
              <div className="timer-bar-track expanded-track">
                <div className="timer-bar-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="expanded-cards-grid">
              {round.options.map((opt) => (
                <button
                  key={opt.id}
                  className={`option-card expanded-option-card tone-${opt.tone}`}
                  onClick={() => handleSelectOption(opt)}
                >
                  <div className="option-head">
                    <span className="option-card-label">{opt.cardLabel}</span>
                    <div className="expanded-metric-pills">
                      {scenario.metrics.map((m) => {
                        const d = opt.metricEffects[m.id] ?? 0;
                        if (d === 0) return null;
                        return (
                          <span key={m.id} className={`mini-delta ${d > 0 ? 'pos' : 'neg'}`}>
                            {m.shortLabel} {d > 0 ? `+${d}` : d}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                  <strong className="expanded-opt-title">{opt.title}</strong>
                  <span className="expanded-opt-summary">{opt.summary}</span>
                  {renderCharacterImpacts(opt, true)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
