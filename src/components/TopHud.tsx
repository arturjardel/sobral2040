import {
  Volume2,
  VolumeX,
  Maximize2,
  SlidersHorizontal,
  Printer,
  Undo2,
  RotateCcw,
  ShieldAlert,
  Eye,
  EyeOff
} from 'lucide-react';
import type { ScenarioConfig } from '../types/scenario';
import type { CameraFocus } from '../scene/DioramaCanvas';

interface TopHudProps {
  scenario: ScenarioConfig;
  year: number;
  roundLabel: string;
  metrics: Record<string, number>;
  focus: CameraFocus;
  onFocusChange: (f: CameraFocus) => void;
  soundOn: boolean;
  onToggleSound: () => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
  canUndo: boolean;
  onUndo: () => void;
  onRestart: () => void;
  onOpenEditor: () => void;
  onOpenPrint: () => void;
  onOpenVeto: () => void;
}

const CAMERA_VIEWS: { id: CameraFocus; label: string }[] = [
  { id: 'overview', label: 'Geral' },
  { id: 'industry', label: 'Complexo' },
  { id: 'urban', label: 'Centro' },
  { id: 'rural', label: 'Rural' },
  { id: 'waste', label: 'Resíduos' }
];

export function TopHud({
  scenario,
  year,
  roundLabel,
  metrics,
  focus,
  onFocusChange,
  soundOn,
  onToggleSound,
  drawerOpen,
  onToggleDrawer,
  canUndo,
  onUndo,
  onRestart,
  onOpenEditor,
  onOpenPrint,
  onOpenVeto
}: TopHudProps) {
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  return (
    <header className="hud-bar">
      <div className="hud-cluster">
        <div className="brand-block">
          <span className="brand-region">{scenario.regionName}</span>
          <strong className="brand-title">{scenario.title}</strong>
        </div>
        <div className="divider-v" />
        <div className="year-block">
          <span className="mono-label">{roundLabel}</span>
          <span className="year-value">{year}</span>
        </div>
      </div>

      <div className="hud-metrics">
        {scenario.metrics.map((m) => {
          const val = metrics[m.id] ?? m.initial;
          const barColor = val < 30 ? '#b83232' : val < 50 ? '#c07a28' : m.color;
          return (
            <div key={m.id} className="metric-pill">
              <div className="metric-row">
                <span className="metric-name">{m.label}</span>
                <span className="metric-val">{val}%</span>
              </div>
              <div className="metric-track">
                <div className="metric-fill" style={{ width: `${val}%`, backgroundColor: barColor }} />
              </div>
            </div>
          );
        })}
      </div>

      <div className="hud-cluster">
        <div className="camera-pills" role="group" aria-label="Enquadramento 3D">
          {CAMERA_VIEWS.map((v) => (
            <button
              key={v.id}
              className={`cam-btn ${focus === v.id ? 'active' : ''}`}
              onClick={() => onFocusChange(v.id)}
            >
              {v.label}
            </button>
          ))}
        </div>

        <div className="divider-v" />

        <div className="icon-actions">
          <button className="icon-btn" onClick={onUndo} disabled={!canUndo} title="Desfazer última decisão">
            <Undo2 size={16} />
          </button>
          <button className="icon-btn" onClick={onRestart} title="Reiniciar simulação">
            <RotateCcw size={16} />
          </button>
          <button className="icon-btn icon-btn-veto" onClick={onOpenVeto} title="Intervenção / Veto (Tecla V)">
            <ShieldAlert size={16} />
          </button>
          <button className="icon-btn" onClick={onOpenPrint} title="Cartas RPG para impressão">
            <Printer size={16} />
          </button>
          <button className="icon-btn" onClick={onOpenEditor} title="Editar cenário / JSON">
            <SlidersHorizontal size={16} />
          </button>
          <button className="icon-btn" onClick={onToggleSound} title={soundOn ? 'Silenciar' : 'Ativar som'}>
            {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button className="icon-btn" onClick={onToggleDrawer} title={drawerOpen ? 'Recolher painel' : 'Abrir painel'}>
            {drawerOpen ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
          <button className="icon-btn" onClick={toggleFullscreen} title="Tela cheia">
            <Maximize2 size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
