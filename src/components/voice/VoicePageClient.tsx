'use client';

import Navbar from "@/components/Navbar";
import FeatureCards from "@/components/voice/FeatureCards";
import ProPlanRequired from "@/components/voice/ProPlanRequired";
import VapiWidget from "@/components/voice/VapiWidget";
import WelcomeSection from "@/components/voice/WelcomeSection";
import { useUser } from "@clerk/nextjs";
import { useEffect, useState } from "react";

interface VoicePageClientProps {
  initialHasProPlan: boolean;
}

function VoicePageClient({ initialHasProPlan }: VoicePageClientProps) {
  const { user, isLoaded } = useUser();
  const [hasProPlan, setHasProPlan] = useState(initialHasProPlan);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if we need to refresh the user's plan (after payment)
    const urlParams = new URLSearchParams(window.location.search);
    const shouldRefresh = urlParams.get('refresh') === 'true';

    if (shouldRefresh && user) {
      setIsLoading(true);
      console.log('Refreshing user plan after payment...');

      // Force refresh user data from Clerk
      user.reload().then(async () => {
        console.log('User reloaded from Clerk');
        console.log('Updated Clerk metadata:', user.publicMetadata);

        // Check if user now has pro plan from Clerk metadata (as source of truth)
        let newHasProPlan = user.publicMetadata?.plan === 'ai_basic' || user.publicMetadata?.plan === 'ai_pro';
        console.log('Plan from Clerk metadata:', user.publicMetadata?.plan, '- Has plan:', newHasProPlan);

        // If not found in Clerk metadata, check database directly
        if (!newHasProPlan) {
          console.log('Plan not found in Clerk metadata, checking database...');
          try {
            const response = await fetch('/api/check-user-plan');
            if (response.ok) {
              const data = await response.json();
              console.log('Plan from database:', data.plan);
              newHasProPlan = data.plan === 'AI_BASIC' || data.plan === 'AI_PRO';
              console.log('Database check result - Has plan:', newHasProPlan);
            } else {
              console.error('Database check failed:', response.status);
            }
          } catch (error) {
            console.error('Failed to check user plan from database:', error);
          }
        }

        setHasProPlan(newHasProPlan);
        setIsLoading(false);

        // Clean up URL
        window.history.replaceState({}, '', '/voice');
      });
    } else if (isLoaded && user && !shouldRefresh) {
      // On initial load, also check the database to ensure plan is up to date
      console.log('Initial load - checking plan from database');
      const checkPlan = async () => {
        try {
          const response = await fetch('/api/check-user-plan');
          if (response.ok) {
            const data = await response.json();
            console.log('Plan from database on load:', data.plan);
            const dbHasPlan = data.plan === 'AI_BASIC' || data.plan === 'AI_PRO';

            // Update if database has a plan
            if (dbHasPlan) {
              setHasProPlan(dbHasPlan);
            }
          }
        } catch (error) {
          console.error('Failed to check user plan:', error);
        }
      };

      checkPlan();
    }
  }, [user, isLoaded]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Activating your subscription...</p>
        </div>
      </div>
    );
  }

  if (!hasProPlan) return <ProPlanRequired />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
        <WelcomeSection />
        <FeatureCards />
      </div>

      <VapiWidget />
    </div>
  );
}

export default VoicePageClient;