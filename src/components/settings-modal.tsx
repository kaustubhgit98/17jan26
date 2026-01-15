'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useUsage } from '@/hooks/use-usage';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Crown, User, Mail, Shield, Sparkles } from 'lucide-react';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const { user } = useAuth();
  const { isPro, usage, limit, remaining } = useUsage();

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            Settings
          </DialogTitle>
          <DialogDescription>
            Your account details and preferences
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Account</h4>
            
            <div className="flex items-center gap-4 p-4 rounded-2xl bg-muted/30 border border-border/50">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold truncate">{user.email}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className={`rounded-full px-2 py-0 text-[10px] font-bold ${
                    isPro ? 'bg-primary/10 text-primary border-primary/20' : 'bg-muted text-muted-foreground border-border'
                  }`}>
                    {isPro ? 'PRO' : 'FREE'}
                  </Badge>
                  {isPro && <Crown className="w-3 h-3 text-primary" />}
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Usage</h4>
            
            <div className="p-4 rounded-2xl bg-muted/30 border border-border/50 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Daily Analyses</span>
                <span className="text-sm font-bold">
                  {isPro ? 'Unlimited' : `${usage.count} / ${limit}`}
                </span>
              </div>
              {!isPro && (
                <div className="h-2 bg-secondary rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary transition-all duration-300"
                    style={{ width: `${Math.min((usage.count / limit) * 100, 100)}%` }}
                  />
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                {isPro 
                  ? 'Enjoy unlimited priority processing with your Pro membership.'
                  : `${remaining} analyses remaining today. Resets at midnight.`
                }
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Plan Details</h4>
            
            <div className={`p-4 rounded-2xl border ${
              isPro 
                ? 'bg-primary/5 border-primary/20' 
                : 'bg-muted/30 border-border/50'
            }`}>
              <div className="flex items-center gap-3 mb-2">
                {isPro ? (
                  <Crown className="w-5 h-5 text-primary" />
                ) : (
                  <Shield className="w-5 h-5 text-muted-foreground" />
                )}
                <span className="font-bold">{isPro ? 'Pro Plan' : 'Free Plan'}</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {isPro 
                  ? 'You have access to unlimited analyses, priority processing, and advanced refinement strategies.'
                  : 'You have access to 10 daily analyses with basic prompt enhancement features.'
                }
              </p>
            </div>
          </div>
            <div className="space-y-4">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Data Management</h4>
              
              <div className="p-4 rounded-2xl bg-muted/30 border border-border/50 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold">Prompt History</p>
                    <p className="text-xs text-muted-foreground mt-0.5">Delete all your local prompt history</p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => {
                      localStorage.removeItem('metaprompt_history');
                      window.dispatchEvent(new Event('storage'));
                      toast.success('History cleared');
                    }}
                    className="h-9 px-4 rounded-xl text-destructive hover:text-destructive hover:bg-destructive/5 font-bold text-xs"
                  >
                    Clear History
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

