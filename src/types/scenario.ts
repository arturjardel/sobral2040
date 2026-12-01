export type CardTone = 'sustainable' | 'balanced' | 'aggressive';

export interface MetricDefinition {
  id: string;
  label: string;
  shortLabel: string;
  initial: number;
  color: string;
}

export interface CharacterArchetype {
  id: string;
  name: string;
  sector: string;
  accentColor: string;
  initialHp: number;
  bio: string;
  goal: string;
}

export interface WorldState {
  waterLevel: number;       // 0..100
  industryLevel: 0 | 1 | 2; // 0: vazio, 1: eco-complexo, 2: complexo intensivo
  renewableLevel: 0 | 1 | 2 | 3;
  wasteLevel: 0 | 1 | 2;    // 0: circular, 1: padrão, 2: crítico
  greeneryLevel: 0 | 1 | 2; // 0: árido, 1: moderado, 2: denso
  gridActive: boolean;      // rede de sensores/smart grid
  heatLevel: 0 | 1 | 2;     // atmosfera e partículas de calor
  adNoise: boolean;         // ruído visual / outdoors corporativos
}

export interface RpgEvent {
  characterId: string;
  hpDelta: number;
  status: string;
  outcome: string;
}

export interface DecisionOption {
  id: string;
  tone: CardTone;
  cardLabel: string;
  title: string;
  summary: string;
  metricEffects: Record<string, number>;
  worldChanges: Partial<WorldState>;
  rpgEvents: RpgEvent[];
  analysis: string;
}

export interface RoundConfig {
  id: string;
  year: number;
  category: string;
  speaker: string;
  title: string;
  prompt: string;
  evidence: string;
  timerSeconds: number;
  focusZone: 'overview' | 'industry' | 'urban' | 'rural' | 'waste' | 'campus';
  options: DecisionOption[];
}

export interface VetoConfig {
  label: string;
  title: string;
  actor: string;
  statement: string;
  metricEffects: Record<string, number>;
  worldChanges: Partial<WorldState>;
  rpgEvents: RpgEvent[];
}

export interface EndingConfig {
  id: 'sustainable' | 'mixed' | 'collapse';
  tag: string;
  title: string;
  description: string;
  accentColor: string;
}

export interface ScenarioConfig {
  id: string;
  title: string;
  subtitle: string;
  regionName: string;
  startYear: number;
  endYear: number;
  defaultTimerSeconds: number;
  warningSeconds: number;
  metrics: MetricDefinition[];
  characters: CharacterArchetype[];
  initialWorld: WorldState;
  rounds: RoundConfig[];
  veto: VetoConfig;
  endings: {
    sustainable: EndingConfig;
    mixed: EndingConfig;
    collapse: EndingConfig;
  };
  closingQuestions: string[];
}
