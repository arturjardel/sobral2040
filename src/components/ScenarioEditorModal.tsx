import { useState, useEffect } from 'react';
import { X, Download, Upload, RotateCcw, Save } from 'lucide-react';
import type { ScenarioConfig } from '../types/scenario';

interface ScenarioEditorModalProps {
  open: boolean;
  scenario: ScenarioConfig;
  onSave: (next: ScenarioConfig) => void;
  onRestoreDefault: () => void;
  onClose: () => void;
}

export function ScenarioEditorModal({
  open,
  scenario,
  onSave,
  onRestoreDefault,
  onClose
}: ScenarioEditorModalProps) {
  const [tab, setTab] = useState<'quick' | 'json'>('quick');
  const [draft, setDraft] = useState<ScenarioConfig>(() => structuredClone(scenario));
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      const copy = structuredClone(scenario);
      setDraft(copy);
      setJsonText(JSON.stringify(copy, null, 2));
      setError(null);
    }
  }, [open, scenario]);

  if (!open) return null;

  const handleSave = () => {
    if (tab === 'json') {
      try {
        const parsed = JSON.parse(jsonText) as ScenarioConfig;
        if (!parsed.rounds || !parsed.characters || !parsed.metrics) {
          setError('O JSON precisa conter "metrics", "characters" e "rounds".');
          return;
        }
        onSave(parsed);
        onClose();
      } catch (e) {
        setError(`JSON inválido: ${(e as Error).message}`);
      }
      return;
    }
    onSave(draft);
    onClose();
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.id || 'cenario'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as ScenarioConfig;
        setDraft(parsed);
        setJsonText(JSON.stringify(parsed, null, 2));
        setError(null);
      } catch (e) {
        setError(`Falha ao importar JSON: ${(e as Error).message}`);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-backdrop">
      <div className="editor-modal">
        <div className="editor-header">
          <div>
            <h2>Editor de Cenário (Base Genérica)</h2>
            <p>Personalize livremente título, pautas, personagens, tempos ou edite o JSON completo.</p>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <X size={16} />
          </button>
        </div>

        <div className="editor-tabs">
          <button className={tab === 'quick' ? 'active' : ''} onClick={() => setTab('quick')}>
            Edição Rápida
          </button>
          <button
            className={tab === 'json' ? 'active' : ''}
            onClick={() => {
              setJsonText(JSON.stringify(draft, null, 2));
              setTab('json');
            }}
          >
            Schema JSON Completo
          </button>
          <div className="editor-file-btns">
            <button className="btn-outline-sm" onClick={handleExport}>
              <Download size={13} /> Exportar JSON
            </button>
            <label className="btn-outline-sm file-btn">
              <Upload size={13} /> Importar JSON
              <input
                type="file"
                accept=".json"
                hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleImportFile(f);
                }}
              />
            </label>
          </div>
        </div>

        {error && <div className="editor-error">{error}</div>}

        <div className="editor-body">
          {tab === 'quick' ? (
            <div className="quick-form">
              <div className="form-grid-2">
                <label>
                  <span>Título do Simulador</span>
                  <input
                    value={draft.title}
                    onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  />
                </label>
                <label>
                  <span>Território / Região</span>
                  <input
                    value={draft.regionName}
                    onChange={(e) => setDraft({ ...draft, regionName: e.target.value })}
                  />
                </label>
              </div>

              <div className="form-grid-2">
                <label>
                  <span>Subtítulo</span>
                  <input
                    value={draft.subtitle}
                    onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
                  />
                </label>
                <label>
                  <span>Timer padrão por pauta (segundos)</span>
                  <input
                    type="number"
                    min={15}
                    max={600}
                    value={draft.defaultTimerSeconds}
                    onChange={(e) => {
                      const secs = Math.max(15, Number(e.target.value) || 120);
                      setDraft({
                        ...draft,
                        defaultTimerSeconds: secs,
                        rounds: draft.rounds.map((r) => ({ ...r, timerSeconds: secs }))
                      });
                    }}
                  />
                </label>
              </div>

              <div className="editor-section-title">Pautas ({draft.rounds.length})</div>
              {draft.rounds.map((r, idx) => (
                <div key={r.id} className="editor-round-row">
                  <div className="form-grid-3">
                    <label>
                      <span>Ano</span>
                      <input
                        type="number"
                        value={r.year}
                        onChange={(e) => {
                          const next = [...draft.rounds];
                          next[idx] = { ...r, year: Number(e.target.value) || r.year };
                          setDraft({ ...draft, rounds: next });
                        }}
                      />
                    </label>
                    <label>
                      <span>Título da Pauta {idx + 1}</span>
                      <input
                        value={r.title}
                        onChange={(e) => {
                          const next = [...draft.rounds];
                          next[idx] = { ...r, title: e.target.value };
                          setDraft({ ...draft, rounds: next });
                        }}
                      />
                    </label>
                    <label>
                      <span>Responsável</span>
                      <input
                        value={r.speaker}
                        onChange={(e) => {
                          const next = [...draft.rounds];
                          next[idx] = { ...r, speaker: e.target.value };
                          setDraft({ ...draft, rounds: next });
                        }}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <textarea
              className="json-textarea"
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              spellCheck={false}
            />
          )}
        </div>

        <div className="editor-footer">
          <button
            className="btn-outline"
            onClick={() => {
              onRestoreDefault();
              onClose();
            }}
          >
            <RotateCcw size={14} /> Restaurar template padrão
          </button>
          <div className="editor-footer-right">
            <button className="btn-outline" onClick={onClose}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleSave}>
              <Save size={14} /> Salvar e aplicar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
