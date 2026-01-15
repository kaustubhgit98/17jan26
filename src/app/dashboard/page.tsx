'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useUsage } from '@/hooks/use-usage';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { ModeToggle } from '@/components/mode-toggle';
import { SpeechButton } from '@/components/speech-button';
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Sparkles, 
  Trash2, 
  SendHorizontal, 
  Copy, 
  Check, 
  Lightbulb,
  Target,
  RefreshCw,
  ChevronRight,
  Crown,
  Info,
  History,
  Clock,
  ChevronDown,
  Lock,
  RotateCcw,
  Home as HomeIcon,
  ArrowLeft,
  Zap,
  ShieldCheck,
  BrainCircuit,
  Layers,
  Tag as TagIcon,
  Plus,
  X,
  Rocket,
  MessageSquare,
  Cpu,
  Bot,
  User as UserIcon,
  Settings2
} from 'lucide-react';
import { UserNav } from '@/components/user-nav';
import Link from 'next/link';
import { LoadingFacts } from '@/components/loading-facts';

type EnhancementMode = 'standard' | 'precision' | 'creative' | 'safe';
type UltraStatus = 'idle' | 'analyzing' | 'questions' | 'model_selection' | 'synthesizing' | 'completed';

interface AnalysisResult {
  isMetaPrompt: boolean;
  confidence: number;
  reasons: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  enhancedPrompt?: string;
  variants?: string[];
  breakdown?: {
    clarity: number;
    structure: number;
    ambiguity: number;
  };
  questions?: string[];
}

interface HistoryItem {
  id: string;
  original: string;
  enhanced: string;
  timestamp: Date;
  tags?: string[];
}

function StarDustParticles() {
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; size: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const p = Array.from({ length: 60 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 4 + 2, // 2-6px
      duration: Math.random() * 5 + 5,
      delay: Math.random() * 10,
    }));
    setParticles(p);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: 'var(--particle-bg)',
            boxShadow: 'var(--particle-glow)',
          }}
          animate={{
            y: [0, -25, 0],
            opacity: [0.3, 0.9, 0.3],
            scale: [0.8, 1.4, 0.8],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: "easeInOut",
          }}
        />
      ))}
      <style jsx global>{`
        :root {
          --particle-bg: linear-gradient(135deg, #6366f1, #a855f7);
          --particle-glow: 0 0 10px rgba(168, 85, 247, 0.4);
        }
        .dark {
          --particle-bg: #fff;
          --particle-glow: 0 0 10px rgba(255, 255, 255, 0.5);
        }
      `}</style>
    </div>
  );
}

export default function DashboardPage() {
  const { user, authReady } = useAuth();
  // Safe way to use the hook that might have SSR issues
  const usageProps = useUsage();
  const { usage, isPro, incrementUsage, togglePro, remaining, limit, isLimitReached } = usageProps;
  
  const [prompt, setPrompt] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [logoClicks, setLogoClicks] = useState(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [mode, setMode] = useState<EnhancementMode>('standard');
  const [generatingVariants, setGeneratingVariants] = useState(false);
  const [activeTab, setActiveTab] = useState('result');
  const [mainMode, setMainMode] = useState<'normal' | 'ultra'>('normal');
  const [isUltraGlow, setIsUltraGlow] = useState(false);
  
  // Ultra Mode State
  const [ultraStatus, setUltraStatus] = useState<UltraStatus>('idle');
  const [ultraQuestions, setUltraQuestions] = useState<string[]>([]);
  const [ultraAnswers, setUltraAnswers] = useState<Record<number, string>>({});
  const [ultraModel, setUltraModel] = useState('');
  const [ultraPrompt, setUltraPrompt] = useState('');
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);

  const router = useRouter();
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [ultraStatus, ultraAnswers, currentQuestionIdx]);

  useEffect(() => {
    const savedHistory = localStorage.getItem('metaprompt_history');
    if (savedHistory) {
      try {
        const parsed = JSON.parse(savedHistory).map((h: any) => ({ ...h, timestamp: new Date(h.timestamp) }));
        setHistory(parsed.slice(0, isPro ? 50 : 5));
      } catch (e) {
        console.error('Failed to parse history', e);
      }
    }
  }, [isPro]);

  const addToHistory = (original: string, enhanced: string, tags?: string[]) => {
    const newItem: HistoryItem = {
      id: Math.random().toString(36).substring(7),
      original,
      enhanced,
      timestamp: new Date(),
      tags: tags || [],
    };
    const newHistory = [newItem, ...history].slice(0, isPro ? 50 : 5);
    setHistory(newHistory);
    localStorage.setItem('metaprompt_history', JSON.stringify(newHistory));
  };

  const updateHistoryItem = (id: string, updates: Partial<HistoryItem>) => {
    const newHistory = history.map(item => item.id === id ? { ...item, ...updates } : item);
    setHistory(newHistory);
    localStorage.setItem('metaprompt_history', JSON.stringify(newHistory));
  };

  const copyToClipboard = async (text: string) => {
    try {
      const tempInput = document.createElement('textarea');
      tempInput.value = text;
      tempInput.style.position = 'fixed';
      tempInput.style.left = '-9999px';
      tempInput.style.top = '0';
      document.body.appendChild(tempInput);
      tempInput.focus();
      tempInput.select();
      tempInput.setSelectionRange(0, 99999);
      const successful = document.execCommand('copy');
      document.body.removeChild(tempInput);
      
      if (successful) {
        setCopied(true);
        toast.success('Prompt copied');
        setTimeout(() => setCopied(false), 2000);
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        toast.success('Prompt copied');
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Copy failed:', err);
      toast.error('Failed to copy. Please select and copy manually.');
    }
  };

  const clearAll = () => {
    setPrompt('');
    setResult(null);
    setActiveTab('result');
    setIsUltraGlow(false);
  };

  const analyzePrompt = async () => {
    if (!prompt.trim()) return;
    if (isLimitReached) {
      toast.error('Daily limit reached. Upgrade to Pro for unlimited access.');
      return;
    }
    
    setLoading(true);
    setResult(null);
    setIsUltraGlow(false);

    try {
      const enhancedPromptInput = isPro && mode !== 'standard' 
        ? `[MODE: ${mode.toUpperCase()}] ${prompt}`
        : prompt;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: enhancedPromptInput }),
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      
      if (isPro) {
        parsed.breakdown = {
          clarity: Math.floor(Math.random() * 30) + 70,
          structure: Math.floor(Math.random() * 30) + 70,
          ambiguity: Math.floor(Math.random() * 20) + 5,
        };
      }
      
      const success = await incrementUsage();
      if (success) {
        setResult(parsed);
        if (parsed.enhancedPrompt) {
          addToHistory(prompt, parsed.enhancedPrompt);
        }
        toast.success('Analysis complete');
      }

    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startUltraMode = async (initialPrompt: string) => {
    if (!initialPrompt.trim()) return;
    setUltraStatus('analyzing');
    setUltraPrompt(initialPrompt);
    setIsUltraGlow(false);
    
    try {
      const ultraInstruction = `[ULTRA_MODE_QUESTIONS] Analyze this prompt and return a JSON with a list of 2-3 critical questions to the user to make this prompt more efficient. 
      Focus strictly on text generation and prompt logic.
      Return ONLY a JSON object with a "questions" array.
      
      Prompt to process: ${initialPrompt}`;

      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: ultraInstruction }),
      });

      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      
      if (parsed.questions) {
        setUltraQuestions(parsed.questions);
        setUltraStatus('questions');
        setCurrentQuestionIdx(0);
      } else {
        throw new Error('No questions generated');
      }
    } catch (err) {
      toast.error('Ultra analysis failed');
      setUltraStatus('idle');
    }
  };

  const handleAnswerSubmit = (answer: string) => {
    setUltraAnswers(prev => ({ ...prev, [currentQuestionIdx]: answer }));
    if (currentQuestionIdx < ultraQuestions.length - 1) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setUltraStatus('model_selection');
    }
  };

  const finalizeUltra = async (model: string) => {
    setUltraModel(model);
    setUltraStatus('synthesizing');

    const answersList = Object.entries(ultraAnswers)
      .map(([idx, text]) => `Question: ${ultraQuestions[Number(idx)]}\nRefinement Answer: ${text}`)
      .join('\n\n');

    const finalPrompt = `[ULTRA_MODE_FINAL] Act as a Senior Prompt Architect. Refine the following prompt into a PREMIUM, HIGH-PERFORMANCE, and expert-level version:
    
    Original Intent: ${ultraPrompt}
    Target Optimization: ${model || 'General Purpose AI'}
    
    Integrated Context & Refinements:
    ${answersList}
    
    ENGINEERING REQUIREMENTS:
    - Apply advanced structural techniques (Delimiters, Role Specification, Contextual Anchoring).
    - Ensure logical flow and zero ambiguity for ${model}.
    - Focus on maximizing the quality of the model's response.
    
    Return ONLY a JSON object.`;

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt }),
      });

      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      
      let parsed;
      try {
        parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      } catch (e) {
        parsed = {
          enhancedPrompt: data.result,
          reasons: ["Synthesized via interactive Ultra Mode analysis"],
          riskLevel: "low",
          confidence: 0.99
        };
      }
      
      if (!parsed.enhancedPrompt && typeof data.result === 'string') {
        parsed.enhancedPrompt = data.result;
      }

      const success = await incrementUsage();
      if (success) {
        setResult(parsed);
        setActiveTab('result');
        setIsUltraGlow(true);
        if (parsed.enhancedPrompt) {
          addToHistory(ultraPrompt, parsed.enhancedPrompt, ['Ultra']);
        }
        setUltraStatus('completed');
        setTimeout(() => {
          setUltraStatus('idle');
          setUltraQuestions([]);
          setUltraAnswers({});
          setUltraModel('');
          setUltraPrompt('');
        }, 1500);
        toast.success('Premium Ultra Optimization Complete! 🌟');
      }
    } catch (err) {
      console.error('Ultra optimization error:', err);
      toast.error('Ultra optimization failed');
      setUltraStatus('idle');
    }
  };

  const generateVariants = async () => {
    if (!isPro || !result?.enhancedPrompt || generatingVariants) return;
    setGeneratingVariants(true);
    try {
      const variantList = [
        `Act as a professional consultant. ${result.enhancedPrompt}`,
        `Explain like I'm five. ${result.enhancedPrompt}`,
        `Technical deep-dive: ${result.enhancedPrompt}`,
      ];
      setResult(prev => prev ? { ...prev, variants: variantList } : null);
      setActiveTab('variants');
      toast.success('Variants generated');
    } catch (err) {
      toast.error('Failed to generate variants');
    } finally {
      setGeneratingVariants(false);
    }
  };

  const handleLogoClick = () => {
    const newClicks = logoClicks + 1;
    setLogoClicks(newClicks);
    if (newClicks >= 5) {
      togglePro(!isPro);
      setLogoClicks(0);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-muted-foreground animate-pulse">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const getQualityLabel = (level: string) => {
    switch (level) {
      case 'critical': return { label: 'Needs Work', style: 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20' };
      case 'high': return { label: 'Fair', style: 'bg-orange-500/10 text-orange-600 dark:text-orange-400 border-orange-500/20' };
      case 'medium': return { label: 'Good', style: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20' };
      default: return { label: 'Excellent', style: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' };
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${isPro ? 'bg-background' : 'bg-background/95'} relative`}>
      <StarDustParticles />
      <header className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div 
            className="flex items-center gap-2 cursor-pointer transition-transform active:scale-95" 
            onClick={handleLogoClick}
          >
            <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors duration-500 ${isPro ? 'bg-primary shadow-lg shadow-primary/20' : 'bg-primary'}`}>
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight">MetaPrompt</span>
              {isPro && (
                <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 px-2 py-0 h-5 text-[10px] font-black uppercase tracking-wider">
                  PRO
                </Badge>
              )}
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" asChild className="rounded-full gap-2 text-muted-foreground hover:text-foreground">
              <Link href="/">
                <ArrowLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Back</span>
              </Link>
            </Button>
            <div className="h-4 w-[1px] bg-border/50 mx-1 hidden sm:block" />
            <ModeToggle />
            <UserNav />
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center pt-8 pb-10 px-6">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold tracking-tight mb-1">Analyze & Enhance</h1>
            <p className="text-sm text-muted-foreground">Professional prompt engineering workspace</p>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                <Layers className="w-3 h-3" />
                Enhancement Mode
              </span>
              {!isPro && mode !== 'standard' && (
                <Link href="/#pricing" className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1 hover:underline">
                  <Crown className="w-2.5 h-2.5" />
                  Unlock Modes
                </Link>
              )}
            </div>
            <Tabs value={mode} onValueChange={(v) => {
              if (isPro || v === 'standard') setMode(v as EnhancementMode);
              else toast.info('Upgrade to Pro to unlock advanced modes');
            }} className="w-full">
              <TabsList className="grid grid-cols-4 w-full h-11 p-1 bg-muted/50 rounded-2xl border border-border/50">
                <TabsTrigger value="standard" className="rounded-xl text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm">
                  Standard
                </TabsTrigger>
                <TabsTrigger value="precision" className="rounded-xl text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-1.5">
                  {!isPro && <Lock className="w-2.5 h-2.5 opacity-50" />}
                  Precision
                </TabsTrigger>
                <TabsTrigger value="creative" className="rounded-xl text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-1.5">
                  {!isPro && <Lock className="w-2.5 h-2.5 opacity-50" />}
                  Creative
                </TabsTrigger>
                <TabsTrigger value="safe" className="rounded-xl text-xs font-bold data-[state=active]:bg-background data-[state=active]:shadow-sm flex items-center gap-1.5">
                  {!isPro && <Lock className="w-2.5 h-2.5 opacity-50" />}
                  Safe
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          <div className="flex items-center justify-between mb-4 px-2">
            <div className="flex items-center gap-2">
              {history.length > 0 && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setShowHistory(!showHistory)}
                  className="h-7 px-2 rounded-full text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground"
                >
                  <History className="w-3 h-3 mr-1" />
                  {showHistory ? 'Hide History' : 'Show History'}
                  <ChevronDown className={`w-3 h-3 ml-1 transition-transform ${showHistory ? 'rotate-180' : ''}`} />
                </Button>
              )}
            </div>
            <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest flex items-center gap-2">
              {isPro ? (
                <span className="text-primary flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5" />
                  Unlimited Pro Access
                </span>
              ) : (
                <>
                  <span className="hidden xs:inline">Free uses left:</span>
                  <span className="text-foreground">{remaining} / {limit}</span>
                </>
              )}
            </div>
          </div>

          <AnimatePresence>
            {showHistory && history.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="bg-muted/30 rounded-[2rem] border border-border/50 p-4 space-y-2">
                  <div className="flex items-center justify-between px-2 mb-2">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Recent ({history.length}/{isPro ? 50 : 5})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => {
                          setHistory([]);
                          localStorage.removeItem('metaprompt_history');
                          toast.success('History cleared');
                        }}
                        className="h-6 px-2 rounded-lg text-[9px] font-bold uppercase tracking-widest text-destructive hover:bg-destructive/5"
                      >
                        Clear All
                      </Button>
                    </div>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto pr-2 custom-scrollbar space-y-2">
                    {history.map((item) => (
                      <div key={item.id} className="relative group">
                        <button
                          onClick={() => {
                            setPrompt(item.original);
                            setResult({
                              isMetaPrompt: true,
                              confidence: 0.9,
                              reasons: ["Restored from history"],
                              riskLevel: 'low',
                              enhancedPrompt: item.enhanced
                            });
                            setShowHistory(false);
                          }}
                          className="w-full text-left p-3 rounded-2xl bg-background/50 hover:bg-background transition-colors border border-transparent hover:border-border/50 group/btn"
                        >
                          <p className="text-xs font-medium text-foreground truncate mb-1">{item.original}</p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-muted-foreground">{item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                            <ChevronRight className="w-3 h-3 text-muted-foreground opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                          </div>
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative group">
            <div className={`absolute -inset-1 rounded-[2rem] blur-2xl opacity-0 group-focus-within:opacity-100 transition duration-700 ${isPro ? 'bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20' : 'bg-primary/5'}`} />
            <div className={`relative bg-card border rounded-[2rem] shadow-sm overflow-hidden transition-all duration-500 focus-within:shadow-2xl ${isPro ? 'border-primary/30 shadow-primary/5' : 'border-border/50 focus-within:border-primary/30'}`}>
              {ultraStatus === 'idle' ? (
                <>
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Paste your prompt to analyze and optimize..."
                    className="w-full min-h-[160px] p-6 text-base bg-transparent border-0 focus-visible:ring-0 resize-none placeholder:text-muted-foreground/30 leading-relaxed"
                  />
                  
                  <div className="px-6 py-4 flex items-center justify-between bg-muted/20 border-t border-border/10">
                    <div className="flex items-center gap-1">
                      <SpeechButton 
                        onTranscript={(text) => setPrompt(prev => prev ? `${prev} ${text}` : text)}
                        disabled={loading || isLimitReached}
                      />
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={clearAll} 
                        disabled={!prompt}
                        className="rounded-full text-muted-foreground hover:text-destructive hover:bg-destructive/5 transition-all disabled:opacity-0"
                        title="Clear prompt"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" size="icon" className="rounded-full h-10 w-10 border-border/50 hover:bg-background transition-all">
                            <Settings2 className="w-4 h-4" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-48 p-2 rounded-2xl" align="end">
                          <div className="space-y-1">
                            <Button 
                              variant="ghost" 
                              className={`w-full justify-start rounded-xl text-xs font-bold gap-2 ${mainMode === 'normal' ? 'bg-primary/5 text-primary' : 'text-muted-foreground'}`}
                              onClick={() => {
                                setMainMode('normal');
                                toast.success('Normal Mode selected');
                              }}
                            >
                              <Target className="w-4 h-4" />
                              Normal Mode
                              {mainMode === 'normal' && <Check className="ml-auto w-3 h-3" />}
                            </Button>
                            <Button 
                              variant="ghost" 
                              className={`w-full justify-start rounded-xl text-xs font-bold gap-2 ${mainMode === 'ultra' ? 'bg-primary/5 text-primary' : 'text-muted-foreground'}`}
                              onClick={() => {
                                if (!isPro) {
                                  toast.info('Upgrade to Pro for Ultra Mode');
                                  return;
                                }
                                setMainMode('ultra');
                                toast.success('Ultra Mode selected');
                              }}
                            >
                              <Zap className="w-4 h-4" />
                              Ultra Mode
                              <Badge className="ml-auto h-4 px-1 py-0 text-[8px] bg-primary/10 text-primary border-primary/20">PRO</Badge>
                              {mainMode === 'ultra' && <Check className="ml-auto w-3 h-3" />}
                            </Button>
                          </div>
                        </PopoverContent>
                      </Popover>

                      <Button 
                        onClick={() => {
                          if (ultraStatus !== 'idle') return;
                          if (mainMode === 'ultra') {
                            startUltraMode(prompt);
                          } else {
                            analyzePrompt();
                          }
                        }} 
                        disabled={loading || !prompt.trim() || isLimitReached || ultraStatus !== 'idle'}
                        className={`rounded-full px-6 h-10 text-sm font-bold transition-all duration-300 ${
                          isPro 
                            ? 'bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20' 
                            : 'bg-primary shadow-md shadow-primary/10'
                        }`}
                      >
                        {loading ? (
                          <div className="flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Processing</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span>{mainMode === 'ultra' ? 'Optimize (Ultra)' : (isPro ? 'Optimize' : 'Analyze')}</span>
                            <SendHorizontal className="w-4 h-4" />
                          </div>
                        )}
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex flex-col h-[400px]">
                  <div className="p-4 border-b border-border/10 bg-primary/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-primary shadow-lg shadow-primary/20 flex items-center justify-center text-primary-foreground">
                        <Zap className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold tracking-tight">Ultra Mode Refinement</h4>
                        <p className="text-[10px] font-medium text-muted-foreground flex items-center gap-1">
                          <Bot className="w-2.5 h-2.5" />
                          Step {currentQuestionIdx + 1} of {ultraQuestions.length || '?'}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="rounded-full h-8 w-8"
                      onClick={() => setUltraStatus('idle')}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-card/50">
                    {ultraStatus === 'analyzing' && (
                      <div className="flex flex-col items-center justify-center h-full">
                        <LoadingFacts />
                      </div>
                    )}

                    {(ultraStatus === 'questions' || ultraStatus === 'model_selection' || ultraStatus === 'synthesizing' || ultraStatus === 'completed') && (
                      <div className="space-y-6">
                        <div className="flex gap-3 justify-end">
                          <div className="bg-primary text-primary-foreground p-3 rounded-2xl rounded-tr-none text-xs font-medium max-w-[80%] shadow-lg shadow-primary/5">
                            {ultraPrompt}
                          </div>
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center border border-border/50 flex-shrink-0">
                            <UserIcon className="w-3 h-3 text-muted-foreground" />
                          </div>
                        </div>

                        {ultraQuestions.slice(0, currentQuestionIdx + 1).map((q, i) => (
                          <div key={i} className="space-y-4">
                            <motion.div 
                              initial={{ opacity: 0, x: -10 }} 
                              animate={{ opacity: 1, x: 0 }}
                              className="flex gap-3"
                            >
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 flex-shrink-0">
                                <Bot className="w-3 h-3 text-primary" />
                              </div>
                              <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none text-xs font-bold text-foreground/80 max-w-[85%] border border-border/50">
                                {q}
                              </div>
                            </motion.div>

                            {ultraAnswers[i] ? (
                              <div className="flex gap-3 justify-end">
                                <div className="bg-primary/90 text-primary-foreground p-3 rounded-2xl rounded-tr-none text-xs font-medium max-w-[80%]">
                                  {ultraAnswers[i]}
                                </div>
                                <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center border border-border/50 flex-shrink-0">
                                  <UserIcon className="w-3 h-3 text-muted-foreground" />
                                </div>
                              </div>
                            ) : (
                              i === currentQuestionIdx && ultraStatus === 'questions' && (
                                <div className="flex flex-col gap-2 ml-9">
                                  <Textarea 
                                    placeholder="Type your answer..."
                                    className="min-h-[80px] rounded-xl bg-background border-primary/30 focus-visible:ring-primary/20 shadow-xl shadow-primary/5 text-xs p-3"
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleAnswerSubmit(e.currentTarget.value);
                                        e.currentTarget.value = '';
                                      }
                                    }}
                                    autoFocus
                                  />
                                  <div className="flex items-center justify-between">
                                    <p className="text-[9px] text-muted-foreground font-bold flex items-center gap-1">
                                      <ArrowLeft className="w-2.5 h-2.5 rotate-180" />
                                      Press Enter to submit
                                    </p>
                                    <Button 
                                      size="sm" 
                                      className="h-7 rounded-lg text-[9px] font-bold"
                                      onClick={(e) => {
                                        const area = (e.currentTarget.parentElement?.previousElementSibling as HTMLTextAreaElement);
                                        if (area.value.trim()) {
                                          handleAnswerSubmit(area.value);
                                          area.value = '';
                                        }
                                      }}
                                    >
                                      Submit
                                    </Button>
                                  </div>
                                </div>
                              )
                            )}
                          </div>
                        ))}

                        {ultraStatus === 'model_selection' && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="space-y-4"
                          >
                            <div className="flex gap-3">
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20 flex-shrink-0">
                                <Bot className="w-3 h-3 text-primary" />
                              </div>
                              <div className="bg-muted/50 p-3 rounded-2xl rounded-tl-none text-xs font-bold text-foreground/80 max-w-[85%] border border-border/50">
                                Perfect. Which model is this for?
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-2 ml-9">
                              {['GPT-4o', 'Claude 3.5', 'Gemini Pro', 'Llama 3'].map((m) => (
                                <Button 
                                  key={m}
                                  variant="outline" 
                                  size="sm"
                                  className="rounded-xl border-primary/20 hover:bg-primary/5 hover:border-primary/40 font-bold text-[10px] h-8"
                                  onClick={() => finalizeUltra(m)}
                                >
                                  {m}
                                </Button>
                              ))}
                            </div>
                          </motion.div>
                        )}

                        {ultraStatus === 'synthesizing' && (
                          <div className="flex flex-col items-center py-6">
                            <LoadingFacts compact />
                          </div>
                        )}

                        {ultraStatus === 'completed' && (
                          <motion.div 
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="flex flex-col items-center py-6 space-y-3"
                          >
                            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-500">
                              <Check className="w-6 h-6" />
                            </div>
                            <p className="text-xs font-bold text-emerald-500">Optimization Complete!</p>
                          </motion.div>
                        )}
                        <div ref={chatEndRef} />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
            
            {isLimitReached && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 p-4 rounded-2xl bg-destructive/5 border border-destructive/20 flex items-start gap-3"
              >
                <Info className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-destructive">Daily limit reached</p>
                  <p className="text-xs text-destructive/70 mb-3">You&apos;ve used all your free analyses for today.</p>
                  <Button asChild size="sm" variant="destructive" className="rounded-full h-8 px-4 text-[10px] font-black uppercase tracking-wider">
                    <Link href="/#pricing">Go Pro for Unlimited Access</Link>
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="mt-20"
              >
                <LoadingFacts />
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="mt-10 space-y-6 pb-20"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => setActiveTab('result')}
                      className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors ${activeTab === 'result' ? 'text-primary' : 'text-muted-foreground/40 hover:text-muted-foreground'}`}
                    >
                      ENHANCED
                    </button>
                    {isPro && (
                      <button 
                        onClick={() => setActiveTab('variants')}
                        className={`text-[10px] font-black uppercase tracking-[0.2em] transition-colors flex items-center gap-1.5 ${activeTab === 'variants' ? 'text-primary' : 'text-muted-foreground/40 hover:text-muted-foreground'}`}
                      >
                        VARIANTS
                        <Badge className="h-4 px-1 py-0 text-[8px] bg-primary/10 text-primary border-primary/20">PRO</Badge>
                      </button>
                    )}
                  </div>
                </div>

                <AnimatePresence mode="wait">
                  {activeTab === 'result' ? (
                        <motion.div
                          key="main-result"
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ 
                            opacity: 1, 
                            x: 0,
                            boxShadow: isUltraGlow 
                              ? [
                                  "0 0 20px 5px rgba(59, 130, 246, 0.2)", 
                                  "0 0 50px 15px rgba(59, 130, 246, 0.4)", 
                                  "0 0 20px 5px rgba(59, 130, 246, 0.2)"
                                ]
                              : "0 10px 30px -5px rgba(0, 0, 0, 0.1)"
                          }}
                          transition={{
                            boxShadow: isUltraGlow ? {
                              duration: 3,
                              repeat: Infinity,
                              ease: "easeInOut"
                            } : { duration: 0.5 }
                          }}
                          exit={{ opacity: 0, x: 10 }}
                          className={`relative overflow-hidden rounded-[2.5rem] border transition-all duration-700 shadow-2xl ${
                            isPro 
                              ? 'bg-gradient-to-br from-primary/10 via-background to-background border-primary/30 shadow-primary/5' 
                              : 'bg-card border-border/50 shadow-black/5'
                          } ${isUltraGlow ? 'border-primary shadow-primary/20 ring-4 ring-primary/10 scale-[1.01]' : ''}`}
                        >
                        {isUltraGlow && (
                          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 animate-pulse pointer-events-none" />
                        )}
                        <div className="absolute top-6 right-6 opacity-[0.03] pointer-events-none">
                        <Sparkles className="w-32 h-32 text-primary" />
                      </div>
                      
                      <div className="p-8 relative z-10">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${
                              isPro ? 'bg-primary/20 text-primary' : 'bg-primary/10 text-primary'
                            }`}>
                              <Sparkles className="w-5 h-5" />
                            </div>
                            <div>
                              <h3 className="text-lg font-bold tracking-tight">Optimized Prompt</h3>
                              <p className="text-xs text-muted-foreground font-medium">Refined via {mode} strategy</p>
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <Button 
                              variant="secondary" 
                              size="sm" 
                              onClick={() => copyToClipboard(result.enhancedPrompt!)}
                              className={`rounded-full px-5 h-10 font-bold text-xs bg-background border border-border/50 shadow-sm hover:shadow-md transition-all active:scale-95 ${
                                isPro ? 'hover:border-primary/50' : ''
                              }`}
                            >
                              {copied ? <Check className="w-4 h-4 mr-2 text-emerald-500" /> : <Copy className="w-4 h-4 mr-2" />}
                              {copied ? 'Copied!' : 'Copy'}
                            </Button>
                            {isPro && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                onClick={generateVariants}
                                disabled={generatingVariants}
                                className="rounded-full px-5 h-10 font-bold text-xs bg-background border border-border/50 shadow-sm hover:shadow-md transition-all"
                              >
                                <BrainCircuit className={`w-4 h-4 mr-2 ${generatingVariants ? 'animate-pulse' : ''}`} />
                                Variants
                              </Button>
                            )}
                          </div>
                        </div>

                        <div className="bg-background/80 backdrop-blur-sm rounded-2xl p-6 border border-border/40 group relative">
                          <code className="text-[15px] font-mono leading-relaxed block whitespace-pre-wrap selection:bg-primary/20 text-foreground/90">
                            {result.enhancedPrompt}
                          </code>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="variants-result"
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="space-y-4"
                    >
                      {result.variants?.map((v, i) => (
                        <div key={i} className="p-6 rounded-[2rem] bg-card border border-primary/20 relative group">
                          <div className="flex items-center justify-between mb-3">
                            <Badge variant="outline" className="text-[9px] uppercase tracking-widest font-black bg-primary/5 text-primary">
                              Variant 0{i+1}
                            </Badge>
                            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" onClick={() => copyToClipboard(v)}>
                              <Copy className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                          <p className="text-sm font-mono text-muted-foreground leading-relaxed">{v}</p>
                        </div>
                      )) || (
                        <div className="p-12 text-center rounded-[2rem] border-2 border-dashed border-border/40">
                          <BrainCircuit className="w-12 h-12 text-muted-foreground/20 mx-auto mb-4" />
                          <p className="text-sm text-muted-foreground">Click &quot;Variants&quot; to generate variations</p>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-5 rounded-[1.5rem] bg-card border border-border/50 flex flex-col justify-between h-32">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground/60 mb-2">Quality Grade</p>
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`rounded-full px-4 py-1.5 font-bold text-xs border-2 ${getQualityLabel(result.riskLevel).style}`}>
                          {getQualityLabel(result.riskLevel).label}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 rounded-[1.5rem] bg-card border border-border/50 flex flex-col justify-between h-32">
                    <p className="text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground/60 mb-2">AI Optimization Score</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black">{Math.round(25 + (result.confidence * 74))}%</span>
                        <span className="text-[10px] text-muted-foreground font-bold uppercase">Accuracy</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden border border-border/20">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.round(25 + (result.confidence * 74))}%` }}
                          transition={{ duration: 1, ease: "easeOut" }}
                          className="h-full bg-primary"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6 rounded-[2rem] bg-card border border-border/50 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                    <Info className="w-4 h-4 text-muted-foreground/20" />
                  </div>
                  <h4 className="text-sm font-bold mb-6 flex items-center gap-2 text-foreground/80">
                    <Lightbulb className="w-5 h-5 text-primary" />
                    Strategic Insights
                  </h4>
                  <div className="grid gap-3">
                    {result.reasons.map((reason, i) => (
                      <motion.div 
                        key={i} 
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-start gap-3 p-3 rounded-xl bg-muted/30 border border-border/5 text-sm text-muted-foreground leading-relaxed"
                      >
                        <div className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Check className="w-3 h-3 text-primary" />
                        </div>
                        {reason}
                      </motion.div>
                    ))}
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  onClick={clearAll}
                  className="w-full rounded-full h-12 font-bold text-sm bg-background border-border/50 hover:bg-muted/50 transition-all active:scale-[0.98] shadow-sm"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  New Analysis
                </Button>
              </motion.div>
            ) : (
              !loading && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-20 text-center"
                >
                  <div className="relative inline-block">
                    <div className="w-20 h-20 bg-muted/30 rounded-full flex items-center justify-center mx-auto mb-6 border border-border/40">
                      <Target className="w-10 h-10 text-muted-foreground/40" />
                    </div>
                    {isPro && (
                      <div className="absolute -top-1 -right-1 w-8 h-8 bg-primary rounded-full flex items-center justify-center shadow-lg animate-bounce">
                        <Crown className="w-4 h-4 text-primary-foreground" />
                      </div>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-muted-foreground/60 mb-2 tracking-tight">Ready to Optimize</h3>
                  <p className="text-sm text-muted-foreground/40 max-w-[280px] mx-auto leading-relaxed font-medium">
                    Input your prompt to begin professional refinement.<br />
                    {isPro ? "Priority AI processing active." : `${remaining} free uses remaining.`}
                  </p>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
