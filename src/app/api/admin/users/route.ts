import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAdminUser } from '@/lib/admin';

export async function GET(request: Request) {
  try {
    const adminUser = await getAdminUser(request.headers);
    if (!adminUser) {
      return new NextResponse(null, { status: 404 });
    }

    const { data: { users }, error } = await supabaseAdmin.auth.admin.listUsers();
    
    if (error) throw error;

    return NextResponse.json({ users });
  } catch (error: any) {
    console.error('Admin users error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
