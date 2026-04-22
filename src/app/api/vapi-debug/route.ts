import { NextResponse } from 'next/server';

export async function GET() {
  const diagnostics = {
    timestamp: new Date().toISOString(),
    environment: {
      apiKeyExists: !!process.env.NEXT_PUBLIC_VAPI_API_KEY,
      apiKeyLength: process.env.NEXT_PUBLIC_VAPI_API_KEY?.length || 0,
      assistantIdExists: !!process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID,
      assistantId: process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID,
      nodeEnv: process.env.NODE_ENV,
    },
    checks: [] as any[],
    recommendations: [] as string[]
  };

  try {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY;
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    // Check 1: Credentials exist
    if (!apiKey) {
      diagnostics.checks.push({
        name: 'API Key',
        status: 'FAIL',
        message: 'VAPI_API_KEY not found'
      });
      diagnostics.recommendations.push('Add NEXT_PUBLIC_VAPI_API_KEY to .env file');
    } else {
      diagnostics.checks.push({
        name: 'API Key',
        status: 'PASS',
        message: `API Key present (${apiKey.length} chars)`
      });
    }

    if (!assistantId) {
      diagnostics.checks.push({
        name: 'Assistant ID',
        status: 'FAIL',
        message: 'VAPI_ASSISTANT_ID not found'
      });
      diagnostics.recommendations.push('Add NEXT_PUBLIC_VAPI_ASSISTANT_ID to .env file');
    } else {
      diagnostics.checks.push({
        name: 'Assistant ID',
        status: 'PASS',
        message: `Assistant ID present: ${assistantId}`
      });
    }

    // Check 2: API connectivity
    if (apiKey && assistantId) {
      try {
        const response = await fetch(`https://api.vapi.ai/assistant/${assistantId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const assistant = await response.json();
          diagnostics.checks.push({
            name: 'API Connectivity',
            status: 'PASS',
            message: `Connected to VAPI API`
          });

          // Check 3: Assistant exists
          diagnostics.checks.push({
            name: 'Assistant Exists',
            status: 'PASS',
            message: `Assistant found: ${assistant.name}`
          });

          // Check 4: Voice configuration
          const hasVoice = !!assistant.voice;
          const voiceProvider = assistant.voice?.provider;
          const voiceModel = assistant.voice?.voiceId;

          if (!hasVoice || !voiceProvider) {
            diagnostics.checks.push({
              name: 'Voice Configuration',
              status: 'FAIL',
              message: 'Voice not configured in VAPI assistant',
              voiceProvider: voiceProvider || 'NOT SET',
              voiceId: voiceModel || 'NOT SET'
            });
            diagnostics.recommendations.push('Go to VAPI Dashboard → Edit Assistant → Configure Voice/TTS');
            diagnostics.recommendations.push('Select a voice provider (OpenAI, Google, ElevenLabs, etc)');
            diagnostics.recommendations.push('Save and test again');
          } else {
            diagnostics.checks.push({
              name: 'Voice Configuration',
              status: 'PASS',
              message: `Voice configured with ${voiceProvider}`,
              voiceProvider: voiceProvider,
              voiceId: voiceModel
            });
          }

          // Check 5: Transcriber configuration
          const hasTranscriber = !!assistant.transcriber;
          const transcriber = assistant.transcriber?.provider;

          if (!hasTranscriber || !transcriber) {
            diagnostics.checks.push({
              name: 'Transcriber Configuration',
              status: 'FAIL',
              message: 'Speech-to-text not configured',
              transcriber: transcriber || 'NOT SET'
            });
            diagnostics.recommendations.push('Configure Transcriber: Go to VAPI Dashboard → Edit Assistant → Transcriber');
            diagnostics.recommendations.push('Select a speech-to-text provider (Deepgram, OpenAI, etc)');
          } else {
            diagnostics.checks.push({
              name: 'Transcriber Configuration',
              status: 'PASS',
              message: `Transcriber: ${transcriber}`
            });
          }

          // Check 6: Model configuration
          const modelProvider = assistant.model?.provider;
          if (!modelProvider) {
            diagnostics.checks.push({
              name: 'Model Configuration',
              status: 'FAIL',
              message: 'AI Model not configured'
            });
          } else {
            diagnostics.checks.push({
              name: 'Model Configuration',
              status: 'PASS',
              message: `Model: ${modelProvider}`
            });
          }

        } else {
          const errorText = await response.text();
          diagnostics.checks.push({
            name: 'API Connectivity',
            status: 'FAIL',
            message: `VAPI API error: ${response.status}`,
            error: errorText.substring(0, 200)
          });

          if (response.status === 401) {
            diagnostics.recommendations.push('API Key is invalid or expired. Get a new one from VAPI Dashboard');
          } else if (response.status === 404) {
            diagnostics.recommendations.push('Assistant not found. Check if Assistant ID is correct');
          }
        }
      } catch (error) {
        diagnostics.checks.push({
          name: 'API Connectivity',
          status: 'FAIL',
          message: `Network error: ${error instanceof Error ? error.message : 'Unknown'}`
        });
        diagnostics.recommendations.push('Check internet connection');
        diagnostics.recommendations.push('Check if firewall is blocking VAPI API');
      }
    }

    // Overall status
    const failedChecks = diagnostics.checks.filter(c => c.status === 'FAIL').length;
    const overallStatus = failedChecks === 0 ? 'READY' : 'NEEDS_FIX';

    return NextResponse.json({
      status: overallStatus,
      failedCheckCount: failedChecks,
      diagnostics,
      nextSteps: diagnostics.recommendations.length > 0
        ? diagnostics.recommendations
        : ['All checks passed! Try starting a voice call.']
    });

  } catch (error) {
    diagnostics.checks.push({
      name: 'Overall Check',
      status: 'ERROR',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
    return NextResponse.json(diagnostics, { status: 500 });
  }
}
