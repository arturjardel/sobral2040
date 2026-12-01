import { RotateCcw, ArrowLeft, Trophy } from 'lucide-react';
import type { ScenarioConfig, EndingConfig } from '../types/scenario';
import type { CharacterRuntime } from '../engine/useSimulator';

interface FinalReportOverlayProps {
  scenario: ScenarioConfig;
  ending: EndingConfig;
  metrics: Record<string, number>;
  characters: Record<string, CharacterRuntime>;
  onRestart: () => void;
  onBack: () => void;
}

export function FinalReportOverlay({
  scenario,
  ending,
  metrics,
  characters,
  onRestart,
  onBack
}: FinalReportOverlayProps) {
  const ranked = [...scenario.characters]
    .map((c) => ({
      char: c,
      runtime: characters[c.id] ?? { hp: c.initialHp, status: 'Estável' }
    }))
    .sort((a, b) => b.runtime.hp - a.runtime.hp);

  const topScore = ranked[0]?.runtime.hp ?? 0;

  return (
    <div className="final-overlay">
      <div className="final-panel">
        <span className="final-tag" style={{ color: ending.accentColor, borderColor: ending.accentColor }}>
          {ending.tag}
        </span>
        <h1>{ending.title}</h1>
        <p className="final-desc">{ending.description}</p>

        <div className="final-metrics-row">
          {scenario.metrics.map((m) => (
            <div key={m.id} className="final-metric-box">
              <span>{m.label}</span>
              <strong>{metrics[m.id] ?? 0}%</strong>
            </div>
          ))}
        </div>

        <div className="podium-section">
          <span className="section-label">Ranking Final dos Personagens</span>
          <div className="final-chars-ranked">
            {ranked.map(({ char, runtime }, idx) => {
              const isWinner = runtime.hp === topScore;
              return (
                <div key={char.id} className={`final-char-row ${isWinner ? 'final-char-winner' : ''}`}>
                  <span className="rank-num">#{idx + 1}</span>
                  <span className="char-dot" style={{ backgroundColor: char.accentColor }} />
                  <div className="rank-info">
                    <strong>
                      {char.name} {isWinner && <Trophy size={13} className="leader-ico" />}
                    </strong>
                    <span>{runtime.status}</span>
                  </div>
                  <strong className="rank-score">{runtime.hp} pts</strong>
                </div>
              );
            })}
          </div>
        </div>

        <div className="final-questions">
          <span className="section-label">Síntese para debate</span>
          <ol>
            {scenario.closingQuestions.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ol>
        </div>

        <div className="final-actions">
          <button className="btn-outline" onClick={onBack}>
            <ArrowLeft size={15} /> Explorar diorama
          </button>
          <button className="btn-primary" onClick={onRestart}>
            <RotateCcw size={15} /> Nova simulação
          </button>
        </div>
      </div>
    </div>
  );
}
