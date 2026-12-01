import { Trophy } from 'lucide-react';
import type { CharacterArchetype } from '../types/scenario';
import type { CharacterRuntime } from '../engine/useSimulator';

interface CharacterStripProps {
  characters: CharacterArchetype[];
  runtime: Record<string, CharacterRuntime>;
}

export function CharacterStrip({ characters, runtime }: CharacterStripProps) {
  const scores = characters.map((c) => runtime[c.id]?.hp ?? c.initialHp);
  const maxScore = Math.max(...scores);
  const hasLeader = maxScore > Math.min(...scores);

  return (
    <div className="char-strip" aria-label="Placar dos personagens">
      {characters.map((c) => {
        const st = runtime[c.id] ?? { hp: c.initialHp, status: 'Estável' };
        const isLeader = hasLeader && st.hp === maxScore;
        const barPct = Math.max(4, Math.min(100, (st.hp / 120) * 100));
        const barColor = st.hp <= 25 ? '#b83232' : st.hp <= 45 ? '#c07a28' : '#2d7a5f';
        return (
          <div
            key={c.id}
            className={`char-tile ${st.hp <= 25 ? 'char-critical' : ''} ${isLeader ? 'char-leader' : ''}`}
          >
            <div className="char-tile-head">
              <span className="char-dot" style={{ backgroundColor: c.accentColor }} />
              <span className="char-name">{c.name}</span>
              <span className="char-hp-num">
                {isLeader && <Trophy size={11} className="leader-ico" />}
                {st.hp} pts
              </span>
            </div>
            <div className="char-track">
              <div className="char-fill" style={{ width: `${barPct}%`, backgroundColor: barColor }} />
            </div>
            <div className="char-status">{st.status}</div>
          </div>
        );
      })}
    </div>
  );
}
