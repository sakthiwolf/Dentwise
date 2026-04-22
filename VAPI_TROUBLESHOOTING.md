# 🎤 VAPI Voice Assistant - Troubleshooting Guide

## Error: "An error occurred during the call. Please try again."

This error usually means the VAPI assistant is not properly configured.

---

## 🚀 Quick Diagnostic Steps

### Step 1: Run Diagnostics
1. Go to http://localhost:3000/voice
2. Click the **"Test VAPI"** button
3. Read the diagnostic report carefully

### Step 2: Check What's Missing
The diagnostic will show ✅ (working) or ❌ (needs fix) for:
- API Key
- Assistant ID
- API Connectivity
- Voice Configuration (MOST COMMON ISSUE)
- Transcriber Configuration
- Model Configuration

---

## ❌ If Voice Configuration Shows Failed

**THIS IS THE #1 CAUSE OF THE ERROR**

### Fix: Configure Voice in VAPI Dashboard

1. **Go to:** https://dashboard.vapi.ai
2. **Find your assistant:** Look for ID `d15a626b-542b-4448-a624-378409a1ab2e`
3. **Click Edit** on the assistant
4. **Scroll to Voice section**
5. **Set Voice Provider** (choose one):
   - OpenAI TTS (free with credits)
   - Google Cloud TTS
   - ElevenLabs (best quality)
   - AWS Polly
   - Azure TTS
6. **Select a voice model** (each provider has different options)
7. **Click Save**

---

## ❌ If Transcriber Configuration Shows Failed

### Fix: Configure Speech-to-Text

1. **In the same VAPI Assistant editor**
2. **Scroll to Transcriber section**
3. **Set Transcriber Provider** (choose one):
   - Deepgram (recommended)
   - OpenAI Whisper
   - Google Cloud Speech
   - Azure Speech
4. **Click Save**

---

## ❌ If API Key Shows Failed

### Fix: Get New API Key

1. **Go to:** https://dashboard.vapi.ai/account/billing
2. **Get your API Key**
3. **Update .env file:**
   ```
   NEXT_PUBLIC_VAPI_API_KEY=your_new_api_key_here
   ```
4. **Restart the application**

---

## ❌ If Assistant ID Shows Failed

### Fix: Check or Create Assistant

1. **Go to:** https://dashboard.vapi.ai
2. **Check if your assistant exists**
3. **If not, create a new one:**
   - Click "Create Assistant"
   - Fill in the details
   - Copy the Assistant ID
   - Update .env: `NEXT_PUBLIC_VAPI_ASSISTANT_ID=new_id`
4. **Restart the application**

---

## 📋 Minimum Required Configuration

For the voice assistant to work, you MUST have:

| Component | Required | Current Status |
|-----------|----------|-----------------|
| API Key | ✅ Yes | Run Test VAPI |
| Assistant ID | ✅ Yes | Run Test VAPI |
| Voice (TTS) | ✅ Yes | Run Test VAPI |
| Transcriber (STT) | ✅ Yes | Run Test VAPI |
| Model (LLM) | ✅ Yes | Run Test VAPI |

---

## 🔧 After Making Changes

1. **Save in VAPI Dashboard**
2. **Refresh the web page** (Ctrl+R or Cmd+R)
3. **Click "Test VAPI"** again to verify
4. **Try starting a call**

---

## 📞 Still Not Working?

### Check Console for Errors
1. Press F12 to open DevTools
2. Go to **Console** tab
3. Look for red error messages
4. Try starting a call and check for errors

### Common Messages

- **"Voice is not supported"** → Configure Voice in VAPI
- **"Authentication failed"** → API Key is invalid
- **"Assistant not found"** → Assistant ID is wrong
- **"Network error"** → Check internet/firewall

---

## ✅ When It's Working

You should see:
- ✅ All diagnostics pass
- ✅ "Test VAPI" shows all checks passing
- ✅ Microphone asks for permission (first time)
- ✅ Call connects and plays sound
- ✅ You can hear the assistant speaking

---

## 📚 Useful Links

- VAPI Dashboard: https://dashboard.vapi.ai
- VAPI Documentation: https://docs.vapi.ai
- Voice Providers Guide: https://docs.vapi.ai/voices
- Transcriber Providers: https://docs.vapi.ai/transcriber

