'use client';

import { useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useUsage } from '@/hooks/use-usage';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import { 
  LogOut, 
  Crown,
  Home as HomeIcon,
  Settings,
  Sparkles
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { SettingsModal } from '@/components/settings-modal';

export function UserNav() {
  const { user } = useAuth();
  const { isPro } = useUsage();
  const router = useRouter();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
  };

  if (!user) return null;

  return (
    <>
      <div className="flex items-center gap-3">
        <Badge variant="outline" className={`hidden sm:flex rounded-full px-3 py-0.5 text-[10px] font-bold tracking-wider uppercase border-2 ${
          isPro ? 'bg-primary/5 text-primary border-primary/20' : 'bg-muted/30 text-muted-foreground border-border/50'
        }`}>
          {isPro ? 'PRO' : 'FREE'}
        </Badge>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full p-0 overflow-hidden ring-offset-background transition-all hover:ring-2 hover:ring-primary/20">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user?.user_metadata?.avatar_url} alt={user?.email || ''} />
                <AvatarFallback className="bg-primary/5 text-primary text-xs font-bold">
                  {user?.email?.charAt(0).toUpperCase() || 'U'}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56 rounded-2xl p-2" align="end" forceMount>
            <DropdownMenuLabel className="font-normal p-2">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-bold leading-none truncate">{user?.email}</p>
                <div className="flex items-center gap-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">
                    {isPro ? 'Pro Member' : 'Free Account'}
                  </p>
                  {isPro && <Crown className="w-3 h-3 text-primary" />}
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator className="my-2 opacity-50" />
            <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5">
              <Link href="/dashboard" className="flex items-center w-full">
                <Sparkles className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Dashboard</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="rounded-xl cursor-pointer py-2.5">
              <Link href="/" className="flex items-center w-full">
                <HomeIcon className="mr-2 h-4 w-4 text-muted-foreground" />
                <span className="font-medium">Landing Page</span>
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem 
              className="rounded-xl cursor-pointer py-2.5"
              onClick={() => setSettingsOpen(true)}
            >
              <Settings className="mr-2 h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Settings</span>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="my-2 opacity-50" />
            <DropdownMenuItem 
              onClick={handleLogout} 
              className="rounded-xl cursor-pointer py-2.5 text-destructive focus:text-destructive focus:bg-destructive/5"
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span className="font-bold">Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </>
  );
}
