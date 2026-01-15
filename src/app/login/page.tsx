'use client';

import { AuthCard } from '@/components/auth-card';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <AuthCard initialMode="login" />
    </div>
  );
}
