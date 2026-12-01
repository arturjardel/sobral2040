import { ShieldAlert, X } from 'lucide-react';
import type { VetoConfig } from '../types/scenario';

interface VetoOverlayProps {
  open: boolean;
  veto: VetoConfig;
  onConfirm: () => void;
  onCancel: () => void;
}

export function VetoOverlay({ open, veto, onConfirm, onCancel }: VetoOverlayProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop">
      <div className="veto-card">
        <div className="veto-header">
          <div className="veto-tag">
            <ShieldAlert size={15} />
            <span>{veto.label}</span>
          </div>
          <button className="icon-btn" onClick={onCancel} aria-label="Fechar">
            <X size={16} />
          </button>
        </div>

        <h2>{veto.title}</h2>
        <div className="veto-actor">{veto.actor}</div>
        <blockquote className="veto-quote">{veto.statement}</blockquote>

        <div className="veto-footer">
          <button className="btn-outline" onClick={onCancel}>
            Cancelar
          </button>
          <button className="btn-danger" onClick={onConfirm}>
            Aplicar intervenção no território
          </button>
        </div>
      </div>
    </div>
  );
}
