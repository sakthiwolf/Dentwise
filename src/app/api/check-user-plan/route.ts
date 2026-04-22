import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const user = await currentUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user from database
    const dbUser = await prisma.user.findUnique({
      where: { clerkId: user.id },
      select: { plan: true },
    });

    if (!dbUser) {
      return NextResponse.json({ plan: 'FREE' });
    }

    return NextResponse.json({ plan: dbUser.plan });
  } catch (error) {
    console.error('Failed to check user plan:', error);
    return NextResponse.json({ error: 'Failed to check user plan' }, { status: 500 });
  }
}