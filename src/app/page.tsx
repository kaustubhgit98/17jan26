'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Sparkles, 
  Target, 
  Copy, 
  Check,
  Lock,
  SendHorizontal,
  Crown,
  Zap,
  Rocket,
  BrainCircuit,
  BarChart3,
  History as HistoryIcon,
  Tag as TagIcon,
  Clock
} from 'lucide-react';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ModeToggle } from '@/components/mode-toggle';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth-provider';
import { useUsage } from '@/hooks/use-usage';
import { Badge } from '@/components/ui/badge';

const DEMO_USED_KEY = 'metaprompt_demo_used';

interface AnalysisResult {
  isMetaPrompt: boolean;
  confidence: number;
  reasons: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  enhancedPrompt?: string;
}

export default function Home() {
  const { user } = useAuth();
  const { isPro, proDemoUsed, proDemoActive, timeLeftFormatted, startProDemo, endProDemo } = useUsage();
  const [demoUsed, setDemoUsed] = useState(false);
  const [demoPrompt, setDemoPrompt] = useState('');
  const [demoResult, setDemoResult] = useState<AnalysisResult | null>(null);
  const [demoLoading, setDemoLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const used = localStorage.getItem(DEMO_USED_KEY);
    if (used) {
      setDemoUsed(true);
      try {
        const savedResult = localStorage.getItem('metaprompt_demo_result');
        if (savedResult) setDemoResult(JSON.parse(savedResult));
      } catch {}
    }
  }, []);

  const runDemo = async () => {
    if (!demoPrompt.trim() || demoUsed) return;
    
    setDemoLoading(true);
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: demoPrompt }),
      });

      if (!response.ok) throw new Error('API request failed');

      const data = await response.json();
      const parsed = typeof data.result === 'string' ? JSON.parse(data.result) : data.result;
      setDemoResult(parsed);
      localStorage.setItem(DEMO_USED_KEY, 'true');
      localStorage.setItem('metaprompt_demo_result', JSON.stringify(parsed));
      setDemoUsed(true);
      toast.success('Analysis complete');
    } catch (err) {
      console.error('Demo error:', err);
      toast.error('Analysis failed. Please try again.');
    } finally {
      setDemoLoading(false);
    }
  };

    const copyToClipboard = async (text: string) => {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          toast.success('Copied to clipboard');
          setTimeout(() => setCopied(false), 2000);
          return;
        }
        
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        textArea.style.top = "-9999px";
        textArea.style.opacity = "0";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        
        const successful = document.execCommand('copy');
        document.body.removeChild(textArea);
        
        if (successful) {
          setCopied(true);
          toast.success('Copied to clipboard');
          setTimeout(() => setCopied(false), 2000);
        } else {
          throw new Error('execCommand failed');
        }
      } catch (err) {
        console.error('Copy failed:', err);
        toast.error('Failed to copy. Please select and copy manually.');
      }
    };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const } },
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/10">
      <nav className="fixed top-0 w-full z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold tracking-tight">MetaPrompt</span>
          </div>
          <div className="flex items-center gap-6">
            {user ? (
              <UserNav />
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Sign In
                </Link>
                <Button asChild size="sm" className="rounded-full px-5">
                  <Link href="/signup">Get Started</Link>
                </Button>
              </>
            )}
            <div className="pl-4 border-l border-border/50">
              <ModeToggle />
            </div>
          </div>
        </div>
      </nav>

      <main className="pt-28 pb-20">
        <section className="max-w-6xl mx-auto px-6">
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="text-center mb-16"
          >
            <motion.div variants={item} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium mb-6 border border-border/50">
              <Sparkles className="w-3 h-3" />
              Analyze • Refine • Elevate
            </motion.div>
            
            {user ? (
              <>
                <motion.h1 variants={item} className="text-4xl md:text-6xl font-bold tracking-tight mb-6 max-w-3xl mx-auto leading-[1.1]">
                  Unleash the Full Power of<br />
                  <span className="text-primary">Your AI Interactions</span>
                </motion.h1>
                <motion.p variants={item} className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
                  Welcome back, <span className="text-foreground font-semibold">{user.email}</span>. {isPro ? 'Enjoy your unlimited priority access.' : 'Experience the pro features with our one-time demo.'}
                </motion.p>
                <motion.div variants={item} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button asChild size="lg" className="h-12 px-8 rounded-full text-base font-semibold shadow-lg shadow-primary/10">
                    <Link href="/dashboard" className="flex items-center gap-2">
                      Go to Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  {!isPro && (
                    <Button variant="outline" size="lg" className="h-12 px-8 rounded-full text-base font-semibold border-primary/20 hover:bg-primary/5 text-primary" asChild>
                      <a href="#pricing" className="flex items-center gap-2">
                        <Crown className="w-4 h-4" />
                        Go Pro Now
                      </a>
                    </Button>
                  )}
                </motion.div>
              </>
            ) : (
              <>
                <motion.h1 variants={item} className="text-4xl md:text-6xl font-bold tracking-tight mb-6 max-w-3xl mx-auto leading-[1.1]">
                  Enhance Your Prompts<br />
                  <span className="text-muted-foreground/50">Before You Use Them</span>
                </motion.h1>
                
                <motion.p variants={item} className="text-lg text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed">
                  Analyze prompt clarity, structure, and intent. Get AI-optimized versions that deliver better results from any LLM.
                </motion.p>

                <motion.div variants={item} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button asChild size="lg" className="h-12 px-8 rounded-full text-base font-semibold shadow-lg shadow-primary/10">
                    <Link href="/signup" className="flex items-center gap-2">
                      Get Started Free
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </Button>
                  <Button variant="outline" size="lg" className="h-12 px-8 rounded-full text-base font-semibold" asChild>
                    <a href="#pricing">View Pricing</a>
                  </Button>
                </motion.div>
              </>
            )}
          </motion.div>

          <motion.div 
            id="demo"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-24 scroll-mt-24"
          >
            {user ? (
              <div className="bg-card border border-border/50 rounded-[2.5rem] p-8 md:p-12 relative overflow-hidden shadow-2xl shadow-primary/5">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32" />
                
                <div className="relative z-10">
                  <div className="text-center mb-10">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-4">
                      {isPro && !proDemoActive ? <Crown className="w-3 h-3" /> : (proDemoActive ? <Rocket className="w-3 h-3" /> : <Zap className="w-3 h-3" />)}
                      {isPro && !proDemoActive ? "PRO MEMBER" : (proDemoActive ? `DEMO ACTIVE: ${timeLeftFormatted}` : "PRO POWER")}
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
                      {isPro && !proDemoActive 
                        ? "You're a Pro Member" 
                        : (proDemoActive 
                            ? "Pro Demo in Progress" 
                            : (proDemoUsed ? "Ready to Go Permanent?" : "Experience Pro Features"))}
                    </h2>
                    <p className="text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed text-lg">
                      {isPro && !proDemoActive
                        ? "You're enjoying the full power of MetaPrompt with unlimited priority analysis, all advanced modes, and expert strategic insights."
                        : proDemoActive 
                            ? `You have ${timeLeftFormatted} left to explore all premium modes and unlimited analysis.`
                            : (proDemoUsed
                                ? "You've experienced the power of Pro. Upgrade for just $1 to unlock permanent unlimited access to all features."
                                : "Unlock the full potential of MetaPrompt for 30 minutes. No commitment, just pure performance.")}
                    </p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12 max-w-3xl mx-auto">
                      {[
                        { icon: BrainCircuit, label: "Advanced Modes" },
                        { icon: BarChart3, label: "Quality Insights" },
                        { icon: HistoryIcon, label: "Full History" },
                        { icon: TagIcon, label: "Organization" }
                      ].map((feature, i) => (
                        <div key={i} className={`flex flex-col items-center gap-2 p-4 rounded-2xl bg-muted/30 border border-border/50 ${!isPro && !proDemoActive ? 'opacity-40' : ''}`}>
                          <feature.icon className="w-6 h-6 text-primary" />
                          <span className="text-xs font-bold">{feature.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      {isPro && !proDemoActive ? (
                        <Button asChild size="lg" className="rounded-full px-10 h-14 text-lg font-bold shadow-xl shadow-primary/20 bg-primary hover:scale-[1.02] transition-transform">
                          <Link href="/dashboard" className="flex items-center gap-2">
                            <Rocket className="w-5 h-5" />
                            Go to Dashboard
                          </Link>
                        </Button>
                      ) : (
                        <>
                          <Button asChild size="lg" className="rounded-full px-10 h-14 text-lg font-bold shadow-xl shadow-primary/20 bg-primary hover:scale-[1.02] transition-transform">
                            <a href="#pricing" className="flex items-center gap-2">
                              <Crown className="w-5 h-5" />
                              {proDemoUsed ? "Upgrade to Pro" : "Go Pro for $1"}
                            </a>
                          </Button>
                          
                          {(!isPro || proDemoActive) && !proDemoUsed && (
                            <Button 
                              onClick={proDemoActive ? endProDemo : startProDemo}
                              size="lg" 
                              variant="outline"
                              className="rounded-full px-10 h-14 text-lg font-bold border-primary/20 hover:bg-primary/5 text-primary"
                            >
                              {proDemoActive ? "End Demo" : "Try Pro Demo"}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                    
                    {proDemoActive && (
                      <div className="mt-6 flex items-center justify-center gap-2 text-sm font-bold text-primary animate-pulse">
                        <Clock className="w-4 h-4" />
                        Time Remaining: {timeLeftFormatted}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center mb-10">
                  <h2 className="text-3xl font-bold tracking-tight mb-3">Try It Now</h2>
                  <p className="text-muted-foreground">
                    {demoUsed 
                      ? "You've used your free demo. Sign up to continue analyzing prompts."
                      : "Analyze one prompt for free — no signup required."}
                  </p>
                </div>

                <div className="relative">
                  {demoUsed && !demoResult && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-sm rounded-[2rem] z-10 flex items-center justify-center">
                      <div className="text-center p-8">
                        <Lock className="w-10 h-10 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground mb-4">Demo limit reached</p>
                        <Button asChild className="rounded-full">
                          <Link href="/signup">Create Free Account</Link>
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="bg-card border border-border/50 rounded-[2rem] shadow-lg overflow-hidden">
                    <Textarea
                      value={demoPrompt}
                      onChange={(e) => !demoUsed && setDemoPrompt(e.target.value)}
                      placeholder="Enter a prompt to analyze and enhance..."
                      disabled={demoUsed}
                      className="w-full min-h-[140px] p-6 text-base bg-transparent border-0 focus-visible:ring-0 resize-none placeholder:text-muted-foreground/40 leading-relaxed disabled:opacity-50"
                    />
                    
                    <div className="px-6 py-4 flex items-center justify-between bg-muted/30 border-t border-border/20">
                      <span className="text-xs text-muted-foreground">
                        {demoUsed ? 'Demo used' : 'One free analysis'}
                      </span>
                      
                      <Button 
                        onClick={runDemo}
                        disabled={demoLoading || !demoPrompt.trim() || demoUsed}
                        className="rounded-full px-6"
                      >
                        {demoLoading ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                            <span>Analyzing</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span>Analyze</span>
                            <SendHorizontal className="w-4 h-4" />
                          </div>
                        )}
                      </Button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {demoResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-8 space-y-6"
                      >
                        <div className="p-6 rounded-2xl bg-card border border-border/50">
                          <h4 className="text-sm font-bold mb-4 flex items-center gap-2">
                            <Target className="w-4 h-4 text-primary" />
                            Analysis Summary
                          </h4>
                          <div className="space-y-2">
                            {demoResult.reasons.slice(0, 3).map((reason, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                                {reason}
                              </div>
                            ))}
                          </div>
                        </div>

                        {demoResult.enhancedPrompt && (
                          <div className="p-6 rounded-2xl bg-primary/5 border border-primary/20 relative overflow-hidden">
                            <div className="flex items-center justify-between mb-4">
                              <h4 className="text-sm font-bold flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-primary" />
                                Enhanced Prompt
                              </h4>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => copyToClipboard(demoResult.enhancedPrompt!)}
                                className="rounded-full px-4 h-8 text-xs font-bold"
                              >
                                {copied ? <Check className="w-3 h-3 mr-1" /> : <Copy className="w-3 h-3 mr-1" />}
                                {copied ? 'Copied' : 'Copy'}
                              </Button>
                            </div>
                            <div className="bg-background/60 rounded-xl p-4 border border-border/30">
                              <code className="text-sm font-mono leading-relaxed block whitespace-pre-wrap">
                                {demoResult.enhancedPrompt}
                              </code>
                            </div>
                          </div>
                        )}

                        <div className="text-center pt-4">
                          <p className="text-sm text-muted-foreground mb-4">
                            Want unlimited prompt analysis and enhancement?
                          </p>
                          <Button asChild className="rounded-full px-8">
                            <Link href="/signup" className="flex items-center gap-2">
                              Create Free Account
                              <ArrowRight className="w-4 h-4" />
                            </Link>
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </motion.div>

          <motion.div 
            id="pricing"
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-24 scroll-mt-24"
          >
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold tracking-tight mb-3">Simple Pricing</h2>
              <p className="text-muted-foreground">Start for free, upgrade for professional features.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-8 rounded-[2.5rem] bg-card border border-border/50 relative overflow-hidden">
                <div className="mb-6">
                  <h3 className="text-lg font-bold mb-1">Free Tier</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-black">$0</span>
                    <span className="text-muted-foreground text-sm font-medium">/forever</span>
                  </div>
                </div>
                <ul className="space-y-4 mb-8">
                  <li className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Check className="w-3 h-3 text-emerald-500" />
                    </div>
                    10 daily prompt analyses
                  </li>
                  <li className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Check className="w-3 h-3 text-emerald-500" />
                    </div>
                    Standard enhancement mode
                  </li>
                  <li className="flex items-center gap-3 text-sm text-muted-foreground">
                    <div className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <Check className="w-3 h-3 text-emerald-500" />
                    </div>
                    History limited to last 5
                  </li>
                </ul>
                <Button asChild variant={user && !isPro ? "secondary" : "outline"} className="w-full rounded-full h-12 font-bold transition-all">
                  <Link href={user ? "/dashboard" : "/signup"}>
                    {user ? (isPro ? 'Included' : 'Current Plan') : 'Get Started'}
                  </Link>
                </Button>
              </div>

                <div className={`p-8 rounded-[2.5rem] relative overflow-hidden transition-all duration-500 ${
                  isPro 
                    ? 'bg-card border-2 border-primary shadow-2xl shadow-primary/10 scale-[1.02]' 
                    : 'bg-primary text-primary-foreground shadow-2xl shadow-primary/20'
                }`}>
                  {!isPro && (
                    <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                      Most Popular
                    </div>
                  )}
                  {isPro && (
                    <div className="absolute top-4 right-4 bg-primary px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-primary-foreground flex items-center gap-1 border border-white/20">
                      <Crown className="w-3 h-3" />
                      Active
                    </div>
                  )}
                  <div className="mb-6">
                    <h3 className={`text-lg font-bold mb-1 ${isPro ? 'text-foreground' : 'text-primary-foreground'}`}>Pro Plan</h3>
                    <div className="flex items-baseline gap-1">
                      <span className={`text-4xl font-black ${isPro ? 'text-foreground' : 'text-primary-foreground'}`}>$1</span>
                      <span className={`text-sm font-medium ${isPro ? 'text-muted-foreground' : 'text-primary-foreground/60'}`}>/month</span>
                    </div>
                  </div>
                  <ul className="space-y-4 mb-8">
                    <li className={`flex items-center gap-3 text-sm ${isPro ? 'text-muted-foreground' : 'text-primary-foreground'}`}>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPro ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'}`}>
                        <Check className="w-3 h-3" />
                      </div>
                      Unlimited prompt analyses
                    </li>
                    <li className={`flex items-center gap-3 text-sm ${isPro ? 'text-muted-foreground' : 'text-primary-foreground'}`}>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPro ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'}`}>
                        <Check className="w-3 h-3" />
                      </div>
                      Precision, Creative, Safe, Ultra modes
                    </li>
                    <li className={`flex items-center gap-3 text-sm ${isPro ? 'text-muted-foreground' : 'text-primary-foreground'}`}>
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPro ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'}`}>
                        <Check className="w-3 h-3" />
                      </div>
                      One-click prompt variants
                    </li>
                  </ul>
                  <Button asChild variant={isPro ? "outline" : "secondary"} className={`w-full rounded-full h-12 font-bold shadow-xl transition-all ${isPro ? 'border-primary/20 hover:bg-primary/5' : ''}`}>
                    <Link href="/dashboard">
                      {isPro ? 'Dashboard Access' : 'Go Pro Now'}
                    </Link>
                  </Button>
                </div>

              </div>
            </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative overflow-hidden rounded-[2.5rem] bg-primary px-8 py-16 md:px-16 md:py-20 text-center text-primary-foreground"
          >
            <div className="relative z-10 max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
                {user 
                  ? (isPro ? "Operating at Full Potential" : "Ready to Elevate Your Workflow?") 
                  : "Better prompts. Better results."}
              </h2>
              <p className="text-base opacity-80 mb-8 max-w-md mx-auto">
                {user 
                  ? (isPro 
                      ? "You're already using our most powerful tools. Head back to the dashboard to continue your work." 
                      : "Join our community of Pro users and unlock advanced modes, unlimited processing, and expert strategic insights.")
                  : "Join thousands of users getting more from their AI tools with optimized, structured prompts."}
              </p>
              <Button asChild size="lg" variant="secondary" className="h-12 px-8 rounded-full text-base font-bold shadow-xl">
                <Link href={user ? (isPro ? "/dashboard" : "#pricing") : "/signup"} className="flex items-center gap-2">
                  {user ? (isPro ? "Go to Dashboard" : "Go Pro Now") : "Get Started Free"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </Button>
            </div>
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
              <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-white blur-[100px]" />
              <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-white blur-[100px]" />
            </div>
          </motion.div>
        </section>
      </main>

      <footer className="border-t border-border/40 py-10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 opacity-60">
            <div className="w-6 h-6 rounded bg-foreground flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-background" />
            </div>
            <span className="text-sm font-bold tracking-tight">MetaPrompt</span>
          </div>
          <div className="text-muted-foreground text-xs">
            © {new Date().getFullYear()} MetaPrompt. Analyze • Refine • Elevate.
          </div>
          <div className="flex items-center gap-6 text-xs font-medium text-muted-foreground">
            <Link href="#" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link href="#" className="hover:text-foreground transition-colors">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
