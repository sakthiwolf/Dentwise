import { NextRequest, NextResponse } from 'next/server';
import { currentUser, clerkClient } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    console.log('Update subscription API called');

    const user = await currentUser();
    console.log('Current user:', user?.id);

    if (!user) {
      console.log('No user found');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan } = await request.json();
    console.log('Plan to update:', plan);

    if (!plan || !['AI_BASIC', 'AI_PRO'].includes(plan)) {
      console.log('Invalid plan:', plan);
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Check if user exists in database first
    console.log('Checking if user exists in database...');
    const existingUser = await prisma.user.findUnique({
      where: { clerkId: user.id },
    });

    if (!existingUser) {
      console.log('User not found in database, creating user...');
      // Create user if they don't exist
      await prisma.user.create({
        data: {
          clerkId: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.emailAddresses[0]?.emailAddress,
          phone: user.phoneNumbers[0]?.phoneNumber,
          plan: plan as 'AI_BASIC' | 'AI_PRO',
        },
      });
    } else {
      console.log('Updating existing user...');
      // Update user's subscription plan in database
      await prisma.user.update({
        where: {
          clerkId: user.id,
        },
        data: {
          plan: plan as 'AI_BASIC' | 'AI_PRO',
        },
      });
    }

    // Update Clerk user metadata
    console.log('Updating Clerk metadata...');
    try {
      const clerk = await clerkClient();
      await clerk.users.updateUser(user.id, {
        publicMetadata: {
          plan: plan.toLowerCase(), // ai_basic or ai_pro
        },
      });
      console.log('Clerk metadata updated successfully');
    } catch (clerkError) {
      console.error('Clerk metadata update failed:', clerkError);
      // Continue anyway - the database update is the primary source of truth
    }

    console.log('Subscription update successful');
    return NextResponse.json({
      success: true,
      message: 'Subscription updated successfully',
    });
  } catch (error) {
    console.error('Subscription update failed:', error);
    return NextResponse.json({
      error: 'Failed to update subscription',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}