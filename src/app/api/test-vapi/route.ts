import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY;
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    console.log('Testing VAPI configuration...');
    console.log('API Key exists:', !!apiKey);
    console.log('Assistant ID exists:', !!assistantId);
    console.log('Assistant ID:', assistantId);

    if (!apiKey) {
      return NextResponse.json({
        success: false,
        error: 'VAPI_API_KEY is not configured'
      }, { status: 500 });
    }

    if (!assistantId) {
      return NextResponse.json({
        success: false,
        error: 'VAPI_ASSISTANT_ID is not configured'
      }, { status: 500 });
    }

    // Test API call to VAPI
    try {
      const response = await fetch(`https://api.vapi.ai/assistant/${assistantId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('VAPI API response status:', response.status);

      if (response.ok) {
        const assistant = await response.json();
        console.log('Assistant found:', assistant.name || 'Unknown name');

        // Check if assistant has voice configuration
        const hasVoice = !!assistant.voice;
        const voiceProvider = assistant.voice?.provider;
        const speechConfig = !!assistant.model?.messages;

        console.log('Assistant voice config:', {
          id: assistant.id,
          name: assistant.name,
          hasVoice,
          voiceProvider,
          model: assistant.model?.provider,
          hasSpeechConfig: speechConfig,
          fullAssistant: JSON.stringify(assistant, null, 2).substring(0, 500)
        });

        // Check if voice is properly configured
        if (!hasVoice) {
          console.warn('⚠️ Assistant does not have voice configuration!');
          return NextResponse.json({
            success: false,
            error: 'Assistant does not have voice/speech configured. Please configure voice settings in VAPI dashboard.',
            details: {
              assistantId: assistant.id,
              name: assistant.name,
              voiceConfigured: hasVoice,
              voiceProvider: voiceProvider
            }
          }, { status: 400 });
        }

        return NextResponse.json({
          success: true,
          message: 'VAPI configuration is valid',
          assistant: {
            id: assistant.id,
            name: assistant.name,
            model: assistant.model?.provider,
            voice: assistant.voice?.provider,
            voiceConfigured: hasVoice,
            voiceProvider: voiceProvider,
            transcriber: assistant.transcriber?.provider || 'unknown',
            status: assistant.status || 'unknown'
          }
        });
      } else {
        const errorText = await response.text();
        console.error('VAPI API error:', response.status, errorText);

        return NextResponse.json({
          success: false,
          error: `VAPI API returned ${response.status}: ${errorText}`
        }, { status: 500 });
      }
    } catch (fetchError) {
      console.error('Failed to connect to VAPI API:', fetchError);
      return NextResponse.json({
        success: false,
        error: 'Failed to connect to VAPI API',
        details: fetchError instanceof Error ? fetchError.message : 'Unknown error'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('Test VAPI error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}