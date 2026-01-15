'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Brain, Lightbulb, Coffee, Bug, Zap } from 'lucide-react';

const rawFacts = [
  { text: "Teaching the AI the difference between 'literally' and 'figuratively'...", icon: Brain },
  { text: "The first computer bug was an actual moth found in a Harvard Mark II in 1947.", icon: Bug },
  { text: "Optimizing your prompt for 11ty-billion parameters...", icon: Zap },
  { text: "'Typewriter' is the longest word you can type using only the top row of a QWERTY keyboard.", icon: Lightbulb },
  { text: "Brewing a digital cup of coffee for the GPUs...", icon: Coffee },
  { text: "Did you know? The first domain name ever registered was Symbolics.com.", icon: Sparkles },
  { text: "Reticulating splines and aligning digital chakras...", icon: Brain },
  { text: "AI is smart, but it still can't explain why we park in driveways and drive on parkways.", icon: Lightbulb },
  { text: "Fun Fact: Ada Lovelace is considered the world's first computer programmer.", icon: Sparkles },
  { text: "Converting caffeine into high-quality prompt engineering...", icon: Coffee },
];

interface LoadingFactsProps {
  compact?: boolean;
}

export function LoadingFacts({ compact = false }: LoadingFactsProps) {
  const facts = useMemo(() => {
    return [...rawFacts].sort(() => Math.random() - 0.5);
  }, []);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % facts.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [facts.length]);

  const FactIcon = facts[index].icon;

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center py-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.3s]" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce [animation-delay:-0.15s]" />
          <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" />
        </div>
        <div className="h-8 flex items-center justify-center px-4 overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.p
              key={index}
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              className="text-[10px] font-bold text-primary text-center uppercase tracking-widest leading-tight max-w-[250px]"
            >
              {facts[index].text}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center space-y-8 p-8">
      <div className="relative">
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "linear",
          }}
          className="w-20 h-20 rounded-full border-4 border-primary/10 border-t-primary"
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
            >
              <FactIcon className="w-8 h-8 text-primary" />
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="h-16 flex flex-col items-center justify-center text-center max-w-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -20, opacity: 0 }}
            className="space-y-2"
          >
            <p className="text-xs font-black text-primary uppercase tracking-[0.3em] mb-1">
              Analyzing Intent
            </p>
            <p className="text-sm font-medium text-muted-foreground leading-relaxed italic">
              &quot;{facts[index].text}&quot;
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex gap-1.5">
        {facts.map((_, i) => (
          <div
            key={i}
            className={`h-1 rounded-full transition-all duration-500 ${
              i === index ? 'w-4 bg-primary' : 'w-1 bg-primary/20'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
