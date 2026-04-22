import Vapi from "@vapi-ai/web";

// Lazy initialization to avoid stale environment variables with Turbopack
let vapiInstance: any = null;
let isInitialized = false;

function initializeVapi() {
  if (isInitialized && vapiInstance) {
    return vapiInstance;
  }

  try {
    const apiKey = process.env.NEXT_PUBLIC_VAPI_API_KEY;
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;

    console.log('[VAPI] Initializing with fresh env vars...');
    console.log('[VAPI] API key present:', !!apiKey);
    console.log('[VAPI] Assistant ID present:', !!assistantId);
    console.log('[VAPI] API key length:', apiKey?.length);

    if (!apiKey) {
      console.error('[VAPI] ❌ API key is not set!');
      return null;
    } else if (!assistantId) {
      console.error('[VAPI] ❌ Assistant ID is not set!');
      return null;
    } else {
      // Initialize with the public key
      vapiInstance = new Vapi({
        publicKey: apiKey,
      });

      console.log('[VAPI] ✅ Instance created successfully');
      console.log('[VAPI] Methods available:', {
        hasStart: typeof vapiInstance.start === 'function',
        hasStop: typeof vapiInstance.stop === 'function',
        hasOn: typeof vapiInstance.on === 'function',
        hasOff: typeof vapiInstance.off === 'function'
      });

      isInitialized = true;
      return vapiInstance;
    }
  } catch (error) {
    console.error('[VAPI] ❌ Failed to initialize:', error);
    return null;
  }
}

// Create a proxy that initializes on first use
export const vapi = new Proxy({} as any, {
  get: (target, prop) => {
    const instance = initializeVapi();
    if (!instance) {
      console.warn(`[VAPI] Attempted to access ${String(prop)} but VAPI is not initialized`);
      return undefined;
    }
    return instance[prop as keyof typeof instance];
  }
});
