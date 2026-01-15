'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/auth-provider';
import { toast } from 'sonner';

export const DAILY_LIMIT = 10;
export const DEMO_DURATION = 30 * 60 * 1000; // 30 minutes

interface UsageData {
  count: number;
  lastReset: string;
}

export function useUsage() {
  const { user } = useAuth();
  const [usage, setUsage] = useState<UsageData>({ count: 0, lastReset: new Date().toISOString() });
  const [isPro, setIsPro] = useState(false);
  const [proDemoUsed, setProDemoUsed] = useState(false);
  const [proDemoActive, setProDemoActive] = useState(false);
  const [proDemoStartTime, setProDemoStartTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUsage = useCallback(async () => {
    // Fetch latest user data from server to get real-time role updates
    const { data: { user: latestUser } } = await supabase.auth.getUser();
    const currentUser = latestUser || user;
    
    if (!currentUser) {
      setLoading(false);
      return;
    }

    const metadata = currentUser.user_metadata || {};
    const usageData = metadata.usage || { count: 0, lastReset: new Date().toISOString() };
    const userIsPro = metadata.isPro || false;
    const userDemoUsed = metadata.proDemoUsed || false;
    const userDemoActive = metadata.proDemoActive || false;
    const userDemoStartTime = metadata.proDemoStartTime || null;


    // Check if we need to reset count (it's a new day)
    const lastReset = new Date(usageData.lastReset);
    const now = new Date();
    const isNewDay = lastReset.toDateString() !== now.toDateString();

    let currentUsage = usageData;
    if (isNewDay) {
      currentUsage = { count: 0, lastReset: now.toISOString() };
      await supabase.auth.updateUser({
        data: { ...metadata, usage: currentUsage }
      });
    }

    setUsage(currentUsage);
    setIsPro(userIsPro);
    setProDemoUsed(userDemoUsed);
    setProDemoActive(userDemoActive);
    setProDemoStartTime(userDemoStartTime);

    // Initial timer check
    if (userDemoActive && userDemoStartTime) {
      const elapsed = Date.now() - userDemoStartTime;
      if (elapsed >= DEMO_DURATION) {
        // Automatically end demo if already expired
        const { error } = await supabase.auth.updateUser({
          data: { ...metadata, proDemoActive: false, proDemoUsed: true }
        });
        if (!error) {
          setProDemoActive(false);
          setProDemoUsed(true);
        }
      } else {
        setTimeLeft(DEMO_DURATION - elapsed);
      }
    }

    setLoading(false);
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchUsage();
    }
  }, [user, fetchUsage]);

  // Timer interval
  useEffect(() => {
    if (!proDemoActive || !proDemoStartTime) {
      setTimeLeft(null);
      return;
    }

    const interval = setInterval(() => {
      const elapsed = Date.now() - proDemoStartTime;
      if (elapsed >= DEMO_DURATION) {
        endProDemo();
        clearInterval(interval);
      } else {
        setTimeLeft(DEMO_DURATION - elapsed);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [proDemoActive, proDemoStartTime]);

  const startProDemo = async () => {
    // Fetch latest user data before update to avoid overwriting other metadata (like isPro)
    const { data: { user: latestUser } } = await supabase.auth.getUser();
    const currentUser = latestUser || user;
    if (proDemoUsed || isPro || !currentUser) return;
    
    const startTime = Date.now();
    const { error } = await supabase.auth.updateUser({
      data: { ...currentUser.user_metadata, proDemoActive: true, proDemoStartTime: startTime }
    });


    if (error) {
      toast.error('Failed to activate demo');
      return;
    }

    setProDemoActive(true);
    setProDemoStartTime(startTime);
    setTimeLeft(DEMO_DURATION);
    toast.success('Pro Demo activated! You have 30 minutes of premium access.');
  };

  const endProDemo = async () => {
    // Fetch latest user data before update
    const { data: { user: latestUser } } = await supabase.auth.getUser();
    const currentUser = latestUser || user;
    if (!currentUser || !proDemoActive) return;
    
    const { error } = await supabase.auth.updateUser({
      data: { ...currentUser.user_metadata, proDemoActive: false, proDemoUsed: true }
    });


    if (error) {
      console.error('Error ending demo:', error);
      return;
    }

    setProDemoActive(false);
    setProDemoUsed(true);
    setProDemoStartTime(null);
    setTimeLeft(null);
    toast.info('Pro Demo expired. Upgrade to Pro for unlimited access!');
  };

  const incrementUsage = async () => {
    // Fetch latest user data before update
    const { data: { user: latestUser } } = await supabase.auth.getUser();
    const currentUser = latestUser || user;
    
    if (!currentUser || isPro || proDemoActive) return true;

    const metadata = currentUser.user_metadata || {};
    const usageData = metadata.usage || { count: 0, lastReset: new Date().toISOString() };

    if (usageData.count >= DAILY_LIMIT) {
      toast.error('Daily limit reached');
      return false;
    }

    const newUsage = { ...usageData, count: usageData.count + 1 };
    const { error } = await supabase.auth.updateUser({
      data: { ...metadata, usage: newUsage }
    });


    if (error) {
      console.error('Error updating usage:', error);
      return false;
    }

    setUsage(newUsage);
    return true;
  };

  const togglePro = async (value: boolean) => {
    // Fetch latest user data before update
    const { data: { user: latestUser } } = await supabase.auth.getUser();
    const currentUser = latestUser || user;
    if (!currentUser) return;
    
    const { error } = await supabase.auth.updateUser({
      data: { ...currentUser.user_metadata, isPro: value }
    });


    if (error) {
      toast.error('Failed to update Pro status');
      return;
    }

    setIsPro(value);
    toast.success(value ? 'Pro mode enabled' : 'Free mode enabled');
  };

  const formatTime = (ms: number) => {
    const mins = Math.floor(ms / 60000);
    const secs = Math.floor((ms % 60000) / 1000);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return {
    usage,
    isPro: isPro || proDemoActive,
    loading,
    proDemoUsed,
    proDemoActive,
    timeLeft,
    timeLeftFormatted: timeLeft ? formatTime(timeLeft) : null,
    startProDemo,
    endProDemo,
    incrementUsage,
    togglePro,
    limit: DAILY_LIMIT,
    remaining: (isPro || proDemoActive) ? Infinity : DAILY_LIMIT - usage.count,
    isLimitReached: !(isPro || proDemoActive) && usage.count >= DAILY_LIMIT
  };
}
