import { NextResponse } from 'next/server';
import { currentUser, clerkClient } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('=== PLAN VERIFICATION CHECK ===');
    console.log('User ID:', user.id);

    // Check database
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.id },
      select: { plan: true, email: true },
    });

    console.log('Database user:', dbUser);
    const dbPlan = dbUser?.plan || 'FREE';

    // Check Clerk metadata
    console.log('Clerk metadata:', user.publicMetadata);
    const clerkPlan = user.publicMetadata?.plan || 'none';

    // Check Clerk permissions
    const { has } = await clerkClient();
    const hasBasic = await has({ permission: 'org:ai_basic' });
    const hasPro = await has({ permission: 'org:ai_pro' });

    console.log('Clerk permissions:', { hasBasic, hasPro });

    const response = {
      userId: user.id,
      email: user.emailAddresses[0]?.emailAddress,
      database: {
        plan: dbPlan,
        isProPlan: dbPlan === 'AI_BASIC' || dbPlan === 'AI_PRO'
      },
      clerk: {
        metadata_plan: clerkPlan,
        metadata_status: clerkPlan === 'ai_basic' || clerkPlan === 'ai_pro' ? 'VALID' : 'MISSING'
      },
      summary: {
        hasProPlan: dbPlan === 'AI_BASIC' || dbPlan === 'AI_PRO',
        source: 'database',
        status: dbPlan === 'FREE' ? 'UPGRADE_NEEDED' : 'ACTIVE'
      },
      debug: {
        dbPlan,
        clerkPlan,
        message: dbPlan === 'FREE' ? 'User needs to upgrade' : `User has ${dbPlan} plan`
      }
    };

    console.log('Verification result:', response);
    return NextResponse.json(response);

  } catch (error) {
    console.error('Plan verification error:', error);
    return NextResponse.json({
      error: 'Failed to verify plan',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { action } = await request.json();

    if (action === 'sync') {
      console.log('=== SYNCING PLAN FROM DATABASE TO CLERK ===');

      // Get plan from database
      const dbUser = await prisma.user.findUnique({
        where: { clerkId: user.id },
        select: { plan: true },
      });

      const plan = dbUser?.plan;

      if (!plan || plan === 'FREE') {
        return NextResponse.json({
          success: false,
          message: 'User is on FREE plan - no sync needed'
        });
      }

      // Update Clerk metadata
      const clerk = await clerkClient();
      await clerk.users.updateUser(user.id, {
        publicMetadata: {
          plan: plan.toLowerCase(), // ai_basic or ai_pro
        },
      });

      console.log('Clerk metadata updated to:', plan.toLowerCase());

      return NextResponse.json({
        success: true,
        message: `Plan synced: ${plan}`,
        plan: plan.toLowerCase()
      });

    } else {
      return NextResponse.json(
        { error: 'Invalid action' },
        { status: 400 }
      );
    }

  } catch (error) {
    console.error('Sync error:', error);
    return NextResponse.json({
      error: 'Failed to sync plan',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
