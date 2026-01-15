'use client';

import { AuthCard } from '@/components/auth-card';

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <AuthCard initialMode="signup" />
    </div>
  );
}
