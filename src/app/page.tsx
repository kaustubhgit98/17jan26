'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform, useInView } from 'framer-motion';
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
  Clock,
  Layers,
  RefreshCw
} from 'lucide-react';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ModeToggle } from '@/components/mode-toggle';
import { toast } from 'sonner';
import { useAuth } from '@/components/auth-provider';
import { useUsage } from '@/hooks/use-usage';
import { Badge } from '@/components/ui/badge';
import Marquee from 'react-fast-marquee';

const DEMO_USED_KEY = 'metaprompt_demo_used';

interface AnalysisResult {
  isMetaPrompt: boolean;
  confidence: number;
  reasons: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  enhancedPrompt?: string;
}

// --- VISUAL COMPONENTS ---

function GrainOverlay() {
  return (
    <div className="fixed inset-0 z-[100] pointer-events-none opacity-[0.015] contrast-150 brightness-100">
      <svg className="w-full h-full">
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
        </filter>
        <rect width="100%" height="100%" filter="url(#noise)" />
      </svg>
    </div>
  );
}

function DotPattern() {
  return (
    <div className="fixed inset-0 z-0 pointer-events-none opacity-20 [mask-image:radial-gradient(ellipse_at_center,black_70%,transparent_100%)]">
      <div className="absolute inset-0 bg-[radial-gradient(hsl(var(--primary)/0.15)_1px,transparent_1px)] [background-size:24px_24px]" />
    </div>
  );
}

export function StarDustParticles() {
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
            y: [0, -25, 0], // float distance ~25px
            opacity: [0.3, 0.9, 0.3], // Light mode: 0.3 -> 0.9
            scale: [0.8, 1.4, 0.8], // Scale: 0.8 -> 1.4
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

function PerspectiveGrid() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div className="absolute inset-0 [perspective:1000px]">
        <div 
          className="absolute inset-0 [transform:rotateX(60deg)] origin-top bg-[linear-gradient(to_right,hsl(var(--primary)/0.05)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.05)_1px,transparent_1px)] [background-size:40px_40px]"
          style={{
            maskImage: 'linear-gradient(to bottom, black, transparent)',
          }}
        />
      </div>
    </div>
  );
}

function FloatingSparkles() {
  const [sparkles, setSparkles] = useState<{ id: number; x: number; y: number; size: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const s = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 15 + 10,
      duration: Math.random() * 3 + 4,
      delay: Math.random() * 5,
    }));
    setSparkles(s);
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      {sparkles.map((s) => (
        <motion.div
          key={s.id}
          className="absolute text-primary/10"
          style={{ left: `${s.x}%`, top: `${s.y}%` }}
          animate={{
            y: [0, -40, 0],
            opacity: [0, 1, 0],
            scale: [0.5, 1, 0.5],
            rotate: [0, 45, 0],
          }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            delay: s.delay,
            ease: "easeInOut",
          }}
        >
          <Sparkles size={s.size} />
        </motion.div>
      ))}
    </div>
  );
}

function AnimatedBackground() {
  return (
    <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
          x: [0, 50, 0],
          y: [0, 30, 0],
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]"
      />
      <motion.div
        animate={{
          scale: [1.2, 1, 1.2],
          opacity: [0.1, 0.15, 0.1],
          x: [0, -50, 0],
          y: [0, -30, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-purple-500/20 rounded-full blur-[120px]"
      />
    </div>
  );
}

function SectionDivider() {
  return (
    <div className="h-[24px] w-full bg-gradient-to-b from-transparent via-primary/5 to-transparent my-12" />
  );
}

function LogoMarquee() {
  const models = [
    { name: 'GPT-4o', company: 'OpenAI' },
    { name: 'Claude 3.5', company: 'Anthropic' },
    { name: 'Gemini Pro', company: 'Google' },
    { name: 'Llama 3', company: 'Meta' },
    { name: 'Mistral Large', company: 'Mistral' },
    { name: 'Grok-2', company: 'xAI' },
    { name: 'Command R+', company: 'Cohere' },
    { name: 'Perplexity', company: '' }
  ];

  return (
    <section className="py-20 overflow-hidden relative z-10">
      <div className="text-center mb-10">
        <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground/60">
          Optimized for leading AI models
        </p>
      </div>
      <Marquee gradient={false} speed={40} pauseOnHover={true}>
        <div className="flex gap-12 px-6">
          {models.map((model, i) => (
            <div 
              key={i}
              className="group flex flex-col items-center justify-center min-w-[160px] px-8 py-6 rounded-2xl border border-border/50 bg-background/50 backdrop-blur-sm grayscale opacity-60 hover:grayscale-0 hover:opacity-100 hover:bg-primary/5 hover:border-primary/30 hover:scale-[1.02] transition-all duration-700 ease-out hover:shadow-[0_0_40px_-10px_hsl(var(--primary)/0.3)]"
            >
              <span className="text-lg font-bold group-hover:text-primary transition-colors duration-500">{model.name}</span>
              <span className="text-[10px] font-medium text-muted-foreground">{model.company}</span>
            </div>
          ))}
        </div>
      </Marquee>
    </section>
  );
}

function BentoCard({ title, description, icon: Icon, className = "" }: { title: string; description: string; icon: any; className?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x, { stiffness: 150, damping: 15 });
  const mouseYSpring = useSpring(y, { stiffness: 150, damping: 15 });

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["4deg", "-4deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-4deg", "4deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative h-full rounded-[2.5rem] border border-border/50 bg-card p-8 cursor-pointer transition-all duration-500 ease-out hover:-translate-y-1 hover:border-primary/20 hover:shadow-[0_0_60px_-15px_hsl(var(--primary)/0.25)] active:scale-[0.98] ${className}`}
    >
      <div className="absolute inset-[1px] rounded-[2.5rem] bg-gradient-to-br from-white/[0.08] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      <div className="relative z-10 flex flex-col h-full">
        <div className="mb-4 w-12 h-12 rounded-2xl bg-muted/50 flex items-center justify-center group-hover:bg-primary/10 group-hover:shadow-[0_0_30px_-8px_hsl(var(--primary)/0.4)] transition-all duration-500 ease-out">
          <Icon className="w-6 h-6 text-muted-foreground group-hover:text-primary group-hover:scale-[1.05] transition-all duration-500 ease-out" />
        </div>
        <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors duration-500">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
        <div className="mt-auto pt-6 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
          <div className="flex items-center gap-2 text-xs font-bold text-primary">
            Explore feature <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2.5rem]" />
    </motion.div>
  );
}

function BentoGrid() {
  const features = [
    { 
      title: "AI-Powered Analysis", 
      description: "Deep structural analysis of prompt intent and clarity using advanced neural architectures.", 
      icon: BrainCircuit 
    },
    { 
      title: "Precision Modes", 
      description: "Tailor output styles with standard, precision, creative, and safe modes for any use case.", 
      icon: Target 
    },
    { 
      title: "Instant Variants", 
      description: "One-click generation of multiple prompt variations optimized for different model behaviors.", 
      icon: Layers 
    },
    { 
      title: "Quality Insights", 
      description: "Actionable grades and strategic feedback to continuously improve your prompt engineering skills.", 
      icon: BarChart3 
    }
  ];

  return (
    <section className="py-20 relative z-10">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Master Your AI Workflows</h2>
          <p className="text-muted-foreground max-w-xl mx-auto">Everything you need to engineer perfect prompts that deliver exceptional results every time.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {features.map((f, i) => (
            <BentoCard key={i} {...f} />
          ))}
        </div>
      </div>
    </section>
  );
}

function AnimatedCheck() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ type: "spring", damping: 12, stiffness: 200 }}
      className="w-5 h-5 rounded-full bg-emerald-500/10 flex items-center justify-center flex-shrink-0"
    >
      <Check className="w-3 h-3 text-emerald-500" />
    </motion.div>
  );
}

function AnimatedLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="group relative py-1 hover:text-foreground transition-colors duration-500">
      {children}
      <span className="absolute bottom-0 left-0 w-0 h-[1px] bg-primary transition-all duration-500 ease-out group-hover:w-full" />
    </Link>
  );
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
      transition: { staggerChildren: 0.1 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] as const } },
  };

  return (
    <div className="min-h-screen bg-background selection:bg-primary/10 relative overflow-x-hidden">
      <StarDustParticles />
      <GrainOverlay />
      <DotPattern />
      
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

      <main className="relative">
        {/* HERO SECTION */}
        <section className="pt-40 pb-20 relative overflow-hidden">
          <PerspectiveGrid />
          <AnimatedBackground />
          <FloatingSparkles />
          
          <div className="max-w-6xl mx-auto px-6 relative z-10">
            <motion.div 
              variants={container}
              initial="hidden"
              animate="show"
              className="flex flex-col items-center text-center"
            >
<motion.div variants={item} className="mb-10">
                  <Badge variant="outline" className="px-4 py-1.5 rounded-full bg-primary/10 text-primary border-primary/20 text-[10px] font-black uppercase tracking-[0.2em]">
                    <Sparkles className="w-3.5 h-3.5 mr-2" />
                    Prompt Engineering Studio
                  </Badge>
                </motion.div>
              
                <motion.div variants={item} className="relative block mb-6">
                  <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.15] uppercase">
                    <span className="block font-medium text-muted-foreground/60 tracking-[0.06em] mb-2">YOUR PROMPTS</span>
                    <span className="block font-bold text-foreground tracking-[0.04em]">SUPERCHARGED</span>
                  </h1>
                </motion.div>

              <motion.p variants={item} className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12 leading-relaxed">
                {user 
                  ? `Welcome back, ${user.email}. ${isPro ? 'Enjoy your unlimited priority access.' : 'Experience the pro features with our one-time demo.'}`
                  : "Structural analysis. Intent optimization. Superior AI outputs."}
              </motion.p>

<motion.div variants={item} className="flex flex-col sm:flex-row items-center justify-center gap-6">
                  <Button asChild size="lg" className="h-14 px-10 rounded-full text-lg font-bold shadow-2xl shadow-primary/20 hover:shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)] transition-all duration-300 ease-out active:scale-[0.98]">
                    <Link href={user ? "/dashboard" : "/signup"} className="flex items-center gap-2">
                      {user ? "Go to Dashboard" : "Get Started Free"}
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  </Button>
                  {!isPro && (
                    <Button variant="outline" size="lg" className="h-14 px-10 rounded-full text-lg font-bold border-primary/20 hover:bg-primary/5 hover:border-primary/30 text-primary transition-all duration-300 ease-out" asChild>
                      <a href="#pricing" className="flex items-center gap-2">
                        <Crown className="w-5 h-5" />
                        {user ? "Go Pro Now" : "View Pricing"}
                      </a>
                    </Button>
                  )}
                </motion.div>
            </motion.div>
          </div>
        </section>

        <LogoMarquee />
        <SectionDivider />

        {/* DEMO SECTION */}
        <section id="demo" className="py-20 relative z-10 scroll-mt-24">
          <div className="max-w-4xl mx-auto px-6">
            {user ? (
              <motion.div 
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-card border border-border/50 rounded-[3rem] p-8 md:p-16 relative overflow-hidden shadow-[0_0_50px_-12px_hsl(var(--primary)/0.15)]"
              >
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -mr-48 -mt-48" />
                
                <div className="relative z-10">
                  <div className="text-center mb-12">
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-black uppercase tracking-widest mb-6">
                      {isPro && !proDemoActive ? <Crown className="w-4 h-4" /> : (proDemoActive ? <Rocket className="w-4 h-4" /> : <Zap className="w-4 h-4" />)}
                      {isPro && !proDemoActive ? "PRO MEMBER" : (proDemoActive ? `DEMO ACTIVE: ${timeLeftFormatted}` : "PRO POWER")}
                    </div>
                    <h2 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
                      {isPro && !proDemoActive 
                        ? "Master Performance" 
                        : (proDemoActive 
                            ? "Pro Demo Active" 
                            : (proDemoUsed ? "Ready for Pro?" : "Experience Pro"))}
                    </h2>
                    <p className="text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed text-lg">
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
                        <div key={i} className={`flex flex-col items-center gap-3 p-6 rounded-[2rem] bg-muted/30 border border-border/50 transition-all ${!isPro && !proDemoActive ? 'opacity-40' : 'hover:bg-primary/5 hover:border-primary/20'}`}>
                          <feature.icon className="w-8 h-8 text-primary" />
                          <span className="text-xs font-bold uppercase tracking-wider">{feature.label}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                      {isPro && !proDemoActive ? (
                        <Button asChild size="lg" className="rounded-full px-12 h-16 text-lg font-bold shadow-2xl shadow-primary/30 bg-primary hover:shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)] transition-all duration-300 ease-out active:scale-[0.98]">
                          <Link href="/dashboard" className="flex items-center gap-2">
                            <Rocket className="w-6 h-6" />
                            Launch Dashboard
                          </Link>
                        </Button>
                      ) : (
                        <>
                          <Button asChild size="lg" className="rounded-full px-12 h-16 text-lg font-bold shadow-2xl shadow-primary/30 bg-primary hover:shadow-[0_0_30px_-5px_hsl(var(--primary)/0.5)] transition-all duration-300 ease-out active:scale-[0.98]">
                            <a href="#pricing" className="flex items-center gap-2">
                              <Crown className="w-6 h-6" />
                              {proDemoUsed ? "Upgrade to Pro" : "Unlock Pro for $1"}
                            </a>
                          </Button>
                          
                          {(!isPro || proDemoActive) && !proDemoUsed && (
                            <Button 
                              onClick={proDemoActive ? endProDemo : startProDemo}
                              size="lg" 
                              variant="outline"
                              className="rounded-full px-12 h-16 text-lg font-bold border-primary/20 hover:bg-primary/5 hover:border-primary/30 text-primary transition-all duration-300 ease-out"
                            >
                              {proDemoActive ? "End Demo Session" : "Start 30min Demo"}
                            </Button>
                          )}
                        </>
                      )}
                    </div>
                    
                    {proDemoActive && (
                      <motion.div 
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="mt-8 flex items-center justify-center gap-2 text-sm font-black text-primary uppercase tracking-widest"
                      >
                        <Clock className="w-4 h-4" />
                        Time Remaining: {timeLeftFormatted}
                      </motion.div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <>
                <div className="text-center mb-12">
                  <h2 className="text-4xl font-bold tracking-tight mb-4">Try the Analysis Engine</h2>
                  <p className="text-muted-foreground">
                    {demoUsed 
                      ? "You've used your free demo. Sign up to continue analyzing prompts."
                      : "Analyze one prompt for free — no signup required."}
                  </p>
                </div>

                <div className="relative">
                  {demoUsed && !demoResult && (
                    <div className="absolute inset-0 bg-background/80 backdrop-blur-md rounded-[2.5rem] z-10 flex items-center justify-center">
                      <div className="text-center p-8">
                        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                          <Lock className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <p className="text-xl font-bold mb-6">Demo limit reached</p>
                        <Button asChild size="lg" className="rounded-full px-10 h-14 text-lg font-bold">
                          <Link href="/signup">Create Free Account</Link>
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="bg-card border border-border/50 rounded-[2.5rem] shadow-2xl shadow-primary/5 overflow-hidden transition-all focus-within:border-primary/30">
                    <Textarea
                      value={demoPrompt}
                      onChange={(e) => !demoUsed && setDemoPrompt(e.target.value)}
                      placeholder="Enter a prompt to analyze and enhance..."
                      disabled={demoUsed}
                      className="w-full min-h-[180px] p-8 text-lg bg-transparent border-0 focus-visible:ring-0 resize-none placeholder:text-muted-foreground/30 leading-relaxed disabled:opacity-50"
                    />
                    
                    <div className="px-8 py-6 flex items-center justify-between bg-muted/20 border-t border-border/10">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                          {demoUsed ? 'Demo session ended' : 'One free analysis ready'}
                        </span>
                      </div>
                      
                      <Button 
                        onClick={runDemo}
                        disabled={demoLoading || !demoPrompt.trim() || demoUsed}
                        className="rounded-full px-10 h-12 text-sm font-bold shadow-lg shadow-primary/10"
                      >
                        {demoLoading ? (
                          <div className="flex items-center gap-2">
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>Processing</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <span>Analyze Engine</span>
                            <SendHorizontal className="w-4 h-4" />
                          </div>
                        )}
                      </Button>
                    </div>
                  </div>

                  <AnimatePresence>
                    {demoResult && (
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-10 space-y-6"
                      >
                        <div className="p-8 rounded-[2.5rem] bg-card border border-border/50 shadow-xl">
                          <h4 className="text-xs font-black uppercase tracking-[0.2em] mb-6 flex items-center gap-2 text-primary">
                            <Target className="w-4 h-4" />
                            Analysis Report
                          </h4>
                          <div className="grid gap-4">
                            {demoResult.reasons.slice(0, 3).map((reason, i) => (
                              <div key={i} className="flex items-start gap-4 text-muted-foreground bg-muted/30 p-4 rounded-2xl border border-border/5">
                                <div className="mt-1.5 w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                                <span className="text-sm leading-relaxed">{reason}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {demoResult.enhancedPrompt && (
                          <div className="p-8 rounded-[2.5rem] bg-primary/5 border border-primary/20 relative overflow-hidden shadow-2xl shadow-primary/5">
                            <div className="flex items-center justify-between mb-6">
                              <h4 className="text-xs font-black uppercase tracking-[0.2em] flex items-center gap-2 text-primary">
                                <Sparkles className="w-4 h-4" />
                                AI Optimized Output
                              </h4>
                              <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => copyToClipboard(demoResult.enhancedPrompt!)}
                                className="rounded-full px-5 h-10 text-xs font-bold bg-background shadow-sm hover:shadow-md transition-all"
                              >
                                {copied ? <Check className="w-4 h-4 mr-2 text-emerald-500" /> : <Copy className="w-4 h-4 mr-2" />}
                                {copied ? 'Copied' : 'Copy Result'}
                              </Button>
                            </div>
                            <div className="bg-background/80 backdrop-blur-sm rounded-2xl p-6 border border-border/40">
                              <code className="text-sm font-mono leading-relaxed block whitespace-pre-wrap">
                                {demoResult.enhancedPrompt}
                              </code>
                            </div>
                          </div>
                        )}

                        <div className="text-center pt-8">
                          <p className="text-sm text-muted-foreground mb-6">
                            Want unlimited prompt analysis and precision modes?
                          </p>
                          <Button asChild size="lg" className="rounded-full px-12 h-14 text-lg font-bold shadow-xl shadow-primary/20">
                            <Link href="/signup" className="flex items-center gap-2">
                              Create Free Account
                              <ArrowRight className="w-5 h-5" />
                            </Link>
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </div>
        </section>

        <BentoGrid />
        <SectionDivider />

        {/* PRICING SECTION */}
        <section id="pricing" className="py-20 relative z-10 scroll-mt-24">
          <div className="max-w-5xl mx-auto px-6">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">Simple, Powerful Pricing</h2>
              <p className="text-muted-foreground">Start for free, upgrade for the ultimate engineering suite.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* FREE CARD */}
              <motion.div 
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className="p-10 rounded-[3rem] bg-card border border-border/50 relative overflow-hidden shadow-xl hover:border-border/80 hover:shadow-2xl transition-all duration-500 ease-out"
              >
                <div className="mb-10">
                  <h3 className="text-xl font-bold mb-2">Free Explorer</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl font-black">$0</span>
                    <span className="text-muted-foreground text-sm font-medium">/forever</span>
                  </div>
                </div>
                <ul className="space-y-6 mb-10">
                  <li className="flex items-center gap-4 text-sm text-muted-foreground">
                    <AnimatedCheck />
                    10 daily prompt analyses
                  </li>
                  <li className="flex items-center gap-4 text-sm text-muted-foreground">
                    <AnimatedCheck />
                    Standard enhancement mode
                  </li>
                  <li className="flex items-center gap-4 text-sm text-muted-foreground">
                    <AnimatedCheck />
                    History limited to last 5
                  </li>
                </ul>
                <Button asChild variant={user && !isPro ? "secondary" : "outline"} className="w-full rounded-full h-14 text-lg font-bold transition-all duration-300 ease-out shadow-sm hover:shadow-md">
                  <Link href={user ? "/dashboard" : "/signup"}>
                    {user ? (isPro ? 'Included in Plan' : 'Current Active Plan') : 'Start Building Free'}
                  </Link>
                </Button>
              </motion.div>

              {/* PRO CARD */}
              <motion.div 
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`p-10 rounded-[3rem] relative overflow-hidden transition-all duration-500 ease-out shadow-2xl backdrop-blur-sm ${
                  isPro 
                    ? 'bg-card border-4 border-primary shadow-primary/20 hover:shadow-primary/30' 
                    : 'bg-primary text-primary-foreground shadow-primary/30 hover:shadow-primary/50'
                }`}
              >
                <div className="absolute inset-0 overflow-hidden rounded-[3rem] pointer-events-none">
                  <motion.div 
                    animate={{ 
                      x: ['-150%', '150%'],
                      opacity: [0, 0.08, 0.08, 0]
                    }}
                    transition={{ 
                      duration: 4.5, 
                      repeat: Infinity, 
                      repeatDelay: 2.5,
                      ease: [0.4, 0, 0.2, 1]
                    }}
                    className="absolute top-0 left-0 w-[120px] h-full bg-gradient-to-r from-transparent via-white to-transparent skew-x-[-20deg] blur-sm"
                  />
                  <motion.div
                    animate={{ opacity: [0.03, 0.08, 0.03] }}
                    transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-0 right-0 w-[60%] h-[60%] bg-[radial-gradient(ellipse_at_top_right,white_0%,transparent_70%)]"
                    style={{ mixBlendMode: 'overlay' }}
                  />
                </div>
                <div className={`absolute inset-[1px] rounded-[calc(3rem-1px)] pointer-events-none ${isPro ? 'border border-white/5' : 'border border-white/10'}`} />
                
                {!isPro && (
                  <div className="absolute top-6 right-6 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                    Recommended
                  </div>
                )}
                {isPro && (
                  <div className="absolute top-6 right-6 bg-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-primary-foreground flex items-center gap-2 border border-white/20">
                    <Crown className="w-3.5 h-3.5" />
                    Active Plan
                  </div>
                )}
                
                <div className="mb-10 relative z-10">
                  <h3 className={`text-xl font-bold mb-2 ${isPro ? 'text-foreground' : 'text-primary-foreground'}`}>Studio Pro</h3>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-5xl font-black ${isPro ? 'text-foreground' : 'text-primary-foreground'}`}>$1</span>
                    <span className={`text-sm font-medium ${isPro ? 'text-muted-foreground' : 'text-primary-foreground/60'}`}>/month</span>
                  </div>
                </div>
                
                <ul className="space-y-6 mb-10 relative z-10">
                  <li className={`flex items-center gap-4 text-sm ${isPro ? 'text-muted-foreground' : 'text-primary-foreground'}`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPro ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'}`}>
                      <Check className="w-3 h-3" />
                    </div>
                    Unlimited priority analyses
                  </li>
                  <li className={`flex items-center gap-4 text-sm ${isPro ? 'text-muted-foreground' : 'text-primary-foreground'}`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPro ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'}`}>
                      <Check className="w-3 h-3" />
                    </div>
                    Precision, Creative, Safe & Ultra
                  </li>
                  <li className={`flex items-center gap-4 text-sm ${isPro ? 'text-muted-foreground' : 'text-primary-foreground'}`}>
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${isPro ? 'bg-primary/10 text-primary' : 'bg-white/20 text-white'}`}>
                      <Check className="w-3 h-3" />
                    </div>
                    Full History & Organization
                  </li>
                </ul>
                
                <Button asChild variant={isPro ? "outline" : "secondary"} className={`relative z-10 w-full rounded-full h-14 text-lg font-bold shadow-2xl transition-all duration-300 ease-out active:scale-[0.98] ${isPro ? 'border-primary/20 hover:bg-primary/5' : 'hover:shadow-xl'}`}>
                  <Link href="/dashboard">
                    {isPro ? 'Dashboard Access' : 'Elevate to Pro Now'}
                  </Link>
                </Button>
              </motion.div>
            </div>
          </div>
        </section>

        <SectionDivider />

        {/* CTA SECTION */}
        <section className="py-20 relative z-10 px-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="max-w-6xl mx-auto relative overflow-hidden rounded-[3.5rem] bg-primary px-8 py-20 md:px-20 md:py-32 text-center text-primary-foreground shadow-2xl shadow-primary/30"
          >
            <div className="relative z-10 max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-7xl font-bold mb-8 tracking-tight leading-[1.1]">
                {user 
                  ? (isPro ? "Mastering the AI Frontier" : "Elevate Your Engineering") 
                  : "Better prompts. Superior results."}
              </h2>
              <p className="text-xl opacity-80 mb-12 max-w-xl mx-auto leading-relaxed">
                {user 
                  ? (isPro 
                      ? "You're already operating at peak performance. Continue building the future of AI interaction." 
                      : "Join our community of elite prompt engineers and unlock the full technical potential of MetaPrompt.")
                  : "Join thousands of users getting 10x more from their AI tools with professionally optimized prompts."}
              </p>
              <Button asChild size="lg" variant="secondary" className="h-16 px-12 rounded-full text-xl font-bold shadow-2xl hover:shadow-xl transition-all duration-300 ease-out active:scale-[0.98]">
                <Link href={user ? (isPro ? "/dashboard" : "#pricing") : "/signup"} className="flex items-center gap-3">
                  {user ? (isPro ? "Go to Dashboard" : "Go Pro Now") : "Get Started Free"}
                  <ArrowRight className="w-6 h-6" />
                </Link>
              </Button>
            </div>
            
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 pointer-events-none">
              <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-white blur-[150px]" />
              <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-white blur-[150px]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,white_0%,transparent_70%)] opacity-20" />
            </div>
          </motion.div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border/40 py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--primary)/0.02)_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--primary)/0.02)_1px,transparent_1px)] [background-size:32px_32px] pointer-events-none" />
        
        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/20">
                  <Sparkles className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-2xl font-bold tracking-tight">MetaPrompt</span>
              </div>
              <p className="text-muted-foreground max-w-xs leading-relaxed">
                Professional-grade prompt engineering suite for modern AI workflows. Analyze, refine, and elevate your interactions.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-foreground">Platform</h4>
              <ul className="space-y-4 text-sm font-medium text-muted-foreground">
                <li><AnimatedLink href="/dashboard">Dashboard</AnimatedLink></li>
                <li><AnimatedLink href="#demo">Demo Engine</AnimatedLink></li>
                <li><AnimatedLink href="#pricing">Pricing Plans</AnimatedLink></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-6 text-sm uppercase tracking-widest text-foreground">Company</h4>
              <ul className="space-y-4 text-sm font-medium text-muted-foreground">
                <li><AnimatedLink href="#">Privacy Policy</AnimatedLink></li>
                <li><AnimatedLink href="#">Terms of Service</AnimatedLink></li>
                <li><AnimatedLink href="#">Support Center</AnimatedLink></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-12 border-t border-border/40 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-muted-foreground text-sm font-medium">
              © {new Date().getFullYear()} MetaPrompt AI. All rights reserved.
            </div>
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-[10px] font-black uppercase tracking-widest border border-border/50">
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Systems Operational
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
