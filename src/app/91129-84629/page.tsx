'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

interface User {
  id: string;
  email: string;
  user_metadata: {
    isPro?: boolean;
    usage?: { count: number };
  };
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

export default function AdminPanel() {
  const { user, authReady } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (authReady) {
      if (!user) {
        router.push('/');
        return;
      }
      fetchUsers();
    }
  }, [authReady, user, router]);

  const fetchUsers = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`
        }
      });
      if (!res.ok) {
        if (res.status === 404) {
          router.push('/');
          return;
        }
        throw new Error('Failed to fetch users');
      }
      const data = await res.json();
      setUsers(data.users);
    } catch (err) {
      console.error(err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const togglePlan = async (userId: string, currentStatus: boolean) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await fetch('/api/admin/toggle-plan', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session?.access_token}`
        },
        body: JSON.stringify({ userId, isPro: !currentStatus }),
      });

      if (!res.ok) throw new Error('Failed to toggle plan');

      toast.success(`User updated to ${!currentStatus ? 'Pro' : 'Free'}`);
      fetchUsers(); // Refresh list
    } catch (err) {
      toast.error('Failed to update user');
    }
  };

  if (!authReady || loading) return <div className="p-8">Loading...</div>;
  if (error) return <div className="p-8 text-red-500">Error loading admin panel.</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto relative min-h-screen">
      <StarDustParticles />
      <div className="flex items-center justify-between mb-8 relative z-10">
        <h1 className="text-2xl font-bold">Admin Control Panel</h1>
        <div className="text-sm text-muted-foreground">Internal Access Only</div>
      </div>

      <div className="bg-card border border-border rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-muted/50 border-b border-border">
            <tr>
              <th className="p-4 font-semibold">User Email</th>
              <th className="p-4 font-semibold">Plan</th>
              <th className="p-4 font-semibold">Usage</th>
              <th className="p-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                <td className="p-4">{u.email}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    u.user_metadata.isPro ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-muted text-muted-foreground border border-border'
                  }`}>
                    {u.user_metadata.isPro ? 'Pro' : 'Free'}
                  </span>
                </td>
                <td className="p-4 text-sm text-muted-foreground">
                  {u.user_metadata.usage?.count || 0} calls
                </td>
                <td className="p-4 text-right">
                  <Button
                    variant={u.user_metadata.isPro ? "outline" : "default"}
                    size="sm"
                    onClick={() => togglePlan(u.id, !!u.user_metadata.isPro)}
                  >
                    {u.user_metadata.isPro ? 'Make Free' : 'Make Pro'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && (
          <div className="p-8 text-center text-muted-foreground">No users found.</div>
        )}
      </div>
    </div>
  );
}
