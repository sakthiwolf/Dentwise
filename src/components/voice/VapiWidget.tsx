"use client";

import { vapi } from "@/lib/vapi";
import { useUser } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { Card } from "../ui/card";
import Image from "next/image";
import { Button } from "../ui/button";

function VapiWidget() {
  const [callActive, setCallActive] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [isTestingVapi, setIsTestingVapi] = useState(false);
  const [callEnded, setCallEnded] = useState(false);

  const { user, isLoaded } = useUser();
  const messageContainerRef = useRef<HTMLDivElement>(null);

  // Check VAPI initialization and readiness
  useEffect(() => {
    console.log('VapiWidget mounted, checking VAPI...');
    console.log('VAPI instance:', vapi);
    console.log('VAPI constructor:', vapi?.constructor?.name);
    console.log('Assistant ID:', process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
    console.log('API Key exists:', !!process.env.NEXT_PUBLIC_VAPI_API_KEY);
    console.log('API Key length:', process.env.NEXT_PUBLIC_VAPI_API_KEY?.length);

    if (!process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID) {
      console.error('VAPI_ASSISTANT_ID is not set!');
    }
    if (!process.env.NEXT_PUBLIC_VAPI_API_KEY) {
      console.error('VAPI_API_KEY is not set!');
    }

    // Check if VAPI is ready
    const checkVapiReady = () => {
      console.log('Checking VAPI readiness...');
      console.log('VAPI methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(vapi)));
      console.log('VAPI has start method:', typeof vapi.start === 'function');
      console.log('VAPI has stop method:', typeof vapi.stop === 'function');
      console.log('VAPI has on method:', typeof vapi.on === 'function');
      console.log('VAPI has off method:', typeof vapi.off === 'function');
    };

    checkVapiReady();
  }, []);

  // auto-scroll for messages
  useEffect(() => {
    if (messageContainerRef.current) {
      messageContainerRef.current.scrollTop = messageContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // setup event listeners for VAPI
  useEffect(() => {
    console.log('Setting up VAPI event listeners...');

    const handleCallStart = () => {
      console.log("Call started");
      setConnecting(false);
      setCallActive(true);
      setCallEnded(false);
    };

    const handleCallEnd = () => {
      console.log("Call ended");
      setCallActive(false);
      setConnecting(false);
      setIsSpeaking(false);
      setCallEnded(true);
    };

    const handleSpeechStart = () => {
      console.log("AI started Speaking");
      setIsSpeaking(true);
    };

    const handleSpeechEnd = () => {
      console.log("AI stopped Speaking");
      setIsSpeaking(false);
    };

    const handleMessage = (message: any) => {
      console.log("Received message:", message);
      if (message.type === "transcript" && message.transcriptType === "final") {
        const newMessage = { content: message.transcript, role: message.role };
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    const handleError = (error: any) => {
      console.error("=== VAPI ERROR RECEIVED ===");
      console.error("Raw error:", error);
      console.error("Error type:", typeof error);
      console.error("Error constructor:", error?.constructor?.name);
      console.error("Error keys:", Object.keys(error || {}));
      console.error("Error toString:", error?.toString?.());
      console.error("Error message:", error?.message);
      console.error("Error code:", error?.code);
      console.error("Error status:", error?.status);
      console.error("Error details:", JSON.stringify(error, Object.getOwnPropertyNames(error || {}), 2));

      setConnecting(false);
      setCallActive(false);

      // Build troubleshooting message
      let errorMessage = "Voice call failed. ";
      let troubleshootingSteps = [
        "1. Click 'Test VAPI' button to run diagnostics",
        "2. Check all configuration items are marked ✅",
        "3. If any show ❌, follow the suggested fixes"
      ];

      // Handle empty error object
      if (!error || Object.keys(error).length === 0) {
        console.warn("Empty error object - likely configuration issue");
        errorMessage = "Voice assistant failed to initialize.\n\n" +
          "MOST LIKELY CAUSE: Voice is not configured in VAPI.\n\n" +
          "Quick Fix:\n" +
          "1. Click 'Test VAPI' to see what's missing\n" +
          "2. Go to https://dashboard.vapi.ai\n" +
          "3. Edit your assistant\n" +
          "4. Configure: Voice (TTS) + Transcriber (STT)\n" +
          "5. Save and refresh this page";
      } else if (error?.message?.includes('401') || error?.message?.includes('Unauthorized')) {
        errorMessage = "Authentication Failed\n\n" +
          "Your API key is invalid or expired.\n\n" +
          "Fix:\n" +
          "1. Go to https://dashboard.vapi.ai/account/billing\n" +
          "2. Get a new API key\n" +
          "3. Update .env file with new key\n" +
          "4. Restart the application";
      } else if (error?.message?.includes('404') || error?.message?.includes('not found')) {
        errorMessage = "Assistant Not Found\n\n" +
          "The assistant ID doesn't exist or was deleted.\n\n" +
          "Fix:\n" +
          "1. Go to https://dashboard.vapi.ai\n" +
          "2. Create a new assistant\n" +
          "3. Copy the assistant ID\n" +
          "4. Update .env: NEXT_PUBLIC_VAPI_ASSISTANT_ID=<new-id>\n" +
          "5. Restart the application";
      } else if (error?.message?.includes('voice') || error?.message?.includes('speech') || error?.message?.includes('audio')) {
        errorMessage = "Voice Configuration Error\n\n" +
          "The assistant doesn't have voice/TTS configured.\n\n" +
          "Fix:\n" +
          "1. Go to https://dashboard.vapi.ai\n" +
          "2. Edit your assistant\n" +
          "3. Go to Voice section\n" +
          "4. Select a voice provider (e.g., OpenAI TTS)\n" +
          "5. Choose a voice model\n" +
          "6. Save and refresh";
      } else if (error?.message?.includes('Failed to fetch') || error?.message?.includes('NetworkError')) {
        errorMessage = "Network Error\n\n" +
          "Can't connect to VAPI servers.\n\n" +
          "Fix:\n" +
          "1. Check your internet connection\n" +
          "2. Disable VPN or firewall temporarily\n" +
          "3. Clear browser cache (Ctrl+Shift+Delete)\n" +
          "4. Refresh the page";
      } else if (error?.message) {
        errorMessage = `Call Error: ${error.message}\n\n` +
          "Click 'Test VAPI' for detailed diagnostics.";
      }

      // Show detailed error message
      alert(errorMessage);
    };

    vapi
      .on("call-start", handleCallStart)
      .on("call-end", handleCallEnd)
      .on("speech-start", handleSpeechStart)
      .on("speech-end", handleSpeechEnd)
      .on("message", handleMessage)
      .on("error", handleError);

    console.log('VAPI event listeners attached');

    // cleanup event listeners on unmount
    return () => {
      console.log('Cleaning up VAPI event listeners');
      vapi
        .off("call-start", handleCallStart)
        .off("call-end", handleCallEnd)
        .off("speech-start", handleSpeechStart)
        .off("speech-end", handleSpeechEnd)
        .off("message", handleMessage)
        .off("error", handleError);
    };
  }, []);

  const testVapiConnection = async () => {
    setIsTestingVapi(true);
    try {
      console.log('🔍 Starting comprehensive VAPI diagnostics...');

      // First, run our debug endpoint
      const debugResponse = await fetch('/api/vapi-debug');
      const debugData = await debugResponse.json();

      console.log('📋 Diagnostic Report:', debugData);

      // Build a user-friendly message
      let message = `VAPI Status: ${debugData.status}\n\n`;
      message += '═══ Configuration Checks ═══\n';

      debugData.diagnostics.checks.forEach((check: any) => {
        const icon = check.status === 'PASS' ? '✅' : '❌';
        message += `${icon} ${check.name}: ${check.message}\n`;
        if (check.voiceProvider) message += `   Voice: ${check.voiceProvider}\n`;
        if (check.transcriber) message += `   Transcriber: ${check.transcriber}\n`;
      });

      if (debugData.nextSteps.length > 0) {
        message += '\n═══ What To Do ═══\n';
        debugData.nextSteps.forEach((step: string, idx: number) => {
          message += `${idx + 1}. ${step}\n`;
        });
      }

      console.log('✨ Formatted message:', message);
      alert(message);

    } catch (error) {
      console.error('❌ Debug test error:', error);
      alert(
        '❌ Failed to run diagnostics.\n\n' +
        'Possible issues:\n' +
        '1. API Key is missing or invalid\n' +
        '2. Assistant ID is missing or invalid\n' +
        '3. Voice is not configured in VAPI\n' +
        '4. Network connectivity issue\n\n' +
        'Check console (F12) for more details.'
      );
    } finally {
      setIsTestingVapi(false);
    }
  };

  const toggleCall = async () => {
    console.log('Toggle call clicked, current state:', { callActive, connecting, callEnded });

    // Check if VAPI is properly initialized
    if (!vapi) {
      console.error('VAPI instance is null or undefined!');
      alert('VAPI is not properly initialized. Please check your configuration.');
      return;
    }

    // Validate environment variables
    if (!process.env.NEXT_PUBLIC_VAPI_API_KEY) {
      console.error('VAPI_API_KEY is not set!');
      alert('VAPI API key is not configured. Please check your environment variables.');
      return;
    }

    if (!process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID) {
      console.error('VAPI_ASSISTANT_ID is not set!');
      alert('VAPI Assistant ID is not configured. Please check your environment variables.');
      return;
    }

    if (callActive) {
      console.log('Stopping call...');
      vapi.stop();
    } else {
      try {
        setConnecting(true);
        setMessages([]);
        setCallEnded(false);

        // Request microphone permission first
        console.log('Requesting microphone permission...');
        console.log('Current protocol:', window.location.protocol);
        console.log('Is secure context:', window.isSecureContext);
        console.log('Hostname:', window.location.hostname);

        // Check if we can access microphone
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error('Microphone access is not supported in this browser.');
        }

        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true
            }
          });
          console.log('Microphone permission granted');

          // Stop the stream immediately as VAPI will handle audio
          stream.getTracks().forEach(track => track.stop());
        } catch (micError: any) {
          console.error('Microphone permission denied or failed:', micError);
          console.error('Error name:', micError?.name);
          console.error('Error message:', micError?.message);

          if (micError?.name === 'NotAllowedError') {
            throw new Error('Microphone permission was denied. Please allow microphone access and try again.');
          } else if (micError?.name === 'NotFoundError') {
            throw new Error('No microphone found. Please connect a microphone and try again.');
          } else if (micError?.name === 'NotReadableError') {
            throw new Error('Microphone is already in use by another application.');
          } else {
            throw new Error('Microphone access failed: ' + (micError?.message || 'Unknown error'));
          }
        }

        console.log('Starting call with assistant ID:', process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID);
        console.log('VAPI instance methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(vapi)));

        try {
          console.log('🎤 VAPI CALL INITIALIZATION');
          const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
          const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY;

          console.log('Assistant ID:', assistantId);
          console.log('API Key exists:', !!apiKey);
          console.log('API Key format:', apiKey?.substring(0, 10) + '...');

          console.log('VAPI instance state before start:', {
            isInitialized: !!vapi,
            hasStartMethod: typeof vapi.start === 'function',
            assistantId,
            apiKeyLength: apiKey?.length,
            isSecureContext: window.isSecureContext,
            protocol: window.location.protocol,
            hostname: window.location.hostname
          });

          // Check if we're in a secure context (required for microphone)
          if (!window.isSecureContext && window.location.protocol !== 'http:') {
            throw new Error('VAPI requires a secure context (HTTPS) or localhost for microphone access.');
          }

          // Validate credentials before calling VAPI
          if (!apiKey || apiKey.length === 0) {
            throw new Error('VAPI API Key is missing or empty. Check .env file for NEXT_PUBLIC_VAPI_API_KEY.');
          }

          if (!assistantId || assistantId.length === 0) {
            throw new Error('VAPI Assistant ID is missing or empty. Check .env file for NEXT_PUBLIC_VAPI_ASSISTANT_ID.');
          }

          // Small delay to ensure VAPI is ready
          await new Promise(resolve => setTimeout(resolve, 500));
          console.log('📞 Starting VAPI call...');

          // Start call with assistant ID - VAPI SDK expects assistantId parameter
          const result = await vapi.start({
            assistantId: assistantId,
          });
          console.log('✅ VAPI start successful:', result);
          console.log('📱 Call started successfully');
        } catch (startError: any) {
          console.error('❌ VAPI start error:', startError);
          console.error('Error type:', typeof startError);
          console.error('Error name:', startError?.name);
          console.error('Error constructor:', startError?.constructor?.name);
          console.error('Error message:', startError?.message);
          console.error('Error keys:', Object.keys(startError || {}));
          console.error('Error toString:', startError?.toString?.());
          console.error('Full error:', startError);

          // Try to get more details from the error
          if (startError && typeof startError === 'object') {
            console.error('All error properties:', JSON.stringify(startError, Object.getOwnPropertyNames(startError)));
          }

          // Provide specific error messages based on error content
          let detailedError = startError?.message || startError?.toString?.() || 'Unknown error';

          if (detailedError.includes('Failed to fetch') || detailedError.includes('NetworkError')) {
            throw new Error('Network error: Unable to connect to VAPI servers. Please check your internet connection.');
          } else if (detailedError.includes('401') || detailedError.includes('Unauthorized')) {
            throw new Error('Authentication failed: Invalid API key. Please go to VAPI dashboard and verify your API key.');
          } else if (detailedError.includes('403') || detailedError.includes('Forbidden')) {
            throw new Error('Access denied: Your API key does not have permission to use this assistant.');
          } else if (detailedError.includes('404') || detailedError.includes('Not Found')) {
            throw new Error('Assistant not found: The assistant ID does not exist. Check VAPI dashboard.');
          } else if (detailedError.includes('secure context') || detailedError.includes('HTTPS')) {
            throw new Error('Security requirement: Voice calls require HTTPS or localhost.');
          } else if (detailedError.includes('voice') || detailedError.includes('speech') || detailedError.includes('audio')) {
            throw new Error('Voice/Audio configuration error: Assistant may not have voice enabled in VAPI. Click "Test VAPI" for details.');
          }

          throw startError;
        }
      } catch (error) {
        console.error("❌ Failed to start call", error);
        setConnecting(false);

        // Provide specific error messages based on error type
        let errorMessage = "Voice call failed. ";
        let troubleshootingSteps: string[] = [];

        if (error instanceof Error) {
          console.log('Error message:', error.message);

          if (error.message.includes('permission') || error.message.includes('microphone') || error.message.includes('NotAllowedError')) {
            errorMessage = '🎤 Microphone Permission Denied\n\n' +
              'You need to allow microphone access to make voice calls.\n\n' +
              'Fix:\n' +
              '1. Look for a microphone icon in your browser address bar\n' +
              '2. Click it and select "Allow"\n' +
              '3. Try the call again\n\n' +
              'If you blocked it:\n' +
              '1. Click the lock/settings icon in address bar\n' +
              '2. Find "Microphone" setting\n' +
              '3. Change to "Allow"\n' +
              '4. Refresh the page';
          } else if (error.message.includes('network') || error.message.includes('fetch') || error.message.includes('Network')) {
            errorMessage = '🌐 Network Connection Error\n\n' +
              'Cannot connect to VAPI servers.\n\n' +
              'Fix:\n' +
              '1. Check your internet connection\n' +
              '2. Try disabling VPN temporarily\n' +
              '3. Clear browser cache (Ctrl+Shift+Delete)\n' +
              '4. Refresh the page\n' +
              '5. Try again\n\n' +
              'If still failing, try a different browser.';
          } else if (error.message.includes('401') || error.message.includes('Unauthorized') || error.message.includes('API Key')) {
            errorMessage = '🔐 API Key Problem\n\n' +
              'Your VAPI API key is invalid or missing.\n\n' +
              'Fix:\n' +
              '1. Go to https://dashboard.vapi.ai/account/billing\n' +
              '2. Copy your API key\n' +
              '3. Update .env file:\n' +
              '   NEXT_PUBLIC_VAPI_API_KEY=<your-new-key>\n' +
              '4. Restart the application\n' +
              '5. Try again';
          } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
            errorMessage = '🚫 Access Denied\n\n' +
              'Your API key does not have permission to use this assistant.\n\n' +
              'Fix:\n' +
              '1. Go to VAPI Dashboard\n' +
              '2. Check your account permissions\n' +
              '3. Verify your billing status\n' +
              '4. Contact VAPI support if needed';
          } else if (error.message.includes('404') || error.message.includes('Not Found') || error.message.includes('Assistant')) {
            errorMessage = '❓ Assistant Not Found\n\n' +
              'The assistant ID does not exist or was deleted.\n\n' +
              'Fix:\n' +
              '1. Go to https://dashboard.vapi.ai\n' +
              '2. Check if your assistant exists\n' +
              '3. If not, create a new assistant\n' +
              '4. Copy the new Assistant ID\n' +
              '5. Update .env:\n' +
              '   NEXT_PUBLIC_VAPI_ASSISTANT_ID=<new-id>\n' +
              '6. Restart the application';
          } else if (error.message.includes('voice') || error.message.includes('speech') || error.message.includes('audio') || error.message.includes('Voice/Audio')) {
            errorMessage = '🔊 Voice Configuration Missing\n\n' +
              'The assistant does not have voice/TTS configured.\n\n' +
              'Fix:\n' +
              '1. Go to https://dashboard.vapi.ai\n' +
              '2. Edit your assistant\n' +
              '3. Scroll to "Voice" section\n' +
              '4. Select a voice provider:\n' +
              '   - OpenAI TTS (recommended)\n' +
              '   - Google Cloud TTS\n' +
              '   - ElevenLabs\n' +
              '5. Choose a voice model\n' +
              '6. Click Save\n' +
              '7. Refresh this page\n' +
              '8. Try the call again';
          } else if (error.message.includes('secure context') || error.message.includes('HTTPS')) {
            errorMessage = '🔒 Security Requirement\n\n' +
              'Voice calls require HTTPS or localhost.\n\n' +
              'If on localhost:\n' +
              '1. Make sure you\'re using http://localhost:3000\n' +
              '2. Not http://<your-ip>:3000\n\n' +
              'If online:\n' +
              '1. Use https:// URLs only\n' +
              '2. Not http://';
          } else {
            errorMessage = `❌ Call Failed: ${error.message}\n\n` +
              'Troubleshooting:\n' +
              '1. Click "Test VAPI" button to check configuration\n' +
              '2. Check browser console (F12) for detailed error\n' +
              '3. Verify all settings in VAPI Dashboard\n' +
              '4. Try refreshing the page';
          }
        } else {
          errorMessage = '❌ Voice Call Failed\n\n' +
            'Unknown error occurred.\n\n' +
            'Troubleshooting:\n' +
            '1. Open browser console (F12)\n' +
            '2. Look for red error messages\n' +
            '3. Click "Test VAPI" to diagnose\n' +
            '4. Check your internet connection\n' +
            '5. Try refreshing the page';
        }

        alert(errorMessage);
      }
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="max-w-5xl mx-auto px-4 flex flex-col overflow-hidden pb-20">
      {/* TITLE */}
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold font-mono">
          <span>Talk to Your </span>
          <span className="text-primary uppercase">AI Dental Assistant</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Have a voice conversation with our AI assistant for dental advice and guidance
        </p>
      </div>

      {/* VIDEO CALL AREA */}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* AI ASSISTANT CARD */}

        <Card className="bg-card/90 backdrop-blur-sm border border-border overflow-hidden relative">
          <div className="aspect-video flex flex-col items-center justify-center p-6 relative">
            {/* AI VOICE ANIMATION */}
            <div
              className={`absolute inset-0 ${
                isSpeaking ? "opacity-30" : "opacity-0"
              } transition-opacity duration-300`}
            >
              {/* voice wave animation when speaking */}
              <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 flex justify-center items-center h-20">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className={`mx-1 h-16 w-1 bg-primary rounded-full ${
                      isSpeaking ? "animate-sound-wave" : ""
                    }`}
                    style={{
                      animationDelay: `${i * 0.1}s`,
                      height: isSpeaking ? `${Math.random() * 50 + 20}%` : "5%",
                    }}
                  />
                ))}
              </div>
            </div>

            {/* AI LOGO */}
            <div className="relative size-32 mb-4">
              <div
                className={`absolute inset-0 bg-primary opacity-10 rounded-full blur-lg ${
                  isSpeaking ? "animate-pulse" : ""
                }`}
              />

              <div className="relative w-full h-full rounded-full bg-card flex items-center justify-center border border-border overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-primary/5"></div>
                <Image
                  src="/logo.png"
                  alt="AI Dental Assistant"
                  width={80}
                  height={80}
                  className="w-20 h-20 object-contain"
                />
              </div>
            </div>

            <h2 className="text-xl font-bold text-foreground">DentWise AI</h2>
            <p className="text-sm text-muted-foreground mt-1">Dental Assistant</p>

            {/* SPEAKING INDICATOR */}
            <div
              className={`mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-card border border-border ${
                isSpeaking ? "border-primary" : ""
              }`}
            >
              <div
                className={`w-2 h-2 rounded-full ${
                  isSpeaking ? "bg-primary animate-pulse" : "bg-muted"
                }`}
              />

              <span className="text-xs text-muted-foreground">
                {isSpeaking
                  ? "Speaking..."
                  : callActive
                  ? "Listening..."
                  : callEnded
                  ? "Call ended"
                  : "Waiting..."}
              </span>
            </div>
          </div>
        </Card>

        {/* USER CARD */}
        <Card className={`bg-card/90 backdrop-blur-sm border overflow-hidden relative`}>
          <div className="aspect-video flex flex-col items-center justify-center p-6 relative">
            {/* User Image */}
            <div className="relative size-32 mb-4">
              <Image
                src={user?.imageUrl!}
                alt="User"
                width={128}
                height={128}
                className="size-full object-cover rounded-full"
              />
            </div>

            <h2 className="text-xl font-bold text-foreground">You</h2>
            <p className="text-sm text-muted-foreground mt-1">
              {user ? (user.firstName + " " + (user.lastName || "")).trim() : "Guest"}
            </p>

            {/* User Ready Text */}
            <div className={`mt-4 flex items-center gap-2 px-3 py-1 rounded-full bg-card border`}>
              <div className={`w-2 h-2 rounded-full bg-muted`} />
              <span className="text-xs text-muted-foreground">Ready</span>
            </div>
          </div>
        </Card>
      </div>

      {/* MESSAGE CONTAINER */}
      {messages.length > 0 && (
        <div
          ref={messageContainerRef}
          className="w-full bg-card/90 backdrop-blur-sm border border-border rounded-xl p-4 mb-8 h-64 overflow-y-auto transition-all duration-300 scroll-smooth"
        >
          <div className="space-y-3">
            {messages.map((msg, index) => (
              <div key={index} className="message-item animate-in fade-in duration-300">
                <div className="font-semibold text-xs text-muted-foreground mb-1">
                  {msg.role === "assistant" ? "DentWise AI" : "You"}:
                </div>
                <p className="text-foreground">{msg.content}</p>
              </div>
            ))}

            {callEnded && (
              <div className="message-item animate-in fade-in duration-300">
                <div className="font-semibold text-xs text-primary mb-1">System:</div>
                <p className="text-foreground">Call ended. Thank you for using DentWise AI!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* CALL CONTROLS */}
      <div className="w-full flex justify-center gap-4">
        <Button
          variant="outline"
          onClick={testVapiConnection}
          disabled={isTestingVapi || connecting || callActive}
          className="w-32"
        >
          {isTestingVapi ? 'Testing...' : 'Test VAPI'}
        </Button>

        <Button
          className={`w-44 text-xl rounded-3xl ${
            callActive
              ? "bg-destructive hover:bg-destructive/90"
              : "bg-primary hover:bg-primary/90"
          } text-white relative`}
          onClick={toggleCall}
          disabled={connecting}
        >
          {connecting && (
            <span className="absolute inset-0 rounded-full animate-ping bg-primary/50 opacity-75"></span>
          )}

          <span>
            {callActive
              ? "End Call"
              : connecting
              ? "Connecting..."
              : "Start Call"}
          </span>
        </Button>
      </div>
    </div>
  );
}

export default VapiWidget;
