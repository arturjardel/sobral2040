import { Printer, X } from 'lucide-react';
import type { ScenarioConfig } from '../types/scenario';

interface PrintCardsModalProps {
  open: boolean;
  scenario: ScenarioConfig;
  onClose: () => void;
}

export function PrintCardsModal({ open, scenario, onClose }: PrintCardsModalProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop print-backdrop">
      <div className="print-modal">
        <div className="print-toolbar no-print">
          <div>
            <h2>Cartas de Personagens ({scenario.characters.length})</h2>
            <p>Geradas a partir do cenário ativo. Use Ctrl+P ou o botão ao lado para imprimir e recortar.</p>
          </div>
          <div className="print-toolbar-actions">
            <button className="btn-primary" onClick={() => window.print()}>
              <Printer size={15} /> Imprimir / PDF
            </button>
            <button className="icon-btn" onClick={onClose} aria-label="Fechar">
              <X size={16} />
            </button>
          </div>
        </div>

        <div className="print-cards-grid">
          {scenario.characters.map((c) => (
            <article key={c.id} className="print-card">
              <div className="print-card-top" style={{ borderLeftColor: c.accentColor }}>
                <span className="print-kicker">{scenario.title} • {c.sector}</span>
                <h3>{c.name}</h3>
              </div>
              <p className="print-bio">{c.bio}</p>
              <div className="print-goal">
                <strong>Objetivo:</strong> {c.goal}
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
