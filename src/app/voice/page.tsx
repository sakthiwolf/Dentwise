import VoicePageClient from "@/components/voice/VoicePageClient";
import { auth, currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

async function VoicePage() {
  try {
    const user = await currentUser();
    const { has } = await auth();

    // First check: Clerk permissions
    let hasProPlan = has({ plan: "ai_basic" }) || has({ plan: "ai_pro" });
    console.log('Clerk permission check result:', hasProPlan);

    // Second check: Database (source of truth)
    if (!hasProPlan && user) {
      console.log('Checking database for plan...');
      try {
        const dbUser = await prisma.user.findUnique({
          where: { clerkId: user.id },
          select: { plan: true },
        });

        if (dbUser) {
          console.log('User plan in database:', dbUser.plan);
          hasProPlan = dbUser.plan === 'AI_BASIC' || dbUser.plan === 'AI_PRO';
        }
      } catch (dbError) {
        console.error('Database check failed:', dbError);
      }
    }

    console.log('Final plan status:', hasProPlan);
    return <VoicePageClient initialHasProPlan={hasProPlan} />;
  } catch (error) {
    console.error('VoicePage error:', error);
    // On error, default to false for safety
    return <VoicePageClient initialHasProPlan={false} />;
  }
}

export default VoicePage;
