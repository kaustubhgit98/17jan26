import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { getAdminUser } from '@/lib/admin';

export async function POST(req: Request) {
  try {
    const adminUser = await getAdminUser(req.headers);
    if (!adminUser) {
      return new NextResponse(null, { status: 404 });
    }

    const { userId, isPro } = await req.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    // Get current user data to preserve other metadata
    const { data: { user }, error: getError } = await supabaseAdmin.auth.admin.getUserById(userId);
    
    if (getError || !user) throw getError || new Error('User not found');

    const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
      userId,
      { user_metadata: { ...user.user_metadata, isPro } }
    );

    if (updateError) throw updateError;

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Admin toggle plan error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
