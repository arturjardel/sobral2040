import { useEffect, useState } from 'react';
import { DioramaCanvas, type CameraFocus } from './scene/DioramaCanvas';
import { useSimulator } from './engine/useSimulator';
import { soundEngine } from './engine/sound';
import { TopHud } from './components/TopHud';
import { RoundDrawer } from './components/RoundDrawer';
import { CharacterStrip } from './components/CharacterStrip';
import { VetoOverlay } from './components/VetoOverlay';
import { FinalReportOverlay } from './components/FinalReportOverlay';
import { ScenarioEditorModal } from './components/ScenarioEditorModal';
import { PrintCardsModal } from './components/PrintCardsModal';

export default function App() {
  const sim = useSimulator();
  const [focus, setFocus] = useState<CameraFocus>('overview');
  const [soundOn, setSoundOn] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [vetoOpen, setVetoOpen] = useState(false);
  const [editorOpen, setEditorOpen] = useState(false);
  const [printOpen, setPrintOpen] = useState(false);

  // Atualiza foco suave da câmera conforme a pauta ativa
  useEffect(() => {
    if (sim.phase === 'final') {
      setFocus('overview');
    } else if (sim.currentRound?.focusZone) {
      setFocus(sim.currentRound.focusZone);
    }
  }, [sim.roundIndex, sim.phase, sim.currentRound]);

  // Atalhos de teclado: V (Veto) e Esc (fechar modais)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key.toLowerCase() === 'v' && sim.phase !== 'final') {
        soundEngine.veto();
        setVetoOpen(true);
      } else if (e.key === 'Escape') {
        setVetoOpen(false);
        setEditorOpen(false);
        setPrintOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sim.phase]);

  const activeYear = sim.phase === 'final' ? sim.scenario.endYear : (sim.currentRound?.year ?? sim.scenario.startYear);
  const roundLabel =
    sim.phase === 'final'
      ? `Relatório ${sim.scenario.endYear}`
      : `Pauta ${sim.roundIndex + 1} / ${sim.scenario.rounds.length}`;

  return (
    <div className="app-shell">
      <DioramaCanvas world={sim.world} focus={focus} autoRotate={sim.phase === 'final'} />

      <TopHud
        scenario={sim.scenario}
        year={activeYear}
        roundLabel={roundLabel}
        metrics={sim.metrics}
        focus={focus}
        onFocusChange={setFocus}
        soundOn={soundOn}
        onToggleSound={() => {
          soundEngine.enabled = !soundOn;
          setSoundOn(!soundOn);
        }}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
        canUndo={sim.canUndo}
        onUndo={sim.undo}
        onRestart={() => sim.restart()}
        onOpenEditor={() => setEditorOpen(true)}
        onOpenPrint={() => setPrintOpen(true)}
        onOpenVeto={() => {
          soundEngine.veto();
          setVetoOpen(true);
        }}
      />

      <RoundDrawer
        open={drawerOpen}
        scenario={sim.scenario}
        round={sim.currentRound}
        roundIndex={sim.roundIndex}
        phase={sim.phase}
        lastResolution={sim.lastResolution}
        timerRemaining={sim.timerRemaining}
        timerTotal={sim.timerTotal}
        timerRunning={sim.timerRunning}
        onStartTimer={sim.startTimer}
        onPauseTimer={sim.pauseTimer}
        onAddTimer={sim.addTimerSeconds}
        onResetTimer={sim.resetTimer}
        onChooseOption={sim.chooseOption}
        onNextRound={sim.nextRound}
      />

      {sim.phase === 'final' && (
        <FinalReportOverlay
          scenario={sim.scenario}
          ending={sim.getEnding()}
          metrics={sim.metrics}
          characters={sim.characters}
          onRestart={() => sim.restart()}
          onBack={sim.returnToLastRound}
        />
      )}

      <CharacterStrip characters={sim.scenario.characters} runtime={sim.characters} />

      <VetoOverlay
        open={vetoOpen}
        veto={sim.scenario.veto}
        onCancel={() => setVetoOpen(false)}
        onConfirm={() => {
          setVetoOpen(false);
          sim.applyVeto();
        }}
      />

      <ScenarioEditorModal
        open={editorOpen}
        scenario={sim.scenario}
        onSave={sim.updateScenario}
        onRestoreDefault={sim.restoreDefaultScenario}
        onClose={() => setEditorOpen(false)}
      />

      <PrintCardsModal
        open={printOpen}
        scenario={sim.scenario}
        onClose={() => setPrintOpen(false)}
      />
    </div>
  );
}
