export type Mode = 'FAST' | 'SMART' | 'CODE' | 'CREATIVE';

export interface ModelPipeline {
  mode: Mode;
  models: string[];
  systemPrompt?: string;
  refinementPrompt?: string;
}

export function detectMode(prompt: string): Mode {
  const p = prompt.toLowerCase();
  
  // 1. Priority: Tag-based detection from Dashboard
  if (p.includes('[mode: precision]')) return 'CODE';
  if (p.includes('[mode: creative]')) return 'CREATIVE';
  if (p.includes('[mode: safe]')) return 'FAST';
  if (p.includes('[mode: standard]')) return 'SMART';

  // 2. Fallback: Content-based detection
  
  // CODE detection
  const codeKeywords = ['function', 'const ', 'let ', 'var ', 'code', 'bug', 'debug', 'implement', 'programming', 'sql', 'js', 'javascript', 'python', 'java', 'rust', 'c++', 'html', 'css', 'react', 'next.js', 'api', 'endpoint', 'database', 'interface', 'type ', 'struct', 'class', 'enum'];
  if (codeKeywords.some(k => p.includes(k)) || p.includes('```') || (p.includes('{') && p.includes('}'))) {
    return 'CODE';
  }
  
  // CREATIVE detection
  const creativeKeywords = ['story', 'poem', 'branding', 'name', 'creative', 'slogan', 'design', 'logo', 'imagine', 'write a', 'lyrics', 'fiction', 'novel', 'script', 'marketing', 'copywriting', 'art'];
  if (creativeKeywords.some(k => p.includes(k))) {
    return 'CREATIVE';
  }
  
  // SMART detection (Standard)
  const smartKeywords = ['plan', 'analyze', 'explain', 'strategy', 'why', 'how to', 'compare', 'evaluate', 'summary', 'research', 'theoretical', 'philosophy', 'complex', 'reasoning', 'logic', 'mathematical', 'physics'];
  if (smartKeywords.some(k => p.includes(k)) || p.length > 250) {
    return 'SMART';
  }
  
  return 'FAST';
}

export const PIPELINES: Record<Mode, ModelPipeline> = {
  FAST: {
    mode: 'FAST',
    models: ['google/gemini-flash-1.5-8b:free'],
    systemPrompt: 'You are a fast, helpful AI assistant. Provide concise and accurate answers.'
  },
  SMART: {
    mode: 'SMART',
    models: ['meta-llama/llama-3.3-70b-instruct:free'],
    systemPrompt: 'You are a Senior Prompt Engineer. Your goal is to create the most effective, clear, and high-performance prompt possible.'
    // Single-call for speed
  },
  CODE: {
    mode: 'CODE',
    models: ['deepseek/deepseek-r1:free', 'qwen/qwen-2.5-coder-32b-instruct:free'],
    systemPrompt: 'You are an expert logic architect and prompt engineer. Use deep reasoning to structure this prompt perfectly.',
    refinementPrompt: 'Review and improve the following prompt structure for maximum logical consistency, technical accuracy, and effectiveness. Maintain the original intent but elevate the quality to professional standards.'
  },
  CREATIVE: {
    mode: 'CREATIVE',
    models: ['google/gemini-flash-1.5-8b:free', 'gryphe/mythomax-l2-13b:free'],
    systemPrompt: 'You are a creative visionary. Express yourself with originality, flair, and an engaging tone.',
    refinementPrompt: 'Infuse more creativity, personality, and expressive flair into the following text. Make it more human-like and captivating.'
  }
};
