const SIDEBAR_ID = "ai-cross-sidebar";
const SIDEBAR_WIDTH = 360;
const Z_INDEX_MAX = 2147483647;
const PERSIST_DEBOUNCE_MS = 200;
const UI_FEEDBACK_MS_COPY = 1000;
let DEFAULT_PROMPT_VAL = '';
let DEFAULT_DEEP_PROMPT_VAL = '';
let PRINCIPLES = { antiConsensus: false, stopAnalysis: false, keepSubject: false, findBlindSpot: false, forgeThinking: false, downToEarth: false, trainElasticity: false };
const DEFAULT_QUICK_PROMPTS = [
  { id: 'analyze-thinking', text: '梳理一下各个AI的思考内容和闪光点', description: '整理各AI分析的亮点' },
  { id: 'find-differences', text: '对比不同AI的观点差异和相同之处', description: '对比观点异同' },
  { id: 'synthesize-insights', text: '综合各AI的分析，给出更全面的理解', description: '综合分析结果' },
  { id: 'identify-key-points', text: '提取各分析中的关键信息和核心观点', description: '提取关键信息' },
  { id: 'generate-conclusions', text: '基于多方分析，形成最终结论和建议', description: '形成最终结论' },
  { id: 'deep-analysis', text: '深入分析各AI的推理过程和逻辑链条', description: '深入推理分析' },
  { id: 'creative-synthesis', text: '结合不同视角，创造性地重新组织这些观点', description: '创造性重组观点' },
  { id: 'practical-application', text: '将这些分析转化为具体的行动计划和步骤', description: '转化为行动计划' }
];
let QUICK_PROMPTS = [...DEFAULT_QUICK_PROMPTS];