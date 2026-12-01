import type { ScenarioConfig } from '../types/scenario';

/**
 * Cenário template genérico.
 * Todo texto, métrica, personagem, pauta e parâmetro 3D pode ser editado
 * livremente aqui OU diretamente pelo Editor integrado no app (e exportado em JSON).
 */
export const DEFAULT_SCENARIO: ScenarioConfig = {
  id: 'template-urbano-2040',
  title: 'Atlas 2040',
  subtitle: 'Simulação cívica de decisões tecnológicas e sustentabilidade territorial',
  regionName: 'Sobral, CE',
  startYear: 2026,
  endYear: 2040,
  defaultTimerSeconds: 120,
  warningSeconds: 15,

  metrics: [
    { id: 'economy', label: 'Economia', shortLabel: 'ECO', initial: 50, color: '#2b59c3' },
    { id: 'environment', label: 'Ecossistema', shortLabel: 'AMB', initial: 55, color: '#2d7a5f' },
    { id: 'society', label: 'Coesão Social', shortLabel: 'SOC', initial: 50, color: '#c07a28' }
  ],

  characters: [
    {
      id: 'rural',
      name: 'Produtor Rural',
      sector: 'Zona Agrícola',
      accentColor: '#3f7d58',
      initialHp: 50,
      bio: 'Atua na agricultura familiar da região semiárida e depende diretamente do equilíbrio hídrico.',
      goal: 'Preservar o acesso à água e evitar o encarecimento da energia no campo.'
    },
    {
      id: 'engineer',
      name: 'Engenheiro Jr.',
      sector: 'Polo Universitário',
      accentColor: '#2b59c3',
      initialHp: 50,
      bio: 'Recém-formado em tecnologia buscando construir carreira em inovação com responsabilidade técnica.',
      goal: 'Conciliar oportunidades profissionais qualificadas com padrões de engenharia sustentável.'
    },
    {
      id: 'technician',
      name: 'Técnico Independente',
      sector: 'Centro Comercial',
      accentColor: '#b46927',
      initialHp: 50,
      bio: 'Mantém uma oficina local de reparo e extensão da vida útil de equipamentos eletrônicos.',
      goal: 'Garantir acesso a peças, documentação técnica e combate à obsolescência.'
    },
    {
      id: 'investor',
      name: 'Investidor Local',
      sector: 'Setor Privado',
      accentColor: '#7c5cbf',
      initialHp: 50,
      bio: 'Representa o capital privado regional interessado em atrair infraestrutura e acelerar o PIB.',
      goal: 'Maximizar velocidade de retorno, liquidez e atração de grandes projetos.'
    },
    {
      id: 'creator',
      name: 'Comunicador Digital',
      sector: 'Mídia e Redes',
      accentColor: '#c2416b',
      initialHp: 50,
      bio: 'Produz conteúdo cotidiano em plataformas digitais e acompanha tendências de consumo e IA.',
      goal: 'Manter conectividade e alcance sem perder a credibilidade diante do público.'
    },
    {
      id: 'health',
      name: 'Agente de Saúde',
      sector: 'Rede Pública',
      accentColor: '#0e7490',
      initialHp: 50,
      bio: 'Monitora impactos ambientais sobre a saúde coletiva, calor urbano e descarte de resíduos.',
      goal: 'Reduzir exposição da população a contaminação e estresse climático.'
    }
  ],

  initialWorld: {
    waterLevel: 68,
    industryLevel: 0,
    renewableLevel: 1,
    wasteLevel: 1,
    greeneryLevel: 1,
    gridActive: false,
    heatLevel: 0,
    adNoise: false
  },

  rounds: [
    {
      id: 'r1',
      year: 2026,
      category: 'Infraestrutura',
      speaker: 'Especialista Técnico',
      title: 'Instalação de Infraestrutura de Dados',
      prompt:
        'Um consórcio internacional propõe instalar um complexo de processamento de dados na região. O projeto promete receita e empregos, mas demanda alta carga elétrica e refrigeração constante.',
      evidence:
        'Projeções da IEA indicam que o consumo elétrico global de data centers pode quase dobrar até 2030, ampliando pressões hídricas em áreas de estiagem.',
      timerSeconds: 120,
      focusZone: 'industry',
      options: [
        {
          id: 'r1-a',
          tone: 'sustainable',
          cardLabel: 'Cartão A',
          title: 'Condicionar à autoprodução limpa e reúso fechado',
          summary: 'Aprova a obra apenas com ciclo fechado de água e energia renovável dedicada, postergando a entrega.',
          metricEffects: { economy: 5, environment: 15, society: 15 },
          worldChanges: { industryLevel: 1, waterLevel: 78, renewableLevel: 2, greeneryLevel: 2, heatLevel: 0 },
          rpgEvents: [
            { characterId: 'rural', hpDelta: 10, status: 'Estável', outcome: 'Reservatórios preservados garantem regularidade na safra.' },
            { characterId: 'engineer', hpDelta: 10, status: 'Pesquisa', outcome: 'Parcerias locais abrem frente de inovação em eficiência térmica.' },
            { characterId: 'investor', hpDelta: -10, status: 'Cauteloso', outcome: 'Retorno financeiro adiado devido ao maior prazo de licenciamento.' }
          ],
          analysis: 'Infraestrutura digital pode coexistir com segurança hídrica quando o custo ambiental entra no projeto desde o início.'
        },
        {
          id: 'r1-b',
          tone: 'balanced',
          cardLabel: 'Cartão B',
          title: 'Aprovação faseada com metas progressivas',
          summary: 'Libera a primeira etapa rapidamente e adia o sistema avançado de reaproveitamento hídrico para a fase seguinte.',
          metricEffects: { economy: 15, environment: -10, society: 0 },
          worldChanges: { industryLevel: 1, waterLevel: 48, renewableLevel: 2, heatLevel: 1 },
          rpgEvents: [
            { characterId: 'investor', hpDelta: 10, status: 'Em alta', outcome: 'Obras aquecem serviços locais no curto prazo.' },
            { characterId: 'rural', hpDelta: -15, status: 'Pressionado', outcome: 'Períodos de estiagem exigem rodízio no abastecimento.' }
          ],
          analysis: 'Adiar salvaguardas técnicas tende a concentrar conflitos de uso do recurso nos anos mais secos.'
        },
        {
          id: 'r1-c',
          tone: 'aggressive',
          cardLabel: 'Cartão C',
          title: 'Licenciamento acelerado sem restrições hídricas',
          summary: 'Prioriza atração imediata de capital e redução máxima de exigências ambientais.',
          metricEffects: { economy: 25, environment: -25, society: -15 },
          worldChanges: { industryLevel: 2, waterLevel: 22, heatLevel: 2 },
          rpgEvents: [
            { characterId: 'investor', hpDelta: 20, status: 'Expansão', outcome: 'Valorização imobiliária e entrada rápida de capital.' },
            { characterId: 'rural', hpDelta: -30, status: 'Crise Hídrica', outcome: 'Racionamento severo compromete produção agrícola.' },
            { characterId: 'health', hpDelta: -15, status: 'Sobrecarregado', outcome: 'Aumento de calor local e baixa disponibilidade de água.' }
          ],
          analysis: 'O ganho econômico imediato transfere passivos ambientais críticos para populações vulneráveis.'
        }
      ]
    },
    {
      id: 'r2',
      year: 2029,
      category: 'Governança & Discurso',
      speaker: 'Representação Corporativa',
      title: 'Transparência Ambiental vs. Marketing Verde',
      prompt:
        'Campanhas publicitárias promovem a operação como totalmente sustentável, mas relatórios independentes apontam divergências entre o discurso e as emissões reais.',
      evidence:
        'Sem auditoria pública e indicadores verificáveis, narrativas de sustentabilidade frequentemente operam como greenwashing.',
      timerSeconds: 120,
      focusZone: 'urban',
      options: [
        {
          id: 'r2-a',
          tone: 'sustainable',
          cardLabel: 'Cartão A',
          title: 'Auditoria independente e dados abertos obrigatórios',
          summary: 'Exige publicação periódica de consumo real de água, energia e emissões com sanções para publicidade enganosa.',
          metricEffects: { economy: -5, environment: 15, society: 20 },
          worldChanges: { adNoise: false, greeneryLevel: 2 },
          rpgEvents: [
            { characterId: 'creator', hpDelta: 10, status: 'Credível', outcome: 'Público passa a valorizar comunicação baseada em evidências.' },
            { characterId: 'engineer', hpDelta: 10, status: 'Auditor', outcome: 'Dados abertos permitem monitoramento independente.' }
          ],
          analysis: 'Métricas abertas reduzem a assimetria de informação entre empresas, poder público e cidadãos.'
        },
        {
          id: 'r2-b',
          tone: 'balanced',
          cardLabel: 'Cartão B',
          title: 'Selos voluntários definidos pelo setor',
          summary: 'Adota compromissos declaratórios sem fiscalização externa vinculante.',
          metricEffects: { economy: 10, environment: -10, society: -5 },
          worldChanges: { adNoise: true },
          rpgEvents: [
            { characterId: 'creator', hpDelta: -5, status: 'Questionado', outcome: 'Audiência demonstra ceticismo diante de selos sem auditoria.' }
          ],
          analysis: 'Compromissos sem verificação independente raramente alteram incentivos estruturais.'
        },
        {
          id: 'r2-c',
          tone: 'aggressive',
          cardLabel: 'Cartão C',
          title: 'Desregulamentação da comunicação corporativa',
          summary: 'Mantém liberdade plena de campanhas e modelos baseados em engajamento e hiperconsumo.',
          metricEffects: { economy: 20, environment: -20, society: -20 },
          worldChanges: { adNoise: true, heatLevel: 2 },
          rpgEvents: [
            { characterId: 'investor', hpDelta: 15, status: 'Lucro Alto', outcome: 'Campanhas impulsionam consumo e receitas trimestrais.' },
            { characterId: 'creator', hpDelta: -15, status: 'Desgastado', outcome: 'Perda de confiança ao associar imagem a práticas contestadas.' }
          ],
          analysis: 'Quando a narrativa substitui a métrica, a tomada de decisão coletiva perde lastro empírico.'
        }
      ]
    },
    {
      id: 'r3',
      year: 2032,
      category: 'Consumo Computacional',
      speaker: 'Comunicação Digital',
      title: 'Escala de IA e Eficiência de Uso',
      prompt:
        'A adoção massiva de modelos generativos em tarefas cotidianas multiplica picos de processamento em nuvem. Como orientar a adoção de IA em serviços locais?',
      evidence:
        'O custo cumulativo de inferência em larga escala cresce rapidamente; modelos compactos e processamento local reduzem significativamente o consumo por tarefa.',
      timerSeconds: 120,
      focusZone: 'campus',
      options: [
        {
          id: 'r3-a',
          tone: 'sustainable',
          cardLabel: 'Cartão A',
          title: 'Modelos enxutos e arquitetura orientada à eficiência',
          summary: 'Prioriza modelos especializados de menor porte, execução local e transparência energética.',
          metricEffects: { economy: 10, environment: 15, society: 15 },
          worldChanges: { renewableLevel: 3, heatLevel: 0 },
          rpgEvents: [
            { characterId: 'engineer', hpDelta: 15, status: 'Referência', outcome: 'Equipes locais se destacam em otimização de sistemas.' },
            { characterId: 'rural', hpDelta: 10, status: 'Assistido', outcome: 'Ferramentas leves auxiliam o manejo hídrico no campo.' }
          ],
          analysis: 'Escolher a complexidade proporcional ao problema reduz desperdício energético sem abrir mão de inovação.'
        },
        {
          id: 'r3-b',
          tone: 'balanced',
          cardLabel: 'Cartão B',
          title: 'Campanhas de conscientização individual',
          summary: 'Mantém a arquitetura atual e delega a redução de uso exclusivamente ao comportamento do usuário.',
          metricEffects: { economy: 5, environment: -5, society: -5 },
          worldChanges: { heatLevel: 1 },
          rpgEvents: [
            { characterId: 'creator', hpDelta: 0, status: 'Estável', outcome: 'Engajamento oscila sem mudança efetiva na infraestrutura.' }
          ],
          analysis: 'Conscientização individual é relevante, mas tem alcance limitado frente a escolhas de arquitetura.'
        },
        {
          id: 'r3-c',
          tone: 'aggressive',
          cardLabel: 'Cartão C',
          title: 'Expansão irrestrita de modelos pesados em nuvem',
          summary: 'Substitui fluxos simples por chamadas contínuas a grandes modelos remotos em todos os serviços.',
          metricEffects: { economy: 10, environment: -20, society: -10 },
          worldChanges: { industryLevel: 2, waterLevel: 32, heatLevel: 2 },
          rpgEvents: [
            { characterId: 'rural', hpDelta: -15, status: 'Tarifa Alta', outcome: 'Picos de demanda pressionam o custo da energia.' },
            { characterId: 'engineer', hpDelta: -10, status: 'Limitado', outcome: 'Hype substitui decisões técnicas fundamentadas.' }
          ],
          analysis: 'O excesso de capacidade computacional sem critério eleva custos operacionais e pegada de carbono.'
        }
      ]
    },
    {
      id: 'r4',
      year: 2035,
      category: 'Ciclo de Vida & Hardware',
      speaker: 'Análise Crítica',
      title: 'Obsolescência e Gestão de Resíduos Eletrônicos',
      prompt:
        'A renovação acelerada de dispositivos amplia o descarte irregular. Como estruturar a resposta territorial à cadeia de resíduos eletrônicos?',
      evidence:
        'O Global E-waste Monitor (ONU, 2024) registra 62 milhões de toneladas anuais no mundo e índice de reciclagem formal próximo de 3% no Brasil.',
      timerSeconds: 120,
      focusZone: 'waste',
      options: [
        {
          id: 'r4-a',
          tone: 'sustainable',
          cardLabel: 'Cartão A',
          title: 'Logística reversa e mineração urbana',
          summary: 'Implanta pontos fixos de coleta, recondicionamento de equipamentos e recuperação segura de materiais.',
          metricEffects: { economy: 10, environment: 20, society: 20 },
          worldChanges: { wasteLevel: 0, greeneryLevel: 2 },
          rpgEvents: [
            { characterId: 'health', hpDelta: 20, status: 'Protegido', outcome: 'Queda na contaminação do solo por metais pesados.' },
            { characterId: 'technician', hpDelta: 15, status: 'Fortalecido', outcome: 'Rede local de recondicionamento gera nova demanda.' }
          ],
          analysis: 'Economia circular reduz extração mineral primária e transforma passivo ambiental em valor local.'
        },
        {
          id: 'r4-b',
          tone: 'balanced',
          cardLabel: 'Cartão B',
          title: 'Ações pontuais de recolhimento anual',
          summary: 'Realiza campanhas esporádicas sem obrigar fabricantes a sustentar a cadeia reversa.',
          metricEffects: { economy: 0, environment: -5, society: 0 },
          worldChanges: { wasteLevel: 1 },
          rpgEvents: [
            { characterId: 'health', hpDelta: -10, status: 'Em alerta', outcome: 'Volume descartado supera a capacidade das campanhas.' }
          ],
          analysis: 'Sem fluxo contínuo e responsabilidade compartilhada, a maior parte dos resíduos segue sem tratamento.'
        },
        {
          id: 'r4-c',
          tone: 'aggressive',
          cardLabel: 'Cartão C',
          title: 'Manter ciclo descartável de troca rápida',
          summary: 'Mantém barreiras ao conserto e descarte sem rastreabilidade para estimular vendas contínuas.',
          metricEffects: { economy: 15, environment: -25, society: -20 },
          worldChanges: { wasteLevel: 2, heatLevel: 2 },
          rpgEvents: [
            { characterId: 'technician', hpDelta: -35, status: 'Inviabilizado', outcome: 'Bloqueios de peças e componentes selados fecham oficinas.' },
            { characterId: 'health', hpDelta: -30, status: 'Crítico', outcome: 'Acúmulo de resíduos tóxicos eleva riscos sanitários.' }
          ],
          analysis: 'A obsolescência estrutural sustenta vendas no curto prazo às custas de degradação ambiental persistente.'
        }
      ]
    },
    {
      id: 'r5',
      year: 2038,
      category: 'Engenharia & Regulação',
      speaker: 'Engenharia Sustentável',
      title: 'Pacto Tecnológico para 2040',
      prompt:
        'Na rodada decisiva, o comitê define o marco que integrará software sustentável, monitoramento ambiental e regulação do ciclo de vida dos produtos.',
      evidence:
        'Padrões como o Software Carbon Intensity (GSF) aliados a marcos de Direito ao Reparo e redes inteligentes ampliam a durabilidade de sistemas.',
      timerSeconds: 120,
      focusZone: 'overview',
      options: [
        {
          id: 'r5-a',
          tone: 'sustainable',
          cardLabel: 'Cartão A',
          title: 'Green Software + Direito ao Reparo + Rede Inteligente',
          summary: 'Combina eficiência de código, sensores ambientais conectados à energia solar e marco legal de reparabilidade.',
          metricEffects: { economy: 15, environment: 25, society: 25 },
          worldChanges: { gridActive: true, renewableLevel: 3, waterLevel: 88, greeneryLevel: 2, wasteLevel: 0, heatLevel: 0, adNoise: false },
          rpgEvents: [
            { characterId: 'technician', hpDelta: 25, status: 'Próspero', outcome: 'Direito ao reparo reativa o ecossistema de manutenção.' },
            { characterId: 'rural', hpDelta: 20, status: 'Resiliente', outcome: 'Sensores e bombeamento solar reduzem perdas hídricas.' },
            { characterId: 'engineer', hpDelta: 20, status: 'Liderança', outcome: 'Engenharia sustentável consolida novo mercado regional.' }
          ],
          analysis: 'A convergência entre design técnico eficiente, regulação e participação social torna a sustentabilidade viável.'
        },
        {
          id: 'r5-b',
          tone: 'balanced',
          cardLabel: 'Cartão B',
          title: 'Apenas diretrizes técnicas voluntárias',
          summary: 'Incentiva boas práticas de código sem alterações regulatórias ou proteção ao reparo.',
          metricEffects: { economy: 10, environment: 5, society: 0 },
          worldChanges: { gridActive: true, renewableLevel: 2 },
          rpgEvents: [
            { characterId: 'engineer', hpDelta: 10, status: 'Avanço Parcial', outcome: 'Eficiência melhora, mas assimetrias de mercado permanecem.' }
          ],
          analysis: 'Boas práticas técnicas avançam mais quando respaldadas por regras claras de governança.'
        },
        {
          id: 'r5-c',
          tone: 'aggressive',
          cardLabel: 'Cartão C',
          title: 'Manter trajetória sem intervenção',
          summary: 'Preserva o cenário atual sem metas de eficiência de software, sensores ou legislação de reparo.',
          metricEffects: { economy: 5, environment: -20, society: -20 },
          worldChanges: { heatLevel: 2, wasteLevel: 2, waterLevel: 20 },
          rpgEvents: [
            { characterId: 'health', hpDelta: -25, status: 'Colapso', outcome: 'Estresse térmico e resíduos pressionam toda a rede pública.' },
            { characterId: 'investor', hpDelta: -15, status: 'Instável', outcome: 'Crise de recursos compromete a própria previsibilidade econômica.' }
          ],
          analysis: 'Sem correção de rota, a degradação ambiental compromete também a sustentabilidade econômica.'
        }
      ]
    }
  ],

  veto: {
    label: 'Intervenção de Poder Assimétrico',
    title: 'Veto Corporativo — Voto x50',
    actor: 'Representação do Capital / Lobby',
    statement:
      'Decisões locais não superam o peso do capital investido. Sem liberação imediata, o aporte migra para outra região. Voto majoritário aplicado.',
    metricEffects: { economy: 20, environment: -25, society: -25 },
    worldChanges: { industryLevel: 2, waterLevel: 24, adNoise: true, heatLevel: 2 },
    rpgEvents: [
      { characterId: 'investor', hpDelta: 15, status: 'Favorecido', outcome: 'Veto destrava expansão imediata sem contrapartidas.' },
      { characterId: 'rural', hpDelta: -25, status: 'Prejudicado', outcome: 'Decisão coletiva ignorada agrava insegurança hídrica.' },
      { characterId: 'engineer', hpDelta: -15, status: 'Em conflito', outcome: 'Evidencia a dimensão política das escolhas tecnológicas.' }
    ]
  },

  endings: {
    sustainable: {
      id: 'sustainable',
      tag: 'Cenário 2040 • Equilíbrio Sistêmico',
      title: 'Território Regenerativo',
      description:
        'A combinação de engenharia eficiente, regulação transparente e participação coletiva manteve inovação ativa com segurança hídrica e justiça socioambiental.',
      accentColor: '#2d7a5f'
    },
    mixed: {
      id: 'mixed',
      tag: 'Cenário 2040 • Transição Incompleta',
      title: 'Progresso sob Tensão',
      description:
        'O crescimento tecnológico avançou, mas concessões parciais deixaram vulnerabilidades hídricas e de resíduos ainda abertas. O equilíbrio segue em disputa.',
      accentColor: '#c07a28'
    },
    collapse: {
      id: 'collapse',
      tag: 'Cenário 2040 • Limite Ultrapassado',
      title: 'Colapso Socioambiental',
      description:
        'A priorização exclusiva de velocidade e retorno imediato degradou recursos essenciais e aprofundou desigualdades, comprometendo o próprio ecossistema tecnológico.',
      accentColor: '#b83232'
    }
  },

  closingQuestions: [
    'O cenário construído até 2040 atende aos interesses de todos os personagens ou concentrou benefícios em poucos?',
    'Qual decisão desta simulação teve o maior efeito cascata sobre o território?',
    'Que combinação entre engenharia, regulação e participação social seria necessária para reverter cenários críticos?'
  ]
};
