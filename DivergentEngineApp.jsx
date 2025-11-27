import React, { useState, useRef, useCallback, Component } from 'react';

// ============================================================================
// ERROR BOUNDARY
// ============================================================================
class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { hasError: false }; }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) {
      return (
        <div className="h-screen bg-[#1e1e1e] text-white flex items-center justify-center">
          <button onClick={() => window.location.reload()} className="px-4 py-2 bg-yellow-400 text-black rounded">Reload</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ============================================================================
// DATA
// ============================================================================
const ANALYSIS_TYPES = {
  system_map: { name: "System Map", icon: "🗺️", desc: "Actors, relationships, tensions" },
  jobs_to_be_done: { name: "Jobs To Be Done", icon: "🎯", desc: "Functional, emotional, social jobs" },
  user_journey: { name: "User Journey", icon: "🚶", desc: "Stages, touchpoints, emotions" },
  pain_gain: { name: "Pain/Gain Map", icon: "⚖️", desc: "Current pains vs desired gains" },
  forces: { name: "Force Analysis", icon: "🧲", desc: "Push/pull forces, barriers, enablers" },
  stakeholder: { name: "Stakeholder Map", icon: "👥", desc: "Players, interests, influence" },
};

const METHODS = {
  first_principles: { name: "First Principles", icon: "🔬" },
  inversion: { name: "Inversion", icon: "🔄" },
  analogical: { name: "Analogical", icon: "🌿" },
  constraint: { name: "Constraint", icon: "🔒" },
  pre_mortem: { name: "Pre-Mortem", icon: "💀" },
  red_team: { name: "Red Team", icon: "🎯" },
  scamper: { name: "SCAMPER", icon: "♻️" },
  fusion: { name: "Fusion", icon: "🔀" },
  persona: { name: "Persona", icon: "🎭" },
  temporal: { name: "Temporal", icon: "⏱️" },
  scale: { name: "Scale", icon: "📈" },
  network: { name: "Network", icon: "🕸️" },
  friction: { name: "Friction", icon: "🐌" },
  loop: { name: "Loop", icon: "♾️" },
};

const METAPHORS = {
  spatial: { name: "Spatial", icon: "🏛️" },
  mechanical: { name: "Mechanical", icon: "⚙️" },
  temporal: { name: "Temporal", icon: "⏰" },
  social: { name: "Social", icon: "👥" },
  game: { name: "Game", icon: "🎮" },
  craft: { name: "Craft", icon: "🔨" },
  media: { name: "Media", icon: "📺" },
  body: { name: "Body", icon: "🫀" },
  economic: { name: "Economic", icon: "📊" },
  ritual: { name: "Ritual", icon: "🕯️" },
};

const DESIGNERS = {
  systems_architect: { 
    name: "Systems Architect", 
    examples: "Paul Rand, Dieter Rams, Massimo Vignelli",
    modifier: "structural, rationalist UI; invisible grid; disciplined hierarchy; modular components; clarity-first interactions"
  },
  minimalist_purist: { 
    name: "Minimalist Purist", 
    examples: "Jony Ive, Kenya Hara, Naoto Fukasawa",
    modifier: "quiet functionalism; reduced visual noise; monochrome palette; ultra-refined typography; calm transitions"
  },
  humanistic_storyteller: { 
    name: "Humanistic Storyteller", 
    examples: "Charles & Ray Eames, Paula Scher, Tibor Kalman",
    modifier: "expressive visual voice; handcrafted feeling; unexpected typographic play; narrative layering; human warmth"
  },
  industrial_pragmatist: { 
    name: "Industrial Pragmatist", 
    examples: "Raymond Loewy, Norman Bel Geddes, Marc Newson",
    modifier: "mechanical precision; functional austerity; utilitarian color coding; robust component geometry"
  },
  brutalist_rebel: { 
    name: "Brutalist Rebel", 
    examples: "Peter Saville, Soviet constructivism",
    modifier: "raw typographic weight; unpolished layout; honest markup; confrontational geometry; high-contrast design"
  },
  elegant_classicist: { 
    name: "Elegant Classicist", 
    examples: "Herb Lubalin, Louise Fili, Swiss Modernists",
    modifier: "serif-driven elegance; golden ratio proportions; Swiss precision grids; warm neutrals; typography as UI spine"
  },
  maximalist_ecstatic: { 
    name: "Maximalist Ecstatic", 
    examples: "David Carson, Push Pin Studios, Y2K revivalists",
    modifier: "bold color explosions; dense layering; experimental type; irregular composition; high-energy interactions"
  },
  future_technologist: { 
    name: "Future-Technologist", 
    examples: "Syd Mead, Nendo, sci-fi UI lineage",
    modifier: "speculative interfaces; volumetric light; holographic components; smooth parametric curves; cinematic motion"
  },
  pattern_researcher: { 
    name: "Pattern Researcher", 
    examples: "Christopher Alexander, IDEO, Don Norman",
    modifier: "human-centered heuristics; cognitively frictionless affordances; emotionally aware microinteractions"
  },
  post_digital_collagist: { 
    name: "Post-Digital Collagist", 
    examples: "Rafaël Rozendaal, glitch artists, internet-native",
    modifier: "internet vernacular; glitch artifacts; sampled textures; bold gradient noise; kinetic playful UI patterns"
  },
  computational_formalist: { 
    name: "Computational Formalist", 
    examples: "Karl Gerstner, Ben Fry, Casey Reas",
    modifier: "parametric layout logic; procedural patterning; data-informed geometry; algorithmic balance"
  },
  ecological_materialist: { 
    name: "Ecological Materialist", 
    examples: "Enzo Mari, Dunne & Raby, biodesign",
    modifier: "natural textures; low-saturation palettes; asymmetrical flows; humane pacing; biomimetic interactions"
  },
  pop_optimist: { 
    name: "Pop-Optimist", 
    examples: "Otl Aicher, Memphis, Google Material",
    modifier: "geometric friendliness; optimistic color; rounded components; playful motion"
  },
  cinematic_director: { 
    name: "Cinematic Director", 
    examples: "Kyle Cooper, Apple marketing",
    modifier: "cinematic depth; dramatic gradients; choreographed transitions; visual storytelling beats"
  },
  mythmaker: { 
    name: "Mythmaker", 
    examples: "Miyazaki, Moebius, Wes Anderson",
    modifier: "consistent micro-universe logic; quirky geometry; narrative color arcs; tactile visual metaphors"
  },
};

// ============================================================================
// API
// ============================================================================
const callClaude = async (prompt, signal) => {
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 4000, messages: [{ role: "user", content: prompt }] }),
    signal
  });
  if (!res.ok) throw new Error(`API ${res.status}`);
  const data = await res.json();
  return data.content?.[0]?.text || '';
};

const parse = (text) => {
  try { return JSON.parse(text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()); }
  catch { return null; }
};

// ============================================================================
// ICONS
// ============================================================================
const Icons = {
  cursor: <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M4 4l7 17 2.5-7.5L21 11 4 4z"/></svg>,
  hand: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M18 11V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2 2 2 0 0 0-2 2v6M10 10.5V6a2 2 0 0 0-2-2 2 2 0 0 0-2 2v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15"/></svg>,
  undo: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M3 7v6h6M3 13c0-4.97 4.03-9 9-9s9 4.03 9 9-4.03 9-9 9a9 9 0 0 1-6.36-2.64"/></svg>,
  redo: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M21 7v6h-6M21 13c0-4.97-4.03-9-9-9S3 8.03 3 13s4.03 9 9 9a9 9 0 0 0 6.36-2.64"/></svg>,
  play: <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M8 5v14l11-7z"/></svg>,
  download: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>,
  // Node icons
  problem: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg>,
  analyze: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 20V10M18 20V4M6 20v-4"/></svg>,
  analysis: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
  methods: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  concept: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/><circle cx="12" cy="12" r="4"/></svg>,
  metaphorTypes: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>,
  metaphors: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
  designerTypes: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 19l7-7 3 3-7 7-3-3z"/><path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="M2 2l7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>,
  prompts: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
  evaluator: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  marketResearch: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/></svg>,
};

// ============================================================================
// MAIN CANVAS
// ============================================================================
function DivergentCanvasInner() {
  const canvasRef = useRef(null);
  const [tool, setTool] = useState('cursor');
  const [zoom, setZoom] = useState(80);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  // Node positions - fit on screen
  const [nodes, setNodes] = useState({
    problem: { x: 340, y: 40, w: 240, h: 140 },
    analyze: { x: 60, y: 220, w: 180, h: 120 },
    analysisOutput: { x: 260, y: 220, w: 220, h: 120 },
    marketResearch: { x: 500, y: 220, w: 220, h: 120 },
    methods: { x: 60, y: 380, w: 180, h: 120 },
    concept: { x: 260, y: 380, w: 240, h: 120 },
    metaphorTypes: { x: 60, y: 540, w: 180, h: 120 },
    metaphors: { x: 260, y: 540, w: 220, h: 120 },
    designerTypes: { x: 500, y: 380, w: 220, h: 120 },
    prompts: { x: 500, y: 540, w: 240, h: 120 },
    evaluator: { x: 500, y: 700, w: 240, h: 140 },
  });

  // Data state
  const [problem, setProblem] = useState("");
  const [analysisTypes, setAnalysisTypes] = useState([]);
  const [analysisOpen, setAnalysisOpen] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [marketResearch, setMarketResearch] = useState(null);
  const [methods, setMethods] = useState([]);
  const [methodsOpen, setMethodsOpen] = useState(false);
  const [concept, setConcept] = useState(null);
  const [metaphorTypes, setMetaphorTypes] = useState([]);
  const [metaphorsOpen, setMetaphorsOpen] = useState(false);
  const [designerTypes, setDesignerTypes] = useState([]);
  const [designersOpen, setDesignersOpen] = useState(false);
  const [metaphors, setMetaphors] = useState([]);
  const [uiPrompts, setUiPrompts] = useState([]);
  const [evaluation, setEvaluation] = useState([]);
  const [running, setRunning] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const abortRef = useRef(null);

  // Initialize random selections
  React.useEffect(() => {
    const shuffle = (obj, n) => Object.keys(obj).sort(() => Math.random() - 0.5).slice(0, n);
    setAnalysisTypes(shuffle(ANALYSIS_TYPES, 2));
    setMethods(shuffle(METHODS, 2));
    setMetaphorTypes(shuffle(METAPHORS, 3));
    setDesignerTypes(shuffle(DESIGNERS, 2));
  }, []);

  // Pan handling
  const handleCanvasMouseDown = (e) => {
    // Close dropdowns when clicking on canvas
    setAnalysisOpen(false);
    setMethodsOpen(false);
    setMetaphorsOpen(false);
    setDesignersOpen(false);
    // Deselect node when clicking on canvas background
    if (e.target === e.currentTarget || e.target.classList.contains('canvas-bg')) {
      setSelectedNode(null);
    }
    
    if (tool === 'hand' || e.button === 1) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    }
  };

  const handleMouseMove = useCallback((e) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
    } else if (dragging) {
      const scale = zoom / 100;
      setNodes(prev => ({
        ...prev,
        [dragging]: {
          ...prev[dragging],
          x: (e.clientX - dragOffset.x - pan.x) / scale,
          y: (e.clientY - dragOffset.y - pan.y) / scale,
        }
      }));
    }
  }, [isPanning, panStart, dragging, dragOffset, pan, zoom]);

  const handleMouseUp = () => {
    setIsPanning(false);
    setDragging(null);
  };

  const startDrag = (e, id) => {
    if (tool !== 'cursor') return;
    e.stopPropagation();
    setSelectedNode(id);
    const scale = zoom / 100;
    setDragging(id);
    setDragOffset({
      x: e.clientX - (nodes[id].x * scale + pan.x),
      y: e.clientY - (nodes[id].y * scale + pan.y)
    });
  };

  const selectNode = (e, id) => {
    e.stopPropagation();
    setSelectedNode(id);
  };

  // API calls
  const runFlow = async () => {
    if (!problem.trim()) return;
    abortRef.current = new AbortController();
    const signal = abortRef.current.signal;

    try {
      // Analysis and Market Research run in parallel
      setRunning('analysis');
      const analysisTypesList = analysisTypes.map(t => ANALYSIS_TYPES[t]?.name).join(', ');
      const analysisPrompts = {
        system_map: 'Identify: actors (4-6), relationships, tensions (2-3)',
        jobs_to_be_done: 'Identify: functional jobs (2-3), emotional jobs (2-3), social jobs (2-3)',
        user_journey: 'Identify: stages (4-5), touchpoints, pain points',
        pain_gain: 'Identify: pains (4-5), gains (4-5)',
        forces: 'Identify: push forces (3-4), pull forces (3-4), barriers (3-4)',
        stakeholder: 'Identify: stakeholders (4-6), their goals, influence levels',
      };
      const selectedPrompts = analysisTypes.map(t => `${ANALYSIS_TYPES[t]?.name}: ${analysisPrompts[t]}`).join('\n');
      
      // Run both in parallel
      const [analysisResp, marketResp] = await Promise.all([
        callClaude(`Analyze: "${problem}"

METHODOLOGY-SPECIFIC ANALYSIS:
${selectedPrompts}

ALSO INCLUDE (for every analysis):
- Success Criteria: 3-4 measurable indicators of success
- Requirements: 3-4 key requirements/needs that must be addressed
- Tensions: 2-3 fundamental tensions or tradeoffs in this space
- Constraints: 2-3 real-world constraints to consider

Output JSON: {
  "problem": "restated problem",
  "domain": "domain/category",
  "analyses": {${analysisTypes.map(t => `"${t}":{}`).join(',')}},
  "successCriteria": ["criterion1", "criterion2", "criterion3"],
  "requirements": ["req1", "req2", "req3"],
  "tensions": ["tension1", "tension2"],
  "constraints": ["constraint1", "constraint2"],
  "keySummary": "2-3 sentence synthesis"
}`, signal),
        callClaude(`Market Research for: "${problem}"

Analyze the market landscape for solutions to this problem. Include:

1. EXISTING SOLUTIONS: 3-4 current products/approaches that address this problem
2. MARKET GAPS: 2-3 unmet needs or underserved segments
3. COMPETITIVE ADVANTAGES: 2-3 potential differentiators for a new solution
4. TARGET SEGMENTS: 2-3 most promising user segments with characteristics
5. MARKET TRENDS: 2-3 relevant trends affecting this space

Output JSON: {
  "existingSolutions": [{"name": "solution", "approach": "how it works", "weakness": "limitation"}],
  "marketGaps": ["gap1", "gap2"],
  "competitiveAdvantages": ["advantage1", "advantage2"],
  "targetSegments": [{"segment": "name", "characteristics": "traits", "size": "estimate"}],
  "trends": ["trend1", "trend2"],
  "marketSummary": "2-3 sentence synthesis of market opportunity"
}`, signal)
      ]);

      const ana = parse(analysisResp);
      if (!ana) throw new Error('Analysis parse failed');
      setAnalysis(ana);

      const mkt = parse(marketResp);
      if (!mkt) throw new Error('Market research parse failed');
      setMarketResearch(mkt);

      // Concept - now uses both analysis and market research
      setRunning('concept');
      const methodNames = methods.map(m => METHODS[m]?.name).join(' + ');
      const conResp = await callClaude(`Create a product concept using ${methodNames} methodology for: ${ana.problem}

ANALYSIS INSIGHTS: ${ana.keySummary}
SUCCESS CRITERIA: ${ana.successCriteria?.join(', ')}
REQUIREMENTS: ${ana.requirements?.join(', ')}

MARKET INSIGHTS: ${mkt.marketSummary}
MARKET GAPS: ${mkt.marketGaps?.join(', ')}
COMPETITIVE ADVANTAGES TO LEVERAGE: ${mkt.competitiveAdvantages?.join(', ')}

${methods.length > 1 ? 'SYNTHESIZE methods into one cohesive concept.' : ''}

Create a concept with SPECIFIC FUNCTIONAL REQUIREMENTS - what features and capabilities must the product have?

Output JSON: {
  "concept": "product name",
  "tagline": "one-line description",
  "mechanism": "how it works at a high level",
  "synthesis": "how methods were combined",
  "marketFit": "how it addresses market gaps",
  "coreFeatures": [
    {"feature": "feature name", "description": "what it does", "userBenefit": "why users need it"},
    {"feature": "feature name", "description": "what it does", "userBenefit": "why users need it"},
    {"feature": "feature name", "description": "what it does", "userBenefit": "why users need it"}
  ],
  "userFlows": [
    {"flow": "key user flow name", "steps": ["step1", "step2", "step3"]},
    {"flow": "key user flow name", "steps": ["step1", "step2", "step3"]}
  ],
  "dataRequirements": ["what data the product needs to collect/use"],
  "technicalConsiderations": ["key technical aspects to consider"]
}`, signal);
      const con = parse(conResp);
      if (!con) throw new Error('Parse failed');
      setConcept(con);

      // Metaphors
      setRunning('metaphors');
      const cats = metaphorTypes.map(m => METAPHORS[m]?.name).join(', ');
      const metResp = await callClaude(`Create UI metaphors for "${con.concept}" using: ${cats}\nOutput JSON: {"metaphors":[{"category":"cat","name":"name","element":"UI element"}]}`, signal);
      const met = parse(metResp);
      if (!met?.metaphors) throw new Error('Parse failed');
      setMetaphors(met.metaphors);

      // UI Prompts - one per metaphor type selected, with designer archetype
      setRunning('prompts');
      setUiPrompts([]);
      const generatedPrompts = [];
      const featuresStr = con.coreFeatures?.map(f => f.feature).join(', ') || '';
      const flowsStr = con.userFlows?.map(f => f.flow).join(', ') || '';
      
      // Get designer modifiers
      const designerModifiers = designerTypes.map(d => DESIGNERS[d]).filter(Boolean);
      const designerStr = designerModifiers.map(d => `${d.name}: ${d.modifier}`).join('\n');
      
      for (const m of met.metaphors) {
        if (signal.aborted) break;
        
        // Cycle through designer types for variety
        const designerIdx = met.metaphors.indexOf(m) % designerModifiers.length;
        const designer = designerModifiers[designerIdx] || designerModifiers[0];
        
        const pResp = await callClaude(`Create a detailed UI generation prompt for ${con.concept} using the ${m.name} metaphor (${m.category}).

PRODUCT CONTEXT:
- Tagline: ${con.tagline}
- Mechanism: ${con.mechanism}

REQUIRED FEATURES TO INCLUDE:
${con.coreFeatures?.map(f => `- ${f.feature}: ${f.description}`).join('\n') || 'None specified'}

KEY USER FLOWS TO SUPPORT:
${con.userFlows?.map(f => `- ${f.flow}: ${f.steps?.join(' → ')}`).join('\n') || 'None specified'}

METAPHOR ELEMENT: ${m.element}

DESIGNER ARCHETYPE: ${designer?.name || 'Minimalist Purist'}
Style Directive: ${designer?.modifier || 'quiet functionalism; reduced visual noise'}
Think: ${designer?.examples || 'Jony Ive, Kenya Hara'}

Apply this designer's aesthetic sensibility throughout the UI. The archetype should influence:
- Layout structure and grid
- Typography choices and hierarchy
- Color palette and contrast
- Component shapes and spacing
- Interaction patterns and motion
- Overall visual rhythm and density

Create a comprehensive UI prompt that:
1. Uses the ${m.name} metaphor consistently throughout
2. Applies the ${designer?.name || 'Minimalist'} aesthetic rigorously
3. Includes ALL required features
4. Supports the key user flows
5. Is specific enough to generate a working UI

Output JSON: {
  "title": "descriptive title for this UI direction",
  "designerArchetype": "${designer?.name || 'Minimalist Purist'}",
  "prompt": "detailed, specific UI generation prompt (200+ words) that includes layout, components, interactions, how the metaphor manifests, AND how the designer archetype shapes every visual decision",
  "flow": ["onboarding step", "core action", "feedback/result"],
  "keyScreens": ["screen 1 description", "screen 2 description", "screen 3 description"],
  "featureMapping": {"feature name": "how it appears in UI"},
  "styleNotes": "specific notes on how the designer archetype manifests in colors, typography, spacing, motion"
}`, signal);
        const p = parse(pResp);
        if (p) {
          const prompt = { metaphor: m, ...p };
          generatedPrompts.push(prompt);
          setUiPrompts(prev => [...prev, prompt]);
        }
      }

      // Evaluation - evaluate each prompt individually, keep top 3
      setRunning('evaluation');
      const allEvaluations = [];
      for (const p of generatedPrompts) {
        if (signal.aborted) break;
        const evalResp = await callClaude(`Evaluate this UI concept:

CONCEPT: ${con.concept} - ${con.tagline}
METAPHOR: ${p.metaphor.name} (${p.metaphor.category})
UI TITLE: ${p.title}
UI PROMPT: ${p.prompt}
USER FLOW: ${p.flow?.join(' → ')}

PROBLEM: ${ana.keySummary}

Score 1-10 on:
- problemFit: Does this UI approach solve the problem effectively?
- novelty: How fresh/differentiated is this UI direction?
- feasibility: How realistic to implement?
- clarity: Is the UI concept clear and intuitive?
- metaphorFit: Does the metaphor enhance the experience?

Output JSON: {"scores":{"problemFit":0,"novelty":0,"feasibility":0,"clarity":0,"metaphorFit":0},"overall":0,"verdict":"HIGHLY PROMISING/PROMISING/NEEDS WORK/WEAK","strength":"one key strength","risk":"one key risk"}`, signal);
        const ev = parse(evalResp);
        if (ev) {
          allEvaluations.push({ prompt: p, ...ev });
        }
      }
      
      // Sort by overall score and take top 3
      const top3 = allEvaluations
        .sort((a, b) => b.overall - a.overall)
        .slice(0, 3);
      setEvaluation(top3);

    } catch (e) {
      if (e.name !== 'AbortError') console.error(e);
    }
    setRunning(null);
  };

  const connections = [
    { from: 'problem', to: 'analysisOutput' },
    { from: 'problem', to: 'marketResearch' },
    { from: 'analyze', to: 'analysisOutput' },
    { from: 'analysisOutput', to: 'concept' },
    { from: 'marketResearch', to: 'concept' },
    { from: 'methods', to: 'concept' },
    { from: 'concept', to: 'metaphors' },
    { from: 'metaphorTypes', to: 'metaphors' },
    { from: 'metaphors', to: 'prompts' },
    { from: 'designerTypes', to: 'prompts' },
    { from: 'prompts', to: 'evaluator' },
  ];

  // Calculate connection points
  const getConnectionPath = (from, to, type) => {
    const f = nodes[from], t = nodes[to];
    if (!f || !t) return null;
    
    // Check if it's a horizontal connection (selector to pipeline)
    const isHorizontal = f.x + f.w < t.x;
    
    if (isHorizontal) {
      // Right side of 'from' to left side of 'to'
      const x1 = f.x + f.w;
      const y1 = f.y + f.h / 2;
      const x2 = t.x;
      const y2 = t.y + t.h / 2;
      return `M${x1},${y1} C${x1 + 40},${y1} ${x2 - 40},${y2} ${x2},${y2}`;
    } else {
      // Vertical connection - bottom to top
      const x1 = f.x + f.w / 2;
      const y1 = f.y + f.h;
      const x2 = t.x + t.w / 2;
      const y2 = t.y;
      const midY = (y1 + y2) / 2;
      return `M${x1},${y1} C${x1},${midY} ${x2},${midY} ${x2},${y2}`;
    }
  };

  const scale = zoom / 100;

  return (
    <div 
      className="h-screen flex overflow-hidden select-none"
      style={{ backgroundColor: '#111', color: '#eee' }}
    >
      {/* Main Area */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="h-12 flex items-center justify-between px-4" style={{ backgroundColor: '#1a1a1a', borderBottom: '1px solid #333' }}>
          <div className="text-sm font-medium" style={{ color: 'white' }}>Divergent Engine</div>
          <div className="flex items-center gap-2">
            {running ? (
              <button onClick={() => abortRef.current?.abort()} className="px-3 py-1.5 bg-red-500/20 text-red-400 rounded text-sm hover:bg-red-500/30">Stop</button>
            ) : (
              <>
                <button onClick={runFlow} disabled={!problem.trim()} className="px-3 py-1.5 bg-yellow-400 text-black rounded text-sm font-medium hover:bg-yellow-300 disabled:opacity-40 flex items-center gap-1.5">
                  {Icons.play} Run
                </button>
                <button 
                  disabled={!evaluation.length}
                  onClick={() => {
                    const data = { problem, analysis, concept, metaphors, uiPrompts, evaluation };
                    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = 'divergent-output.json';
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="px-3 py-1.5 rounded text-sm flex items-center gap-1.5 disabled:opacity-40"
                  style={{ backgroundColor: '#333', color: '#ddd' }}
                >
                  {Icons.download} Download
                </button>
              </>
            )}
          </div>
        </div>

        {/* Canvas */}
        <div 
          ref={canvasRef}
          className="flex-1 relative overflow-hidden"
          style={{ cursor: tool === 'hand' ? 'grab' : 'default', backgroundColor: '#111' }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Grid background */}
          <div 
            className="absolute inset-0 canvas-bg"
            style={{
              opacity: 0.4,
              backgroundImage: 'radial-gradient(circle, #333 1px, transparent 1px)',
              backgroundSize: `${20 * scale}px ${20 * scale}px`,
              backgroundPosition: `${pan.x}px ${pan.y}px`
            }}
          />

          {/* Nodes container */}
          <div
            className="absolute"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})`,
              transformOrigin: '0 0'
            }}
          >
            {/* Connection lines */}
            <svg style={{ position: 'absolute', top: 0, left: 0, width: '2000px', height: '2000px', pointerEvents: 'none', overflow: 'visible' }}>
              {connections.map(({ from, to, type }) => {
                const path = getConnectionPath(from, to, type);
                if (!path) return null;
                return (
                  <path
                    key={`${from}-${to}`}
                    d={path}
                    fill="none"
                    stroke="#555"
                    strokeWidth="2"
                  />
                );
              })}
            </svg>

            {/* Problem Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.problem.x, 
                top: nodes.problem.y, 
                width: nodes.problem.w, minHeight: nodes.problem.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'problem' ? '2px solid #facc15' : '2px solid #444',
                boxShadow: selectedNode === 'problem' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'problem')}
              onClick={(e) => selectNode(e, 'problem')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.problem} PROBLEM
              </div>
              <div className="p-3">
                <textarea
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                  placeholder="Describe the problem..."
                  className="w-full rounded p-2 text-sm resize-none h-20 focus:outline-none"
                  style={{ backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white' }}
                  onMouseDown={(e) => e.stopPropagation()}
                />
              </div>
            </div>

            {/* Analyze Node - Modifier */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.analyze.x, 
                top: nodes.analyze.y, 
                width: nodes.analyze.w, minHeight: nodes.analyze.h,
                backgroundColor: '#1a1f2e',
                border: selectedNode === 'analyze' ? '2px solid #facc15' : '2px solid #3a4a5e',
                boxShadow: selectedNode === 'analyze' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'analyze')}
              onClick={(e) => selectNode(e, 'analyze')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252d3d', borderBottom: '1px solid #3a4a5e', color: '#8aa' }}>
                {Icons.analyze} ANALYZE
                <span className="ml-auto" style={{ color: '#facc15' }}>{analysisTypes.length}/3</span>
              </div>
              <div className="p-3">
                <div className="relative">
                  <button
                    onClick={() => { setAnalysisOpen(!analysisOpen); setMethodsOpen(false); setMetaphorsOpen(false); }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="w-full px-3 py-2 rounded text-sm text-left flex justify-between items-center"
                    style={{ backgroundColor: '#252d3d', border: '1px solid #3a4a5e', color: 'white' }}
                  >
                    <span className="truncate">
                      {analysisTypes.length ? `${analysisTypes.length} selected` : 'Select analysis types...'}
                    </span>
                    <span style={{ color: '#6a8a9a' }}>{analysisOpen ? '▲' : '▼'}</span>
                  </button>
                  {analysisOpen && (
                    <div 
                      className="absolute top-full left-0 right-0 mt-1 rounded shadow-2xl z-50 max-h-48 overflow-y-auto"
                      style={{ backgroundColor: '#1a1f2e', border: '2px solid #3a4a5e' }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {Object.entries(ANALYSIS_TYPES).map(([k, t]) => (
                        <label key={k} className="flex items-center gap-2 px-3 py-2 cursor-pointer" style={{ color: 'white', backgroundColor: analysisTypes.includes(k) ? '#2a3a4a' : 'transparent' }}>
                          <input
                            type="checkbox"
                            checked={analysisTypes.includes(k)}
                            onChange={() => setAnalysisTypes(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 3 ? [...p, k] : p)}
                            className="accent-yellow-400 w-4 h-4"
                          />
                          <span className="text-sm">{t.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setAnalysisTypes(Object.keys(ANALYSIS_TYPES).sort(() => Math.random() - 0.5).slice(0, 2))}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="mt-2 text-xs"
                  style={{ color: '#facc15' }}
                >Shuffle</button>
              </div>
            </div>

            {/* Analysis Output Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.analysisOutput.x, 
                top: nodes.analysisOutput.y, 
                width: nodes.analysisOutput.w, minHeight: nodes.analysisOutput.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'analysisOutput' ? '2px solid #facc15' : running === 'analysis' ? '2px solid #facc15' : analysis ? '2px solid #22c55e' : '2px solid #444',
                boxShadow: selectedNode === 'analysisOutput' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'analysisOutput')}
              onClick={(e) => selectNode(e, 'analysisOutput')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.analysis} ANALYSIS
                {running === 'analysis' && <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin ml-auto" />}
              </div>
              <div className="p-3 text-sm max-h-32 overflow-y-auto" onMouseDown={(e) => e.stopPropagation()}>
                {analysis ? (
                  <div className="space-y-2">
                    <div style={{ color: 'white' }}><span style={{ color: '#888' }}>Domain:</span> {analysis.domain}</div>
                    <div style={{ color: '#aaa', fontSize: '12px' }}>{analysis.keySummary}</div>
                  </div>
                ) : <div style={{ color: '#666' }}>Analysis results appear here</div>}
              </div>
            </div>

            {/* Market Research Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.marketResearch.x, 
                top: nodes.marketResearch.y, 
                width: nodes.marketResearch.w, minHeight: nodes.marketResearch.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'marketResearch' ? '2px solid #facc15' : running === 'analysis' ? '2px solid #facc15' : marketResearch ? '2px solid #22c55e' : '2px solid #444',
                boxShadow: selectedNode === 'marketResearch' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'marketResearch')}
              onClick={(e) => selectNode(e, 'marketResearch')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.marketResearch} MARKET RESEARCH
                {running === 'analysis' && <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin ml-auto" />}
              </div>
              <div className="p-3 text-sm max-h-32 overflow-y-auto" onMouseDown={(e) => e.stopPropagation()}>
                {marketResearch ? (
                  <div className="space-y-2">
                    <div style={{ color: '#aaa', fontSize: '12px' }}>{marketResearch.marketSummary}</div>
                    <div style={{ color: '#888', fontSize: '11px' }}>{marketResearch.marketGaps?.length || 0} gaps identified</div>
                  </div>
                ) : <div style={{ color: '#666' }}>Market insights appear here</div>}
              </div>
            </div>

            {/* Methods Node - Modifier */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.methods.x, 
                top: nodes.methods.y, 
                width: nodes.methods.w, minHeight: nodes.methods.h,
                backgroundColor: '#1a1f2e',
                border: selectedNode === 'methods' ? '2px solid #facc15' : '2px solid #3a4a5e',
                boxShadow: selectedNode === 'methods' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'methods')}
              onClick={(e) => selectNode(e, 'methods')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252d3d', borderBottom: '1px solid #3a4a5e', color: '#8aa' }}>
                {Icons.methods} METHODS
                <span className="ml-auto" style={{ color: '#facc15' }}>{methods.length}/3</span>
              </div>
              <div className="p-3">
                <div className="relative">
                  <button
                    onClick={() => { setMethodsOpen(!methodsOpen); setMetaphorsOpen(false); setAnalysisOpen(false); }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="w-full px-3 py-2 rounded text-sm text-left flex justify-between items-center"
                    style={{ backgroundColor: '#252d3d', border: '1px solid #3a4a5e', color: 'white' }}
                  >
                    <span className="truncate">
                      {methods.length ? `${methods.length} selected` : 'Select methods...'}
                    </span>
                    <span style={{ color: '#6a8a9a' }}>{methodsOpen ? '▲' : '▼'}</span>
                  </button>
                  {methodsOpen && (
                    <div 
                      className="absolute top-full left-0 right-0 mt-1 rounded shadow-2xl z-50 max-h-48 overflow-y-auto"
                      style={{ backgroundColor: '#1a1f2e', border: '2px solid #3a4a5e' }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {Object.entries(METHODS).map(([k, m]) => (
                        <label key={k} className="flex items-center gap-2 px-3 py-2 cursor-pointer" style={{ color: 'white', backgroundColor: methods.includes(k) ? '#2a3a4a' : 'transparent' }}>
                          <input
                            type="checkbox"
                            checked={methods.includes(k)}
                            onChange={() => setMethods(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 3 ? [...p, k] : p)}
                            className="accent-yellow-400 w-4 h-4"
                          />
                          <span className="text-sm">{m.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setMethods(Object.keys(METHODS).sort(() => Math.random() - 0.5).slice(0, 2))}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="mt-2 text-xs"
                  style={{ color: '#facc15' }}
                >Shuffle</button>
              </div>
            </div>

            {/* Concept Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.concept.x, 
                top: nodes.concept.y, 
                width: nodes.concept.w, minHeight: nodes.concept.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'concept' ? '2px solid #facc15' : running === 'concept' ? '2px solid #facc15' : concept ? '2px solid #22c55e' : '2px solid #444',
                boxShadow: selectedNode === 'concept' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'concept')}
              onClick={(e) => selectNode(e, 'concept')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.concept} CONCEPT
                {running === 'concept' && <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin ml-auto" />}
              </div>
              <div className="p-3 text-sm">
                {concept ? (
                  <div>
                    <div className="font-semibold" style={{ color: 'white' }}>{concept.concept}</div>
                    <div className="text-xs mt-1" style={{ color: '#888' }}>{concept.tagline}</div>
                    {concept.synthesis && <div className="text-xs mt-2" style={{ color: '#facc15' }}>🔀 {concept.synthesis}</div>}
                  </div>
                ) : <div style={{ color: '#666' }}>Generated from methods</div>}
              </div>
            </div>

            {/* Metaphor Types Node - Modifier */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.metaphorTypes.x, 
                top: nodes.metaphorTypes.y, 
                width: nodes.metaphorTypes.w, minHeight: nodes.metaphorTypes.h,
                backgroundColor: '#1a1f2e',
                border: selectedNode === 'metaphorTypes' ? '2px solid #facc15' : '2px solid #3a4a5e',
                boxShadow: selectedNode === 'metaphorTypes' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'metaphorTypes')}
              onClick={(e) => selectNode(e, 'metaphorTypes')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252d3d', borderBottom: '1px solid #3a4a5e', color: '#8aa' }}>
                {Icons.metaphorTypes} METAPHOR TYPES
                <span className="ml-auto" style={{ color: '#facc15' }}>{metaphorTypes.length}/4</span>
              </div>
              <div className="p-3">
                <div className="relative">
                  <button
                    onClick={() => { setMetaphorsOpen(!metaphorsOpen); setMethodsOpen(false); setAnalysisOpen(false); }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="w-full px-3 py-2 rounded text-sm text-left flex justify-between items-center"
                    style={{ backgroundColor: '#252d3d', border: '1px solid #3a4a5e', color: 'white' }}
                  >
                    <span className="truncate">
                      {metaphorTypes.length ? `${metaphorTypes.length} selected` : 'Select types...'}
                    </span>
                    <span style={{ color: '#6a8a9a' }}>{metaphorsOpen ? '▲' : '▼'}</span>
                  </button>
                  {metaphorsOpen && (
                    <div 
                      className="absolute top-full left-0 right-0 mt-1 rounded shadow-2xl z-50 max-h-48 overflow-y-auto"
                      style={{ backgroundColor: '#1a1f2e', border: '2px solid #3a4a5e' }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {Object.entries(METAPHORS).map(([k, m]) => (
                        <label key={k} className="flex items-center gap-2 px-3 py-2 cursor-pointer" style={{ color: 'white', backgroundColor: metaphorTypes.includes(k) ? '#2a3a4a' : 'transparent' }}>
                          <input
                            type="checkbox"
                            checked={metaphorTypes.includes(k)}
                            onChange={() => setMetaphorTypes(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 4 ? [...p, k] : p)}
                            className="accent-yellow-400 w-4 h-4"
                          />
                          <span className="text-sm">{m.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setMetaphorTypes(Object.keys(METAPHORS).sort(() => Math.random() - 0.5).slice(0, 3))}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="mt-2 text-xs"
                  style={{ color: '#facc15' }}
                >Shuffle</button>
              </div>
            </div>

            {/* Generated Metaphors Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.metaphors.x, 
                top: nodes.metaphors.y, 
                width: nodes.metaphors.w, minHeight: nodes.metaphors.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'metaphors' ? '2px solid #facc15' : running === 'metaphors' ? '2px solid #facc15' : metaphors.length ? '2px solid #22c55e' : '2px solid #444',
                boxShadow: selectedNode === 'metaphors' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'metaphors')}
              onClick={(e) => selectNode(e, 'metaphors')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.metaphors} METAPHORS
                {running === 'metaphors' && <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin ml-auto" />}
              </div>
              <div className="p-3 text-sm">
                {metaphors.length ? (
                  <div className="space-y-1">
                    {metaphors.map((m, i) => (
                      <div key={i} className="flex items-center gap-2" style={{ color: 'white' }}>
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#333', color: '#ccc' }}>{m.category}</span>
                        <span>{m.name}</span>
                      </div>
                    ))}
                  </div>
                ) : <div style={{ color: '#666' }}>UI metaphors from concept</div>}
              </div>
            </div>

            {/* Designer Types Node - Modifier */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.designerTypes.x, 
                top: nodes.designerTypes.y, 
                width: nodes.designerTypes.w, minHeight: nodes.designerTypes.h,
                backgroundColor: '#1a1f2e',
                border: selectedNode === 'designerTypes' ? '2px solid #facc15' : '2px solid #3a4a5e',
                boxShadow: selectedNode === 'designerTypes' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'designerTypes')}
              onClick={(e) => selectNode(e, 'designerTypes')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252d3d', borderBottom: '1px solid #3a4a5e', color: '#8aa' }}>
                {Icons.designerTypes} DESIGNER
                <span className="ml-auto" style={{ color: '#facc15' }}>{designerTypes.length}/3</span>
              </div>
              <div className="p-3">
                <div className="relative">
                  <button
                    onClick={() => { setDesignersOpen(!designersOpen); setMethodsOpen(false); setMetaphorsOpen(false); setAnalysisOpen(false); }}
                    onMouseDown={(e) => e.stopPropagation()}
                    className="w-full px-3 py-2 rounded text-sm text-left flex justify-between items-center"
                    style={{ backgroundColor: '#252d3d', border: '1px solid #3a4a5e', color: 'white' }}
                  >
                    <span className="truncate">
                      {designerTypes.length ? `${designerTypes.length} selected` : 'Select archetypes...'}
                    </span>
                    <span style={{ color: '#6a8a9a' }}>{designersOpen ? '▲' : '▼'}</span>
                  </button>
                  {designersOpen && (
                    <div 
                      className="absolute top-full left-0 right-0 mt-1 rounded shadow-2xl z-50 max-h-48 overflow-y-auto"
                      style={{ backgroundColor: '#1a1f2e', border: '2px solid #3a4a5e' }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      {Object.entries(DESIGNERS).map(([k, d]) => (
                        <label key={k} className="flex items-center gap-2 px-3 py-2 cursor-pointer" style={{ color: 'white', backgroundColor: designerTypes.includes(k) ? '#2a3a4a' : 'transparent' }}>
                          <input
                            type="checkbox"
                            checked={designerTypes.includes(k)}
                            onChange={() => setDesignerTypes(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 3 ? [...p, k] : p)}
                            className="accent-yellow-400 w-4 h-4"
                          />
                          <span className="text-sm">{d.name}</span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
                <button 
                  onClick={() => setDesignerTypes(Object.keys(DESIGNERS).sort(() => Math.random() - 0.5).slice(0, 2))}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="mt-2 text-xs"
                  style={{ color: '#facc15' }}
                >Shuffle</button>
              </div>
            </div>

            {/* Prompts Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.prompts.x, 
                top: nodes.prompts.y, 
                width: nodes.prompts.w,
                minHeight: nodes.prompts.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'prompts' ? '2px solid #facc15' : running === 'prompts' ? '2px solid #facc15' : uiPrompts.length ? '2px solid #22c55e' : '2px solid #444',
                boxShadow: selectedNode === 'prompts' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'prompts')}
              onClick={(e) => selectNode(e, 'prompts')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.prompts} UI PROMPTS
                {running === 'prompts' && <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin ml-auto" />}
              </div>
              <div className="p-3 text-sm max-h-44 overflow-y-auto" onMouseDown={(e) => e.stopPropagation()}>
                {uiPrompts.length ? (
                  <div className="space-y-2">
                    {uiPrompts.map((p, i) => (
                      <div key={i} className="p-2 rounded" style={{ backgroundColor: '#2a2a2a', border: '1px solid #444' }}>
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="text-xs" style={{ color: '#facc15' }}>{p.metaphor.name}</div>
                            <div className="font-medium" style={{ color: 'white' }}>{p.title}</div>
                          </div>
                          <button 
                            onClick={() => navigator.clipboard.writeText(p.prompt)} 
                            className="text-xs px-2 py-1 rounded"
                            style={{ backgroundColor: '#333', color: '#ddd' }}
                          >Copy</button>
                        </div>
                        <div className="text-xs mt-1" style={{ color: '#666' }}>{p.flow?.join(' → ')}</div>
                      </div>
                    ))}
                  </div>
                ) : <div style={{ color: '#666' }}>Full generation prompts</div>}
              </div>
            </div>

            {/* Evaluator Node */}
            <div
              className="absolute rounded-lg shadow-2xl"
              style={{ 
                left: nodes.evaluator.x, 
                top: nodes.evaluator.y, 
                width: nodes.evaluator.w, minHeight: nodes.evaluator.h,
                backgroundColor: '#1e1e1e',
                border: selectedNode === 'evaluator' ? '2px solid #facc15' : running === 'evaluation' ? '2px solid #facc15' : evaluation.length ? '2px solid #22c55e' : '2px solid #444',
                boxShadow: selectedNode === 'evaluator' ? '0 0 0 2px rgba(250, 204, 21, 0.3)' : undefined
              }}
              onMouseDown={(e) => startDrag(e, 'evaluator')}
              onClick={(e) => selectNode(e, 'evaluator')}
            >
              <div className="px-3 py-2 rounded-t-lg text-xs font-medium flex items-center gap-2" style={{ backgroundColor: '#252525', borderBottom: '1px solid #444', color: '#ddd' }}>
                {Icons.evaluator} EVALUATOR
                {running === 'evaluation' && <div className="w-3 h-3 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin ml-auto" />}
              </div>
              <div className="p-3 text-sm max-h-44 overflow-y-auto" onMouseDown={(e) => e.stopPropagation()}>
                {evaluation.length ? (
                  <div className="space-y-2">
                    <div className="text-xs" style={{ color: '#facc15' }}>
                      Top {evaluation.length} prompts
                    </div>
                    {evaluation.map((ev, i) => (
                      <div key={i} className="p-2 rounded" style={{ backgroundColor: '#252525' }}>
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-medium" style={{ color: 'white' }}>{ev.prompt?.title}</span>
                          <span className="text-xs px-1.5 py-0.5 rounded" style={{ 
                            backgroundColor: ev.overall >= 7 ? '#22c55e33' : '#facc1533',
                            color: ev.overall >= 7 ? '#22c55e' : '#facc15'
                          }}>{ev.overall}/10</span>
                        </div>
                        <div className="text-xs mt-1" style={{ color: '#888' }}>{ev.prompt?.metaphor?.name}</div>
                      </div>
                    ))}
                  </div>
                ) : <div style={{ color: '#666' }}>Shows top 3 best scored prompts</div>}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Toolbar */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full px-2 py-1.5 shadow-2xl" style={{ backgroundColor: '#1a1a1a', border: '2px solid #444' }}>
          <button 
            onClick={() => setTool('cursor')}
            className="w-8 h-8 flex items-center justify-center rounded-full"
            style={{ backgroundColor: tool === 'cursor' ? '#facc15' : 'transparent', color: tool === 'cursor' ? 'black' : '#ccc' }}
          >{Icons.cursor}</button>
          <button 
            onClick={() => setTool('hand')}
            className="w-8 h-8 flex items-center justify-center rounded-full"
            style={{ backgroundColor: tool === 'hand' ? '#facc15' : 'transparent', color: tool === 'hand' ? 'black' : '#ccc' }}
          >{Icons.hand}</button>
          <div className="w-px h-5 mx-1" style={{ backgroundColor: '#444' }} />
          <button className="w-8 h-8 flex items-center justify-center rounded-full" style={{ color: '#ccc' }}>{Icons.undo}</button>
          <button className="w-8 h-8 flex items-center justify-center rounded-full" style={{ color: '#ccc' }}>{Icons.redo}</button>
          <div className="w-px h-5 mx-1" style={{ backgroundColor: '#444' }} />
          <button onClick={() => setZoom(z => Math.max(25, z - 10))} className="w-6 h-8 flex items-center justify-center rounded" style={{ color: '#ccc' }}>−</button>
          <span className="w-12 text-center text-sm" style={{ color: 'white' }}>{zoom}%</span>
          <button onClick={() => setZoom(z => Math.min(200, z + 10))} className="w-6 h-8 flex items-center justify-center rounded" style={{ color: '#ccc' }}>+</button>
        </div>
      </div>

      {/* Right Panel */}
      {selectedNode && (
        <div className="w-80 flex flex-col" style={{ backgroundColor: '#1a1a1a', borderLeft: '1px solid #333' }}>
          {/* Panel Header */}
          <div className="h-12 px-4 flex items-center justify-between" style={{ borderBottom: '1px solid #333' }}>
            <div className="flex items-center gap-2">
              <span>
                {selectedNode === 'problem' && Icons.problem}
                {selectedNode === 'analyze' && Icons.analyze}
                {selectedNode === 'analysisOutput' && Icons.analysis}
                {selectedNode === 'marketResearch' && Icons.marketResearch}
                {selectedNode === 'methods' && Icons.methods}
                {selectedNode === 'concept' && Icons.concept}
                {selectedNode === 'metaphorTypes' && Icons.metaphorTypes}
                {selectedNode === 'metaphors' && Icons.metaphors}
                {selectedNode === 'designerTypes' && Icons.designerTypes}
                {selectedNode === 'prompts' && Icons.prompts}
                {selectedNode === 'evaluator' && Icons.evaluator}
              </span>
              <span className="font-medium" style={{ color: 'white' }}>
                {selectedNode === 'problem' && 'Problem'}
                {selectedNode === 'analyze' && 'Analyze'}
                {selectedNode === 'analysisOutput' && 'Analysis'}
                {selectedNode === 'marketResearch' && 'Market Research'}
                {selectedNode === 'methods' && 'Methods'}
                {selectedNode === 'concept' && 'Concept'}
                {selectedNode === 'metaphorTypes' && 'Metaphor Types'}
                {selectedNode === 'metaphors' && 'Metaphors'}
                {selectedNode === 'designerTypes' && 'Designer Archetypes'}
                {selectedNode === 'prompts' && 'UI Prompts'}
                {selectedNode === 'evaluator' && 'Evaluator'}
              </span>
            </div>
            <button onClick={() => setSelectedNode(null)} className="w-6 h-6 flex items-center justify-center rounded" style={{ color: '#888' }}>✕</button>
          </div>

          {/* Panel Content */}
          <div className="flex-1 overflow-y-auto p-4">
            {/* Problem Panel */}
            {selectedNode === 'problem' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>INPUT</div>
                  <textarea
                    value={problem}
                    onChange={(e) => setProblem(e.target.value)}
                    placeholder="Describe the problem..."
                    className="w-full rounded p-3 text-sm resize-none h-24 focus:outline-none"
                    style={{ backgroundColor: '#252525', border: '1px solid #444', color: 'white' }}
                  />
                </div>
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>SUGGESTIONS</div>
                  <div className="space-y-2">
                    {[
                      "Help people build better exercise habits",
                      "Improve remote team collaboration",
                      "Make personal finance less overwhelming",
                      "Help students retain what they learn",
                      "Reduce decision fatigue in daily life",
                      "Make meal planning effortless",
                      "Help people sleep better",
                      "Simplify home organization"
                    ].map(suggestion => (
                      <button 
                        key={suggestion}
                        onClick={() => setProblem(suggestion)}
                        className="w-full text-left text-sm p-2 rounded"
                        style={{ backgroundColor: '#252525', color: '#aaa' }}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Analyze Panel */}
            {selectedNode === 'analyze' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>SELECT ANALYSIS TYPES ({analysisTypes.length}/3)</div>
                  <div className="space-y-1">
                    {Object.entries(ANALYSIS_TYPES).map(([k, t]) => (
                      <label key={k} className="flex items-center gap-2 p-2 rounded cursor-pointer" style={{ backgroundColor: analysisTypes.includes(k) ? '#333' : '#252525' }}>
                        <input
                          type="checkbox"
                          checked={analysisTypes.includes(k)}
                          onChange={() => setAnalysisTypes(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 3 ? [...p, k] : p)}
                          className="accent-yellow-400 w-4 h-4"
                        />
                        <div className="flex-1">
                          <div style={{ color: 'white' }}>{t.name}</div>
                          <div className="text-xs" style={{ color: '#666' }}>{t.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Analysis Output Panel */}
            {selectedNode === 'analysisOutput' && (
              <div className="space-y-4">
                {analysis ? (
                  <>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>PROBLEM</div>
                      <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: 'white' }}>{analysis.problem}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>DOMAIN</div>
                      <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: 'white' }}>{analysis.domain}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>KEY SUMMARY</div>
                      <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: '#ccc' }}>{analysis.keySummary}</div>
                    </div>
                    {analysis.successCriteria && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>SUCCESS CRITERIA</div>
                        <div className="space-y-1">
                          {analysis.successCriteria.map((c, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#22c55e' }}>✓</span>
                              <span style={{ color: '#ccc' }}>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {analysis.requirements && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>REQUIREMENTS</div>
                        <div className="space-y-1">
                          {analysis.requirements.map((r, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#facc15' }}>•</span>
                              <span style={{ color: '#ccc' }}>{r}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {analysis.tensions && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>TENSIONS</div>
                        <div className="space-y-1">
                          {analysis.tensions.map((t, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#f97316' }}>⟷</span>
                              <span style={{ color: '#ccc' }}>{t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {analysis.constraints && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>CONSTRAINTS</div>
                        <div className="space-y-1">
                          {analysis.constraints.map((c, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#ef4444' }}>!</span>
                              <span style={{ color: '#ccc' }}>{c}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {analysis.analyses && Object.entries(analysis.analyses).map(([key, val]) => (
                      <div key={key}>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>{ANALYSIS_TYPES[key]?.name?.toUpperCase() || key.toUpperCase()}</div>
                        <div className="p-3 rounded text-xs" style={{ backgroundColor: '#252525', color: '#aaa' }}>
                          <pre className="whitespace-pre-wrap">{JSON.stringify(val, null, 2)}</pre>
                        </div>
                      </div>
                    ))}
                  </>
                ) : <div style={{ color: '#666' }}>No analysis generated yet</div>}
              </div>
            )}

            {/* Market Research Panel */}
            {selectedNode === 'marketResearch' && (
              <div className="space-y-4">
                {marketResearch ? (
                  <>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>MARKET SUMMARY</div>
                      <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: '#ccc' }}>{marketResearch.marketSummary}</div>
                    </div>
                    {marketResearch.existingSolutions && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>EXISTING SOLUTIONS</div>
                        <div className="space-y-2">
                          {marketResearch.existingSolutions.map((s, i) => (
                            <div key={i} className="p-2 rounded text-sm" style={{ backgroundColor: '#252525' }}>
                              <div style={{ color: 'white' }}>{s.name}</div>
                              <div style={{ color: '#888', fontSize: '11px' }}>{s.approach}</div>
                              <div style={{ color: '#ef4444', fontSize: '11px' }}>Weakness: {s.weakness}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {marketResearch.marketGaps && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>MARKET GAPS</div>
                        <div className="space-y-1">
                          {marketResearch.marketGaps.map((g, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#22c55e' }}>◎</span>
                              <span style={{ color: '#ccc' }}>{g}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {marketResearch.competitiveAdvantages && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>COMPETITIVE ADVANTAGES</div>
                        <div className="space-y-1">
                          {marketResearch.competitiveAdvantages.map((a, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#facc15' }}>★</span>
                              <span style={{ color: '#ccc' }}>{a}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {marketResearch.targetSegments && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>TARGET SEGMENTS</div>
                        <div className="space-y-2">
                          {marketResearch.targetSegments.map((s, i) => (
                            <div key={i} className="p-2 rounded text-sm" style={{ backgroundColor: '#252525' }}>
                              <div style={{ color: 'white' }}>{s.segment}</div>
                              <div style={{ color: '#888', fontSize: '11px' }}>{s.characteristics}</div>
                              <div style={{ color: '#6b7280', fontSize: '11px' }}>Size: {s.size}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {marketResearch.trends && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>MARKET TRENDS</div>
                        <div className="space-y-1">
                          {marketResearch.trends.map((t, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#3b82f6' }}>↗</span>
                              <span style={{ color: '#ccc' }}>{t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : <div style={{ color: '#666' }}>No market research generated yet</div>}
              </div>
            )}

            {/* Methods Panel */}
            {selectedNode === 'methods' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>SELECT METHODS ({methods.length}/3)</div>
                  <div className="space-y-1">
                    {Object.entries(METHODS).map(([k, m]) => (
                      <label key={k} className="flex items-center gap-2 p-2 rounded cursor-pointer" style={{ backgroundColor: methods.includes(k) ? '#333' : '#252525' }}>
                        <input
                          type="checkbox"
                          checked={methods.includes(k)}
                          onChange={() => setMethods(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 3 ? [...p, k] : p)}
                          className="accent-yellow-400 w-4 h-4"
                        />
                        <span style={{ color: 'white' }}>{m.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Concept Panel */}
            {selectedNode === 'concept' && (
              <div className="space-y-4">
                {concept ? (
                  <>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>CONCEPT NAME</div>
                      <div className="p-3 rounded text-lg font-semibold" style={{ backgroundColor: '#252525', color: 'white' }}>{concept.concept}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>TAGLINE</div>
                      <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: '#ccc' }}>{concept.tagline}</div>
                    </div>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>MECHANISM</div>
                      <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: '#ccc' }}>{concept.mechanism}</div>
                    </div>
                    {concept.synthesis && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>METHOD SYNTHESIS</div>
                        <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: '#facc15' }}>{concept.synthesis}</div>
                      </div>
                    )}
                    {concept.marketFit && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>MARKET FIT</div>
                        <div className="p-3 rounded text-sm" style={{ backgroundColor: '#252525', color: '#22c55e' }}>{concept.marketFit}</div>
                      </div>
                    )}
                    {concept.coreFeatures && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>CORE FEATURES</div>
                        <div className="space-y-2">
                          {concept.coreFeatures.map((f, i) => (
                            <div key={i} className="p-2 rounded text-sm" style={{ backgroundColor: '#252525' }}>
                              <div className="font-medium" style={{ color: 'white' }}>{f.feature}</div>
                              <div style={{ color: '#888', fontSize: '11px' }}>{f.description}</div>
                              <div style={{ color: '#22c55e', fontSize: '11px' }}>→ {f.userBenefit}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {concept.userFlows && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>USER FLOWS</div>
                        <div className="space-y-2">
                          {concept.userFlows.map((f, i) => (
                            <div key={i} className="p-2 rounded text-sm" style={{ backgroundColor: '#252525' }}>
                              <div className="font-medium" style={{ color: 'white' }}>{f.flow}</div>
                              <div style={{ color: '#888', fontSize: '11px' }}>{f.steps?.join(' → ')}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {concept.dataRequirements && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>DATA REQUIREMENTS</div>
                        <div className="space-y-1">
                          {concept.dataRequirements.map((d, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#3b82f6' }}>◆</span>
                              <span style={{ color: '#ccc' }}>{d}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                    {concept.technicalConsiderations && (
                      <div>
                        <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>TECHNICAL CONSIDERATIONS</div>
                        <div className="space-y-1">
                          {concept.technicalConsiderations.map((t, i) => (
                            <div key={i} className="p-2 rounded text-sm flex items-start gap-2" style={{ backgroundColor: '#252525' }}>
                              <span style={{ color: '#f97316' }}>⚙</span>
                              <span style={{ color: '#ccc' }}>{t}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : <div style={{ color: '#666' }}>No concept generated yet</div>}
              </div>
            )}

            {/* Metaphor Types Panel */}
            {selectedNode === 'metaphorTypes' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>SELECT CATEGORIES ({metaphorTypes.length}/4)</div>
                  <div className="space-y-1">
                    {Object.entries(METAPHORS).map(([k, m]) => (
                      <label key={k} className="flex items-center gap-2 p-2 rounded cursor-pointer" style={{ backgroundColor: metaphorTypes.includes(k) ? '#333' : '#252525' }}>
                        <input
                          type="checkbox"
                          checked={metaphorTypes.includes(k)}
                          onChange={() => setMetaphorTypes(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 4 ? [...p, k] : p)}
                          className="accent-yellow-400 w-4 h-4"
                        />
                        <span style={{ color: 'white' }}>{m.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Generated Metaphors Panel */}
            {selectedNode === 'metaphors' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>GENERATED METAPHORS</div>
                  <div className="space-y-2">
                    {metaphors.length ? metaphors.map((m, i) => (
                      <div key={i} className="p-3 rounded" style={{ backgroundColor: '#252525' }}>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#333', color: '#aaa' }}>{m.category}</span>
                          <span className="font-medium" style={{ color: 'white' }}>{m.name}</span>
                        </div>
                        <div className="text-xs" style={{ color: '#888' }}>Key element: {m.element}</div>
                      </div>
                    )) : <div style={{ color: '#666' }}>No metaphors generated yet</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Designer Types Panel */}
            {selectedNode === 'designerTypes' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>SELECT ARCHETYPES ({designerTypes.length}/3)</div>
                  <div className="space-y-2">
                    {Object.entries(DESIGNERS).map(([k, d]) => (
                      <label key={k} className="flex items-start gap-2 p-2 rounded cursor-pointer" style={{ backgroundColor: designerTypes.includes(k) ? '#333' : '#252525' }}>
                        <input
                          type="checkbox"
                          checked={designerTypes.includes(k)}
                          onChange={() => setDesignerTypes(p => p.includes(k) ? p.filter(x => x !== k) : p.length < 3 ? [...p, k] : p)}
                          className="accent-yellow-400 w-4 h-4 mt-0.5"
                        />
                        <div className="flex-1">
                          <div style={{ color: 'white' }}>{d.name}</div>
                          <div className="text-xs" style={{ color: '#888' }}>{d.examples}</div>
                          <div className="text-xs mt-1" style={{ color: '#666' }}>{d.modifier}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* UI Prompts Panel */}
            {selectedNode === 'prompts' && (
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-medium mb-2" style={{ color: '#888' }}>UI PROMPTS ({uiPrompts.length})</div>
                  <div className="space-y-3">
                    {uiPrompts.length ? uiPrompts.map((p, i) => (
                      <div key={i} className="p-3 rounded" style={{ backgroundColor: '#252525' }}>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="flex gap-2 text-xs mb-1">
                              <span style={{ color: '#facc15' }}>{p.metaphor?.name}</span>
                              {p.designerArchetype && <span style={{ color: '#3b82f6' }}>• {p.designerArchetype}</span>}
                            </div>
                            <div className="font-medium" style={{ color: 'white' }}>{p.title}</div>
                          </div>
                          <button 
                            onClick={() => navigator.clipboard.writeText(p.prompt)}
                            className="text-xs px-2 py-1 rounded"
                            style={{ backgroundColor: '#333', color: '#ddd' }}
                          >Copy</button>
                        </div>
                        <div className="text-xs mb-2" style={{ color: '#aaa' }}>{p.prompt}</div>
                        <div className="text-xs mb-2" style={{ color: '#666' }}>Flow: {p.flow?.join(' → ')}</div>
                        {p.styleNotes && (
                          <div className="mt-2 p-2 rounded" style={{ backgroundColor: '#1a1f2e', border: '1px solid #3a4a5e' }}>
                            <div className="text-xs font-medium mb-1" style={{ color: '#3b82f6' }}>Style Notes:</div>
                            <div className="text-xs" style={{ color: '#8aa' }}>{p.styleNotes}</div>
                          </div>
                        )}
                        {p.keyScreens && (
                          <div className="mt-2">
                            <div className="text-xs font-medium mb-1" style={{ color: '#888' }}>Key Screens:</div>
                            <div className="space-y-1">
                              {p.keyScreens.map((s, j) => (
                                <div key={j} className="text-xs pl-2" style={{ color: '#666', borderLeft: '2px solid #444' }}>{s}</div>
                              ))}
                            </div>
                          </div>
                        )}
                        {p.featureMapping && (
                          <div className="mt-2">
                            <div className="text-xs font-medium mb-1" style={{ color: '#888' }}>Feature Mapping:</div>
                            <div className="space-y-1">
                              {Object.entries(p.featureMapping).map(([feat, impl], j) => (
                                <div key={j} className="text-xs" style={{ color: '#666' }}>
                                  <span style={{ color: '#22c55e' }}>{feat}</span>: {impl}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )) : <div style={{ color: '#666' }}>No prompts generated yet</div>}
                  </div>
                </div>
              </div>
            )}

            {/* Evaluator Panel */}
            {selectedNode === 'evaluator' && (
              <div className="space-y-4">
                {evaluation.length ? (
                  <>
                    <div>
                      <div className="text-xs font-medium mb-2" style={{ color: '#facc15' }}>
                        TOP {evaluation.length} PROMPTS
                      </div>
                      <div className="text-xs mb-3" style={{ color: '#666' }}>
                        Ranked by overall score
                      </div>
                    </div>
                    {evaluation.map((ev, i) => (
                      <div key={i} className="p-3 rounded" style={{ backgroundColor: '#252525', border: '1px solid #333' }}>
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="font-medium" style={{ color: 'white' }}>{ev.prompt?.title}</div>
                            <div className="text-xs" style={{ color: '#facc15' }}>{ev.prompt?.metaphor?.name} metaphor</div>
                          </div>
                          <div className="text-right">
                            <div className="text-xl font-bold" style={{ color: ev.overall >= 7 ? '#22c55e' : ev.overall >= 5 ? '#facc15' : '#ef4444' }}>
                              {ev.overall}/10
                            </div>
                            <div className="text-xs px-1.5 py-0.5 rounded" style={{ 
                              backgroundColor: ev.overall >= 7 ? '#22c55e33' : ev.overall >= 5 ? '#facc1533' : '#ef444433',
                              color: ev.overall >= 7 ? '#22c55e' : ev.overall >= 5 ? '#facc15' : '#ef4444'
                            }}>{ev.verdict}</div>
                          </div>
                        </div>
                        
                        <div className="space-y-1 mb-3">
                          {Object.entries(ev.scores || {}).map(([key, score]) => (
                            <div key={key} className="flex justify-between items-center text-xs">
                              <span style={{ color: '#888' }}>{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                              <span style={{ color: score >= 7 ? '#22c55e' : score >= 5 ? '#facc15' : '#ef4444' }}>{score}/10</span>
                            </div>
                          ))}
                        </div>

                        <div className="text-xs mb-2" style={{ color: '#22c55e' }}>
                          ✓ {ev.strength}
                        </div>
                        <div className="text-xs mb-3" style={{ color: '#ef4444' }}>
                          ⚠ {ev.risk}
                        </div>

                        <div className="pt-2" style={{ borderTop: '1px solid #333' }}>
                          <div className="text-xs mb-1" style={{ color: '#888' }}>PROMPT</div>
                          <div className="text-xs mb-2" style={{ color: '#aaa' }}>{ev.prompt?.prompt}</div>
                          <button 
                            onClick={() => navigator.clipboard.writeText(ev.prompt?.prompt)}
                            className="text-xs px-3 py-1.5 rounded w-full"
                            style={{ backgroundColor: '#333', color: '#ddd' }}
                          >Copy Prompt</button>
                        </div>
                      </div>
                    ))}
                  </>
                ) : <div style={{ color: '#666' }}>No promising prompts yet. Run the flow to evaluate.</div>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DivergentCanvas() {
  return <ErrorBoundary><DivergentCanvasInner /></ErrorBoundary>;
}

