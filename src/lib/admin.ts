import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export function isAdmin(email: string | undefined): boolean {
  if (!email) return false;
  
  const whitelist = process.env.ADMIN_EMAILS || 'kaustubhshende2024@gmail.com';
  const adminEmails = whitelist.split(',').map(e => e.trim().toLowerCase());
  return adminEmails.includes(email.toLowerCase());
}

export async function getAdminUser(headers?: Headers) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  const supabase = createClient(supabaseUrl, supabaseAnonKey);

  let token = '';

  // 1. Try Authorization header
  const authHeader = headers?.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  // 2. Try cookies if no header
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get('sb-access-token')?.value || 
            cookieStore.get(`sb-${supabaseUrl.split('//')[1].split('.')[0]}-auth-token`)?.value || '';
  }

  if (!token) return null;

  try {
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return null;
    
    if (isAdmin(user.email)) {
      return user;
    }
  } catch (e) {
    return null;
  }

  return null;
}
