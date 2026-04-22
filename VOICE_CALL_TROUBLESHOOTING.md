# 🎤 Voice Call Troubleshooting Guide

## Error: "Voice Call Failed"

This guide will help you fix voice call failures.

---

## 🔍 Step 1: Get Detailed Error Information

### Open Browser Console

1. Press **F12** to open DevTools
2. Go to **Console** tab
3. Click **"Start Call"** button
4. **Look for RED error messages** in the console
5. **Take note of the exact error message**

### Common Error Patterns

| Error                                    | What It Means           | Fix                              |
| ---------------------------------------- | ----------------------- | -------------------------------- |
| "voice", "speech", "audio"               | Voice not configured    | See: Voice Configuration Missing |
| "401", "Unauthorized", "API Key"         | Bad API key             | See: API Key Problem             |
| "404", "Not Found", "Assistant"          | Assistant doesn't exist | See: Assistant Not Found         |
| "Network", "Failed to fetch"             | Internet issue          | See: Network Error               |
| "permission", "microphone", "NotAllowed" | Mic permission denied   | See: Microphone Permission       |

---

## ✅ Quick Diagnostics

### Method 1: Use Test VAPI Button

1. Go to voice page
2. Click **"Test VAPI"** button
3. Read the diagnostic report
4. Look for any ❌ marks
5. Follow the suggested fixes

### Method 2: Browser Console Commands

```javascript
// Check everything
fetch("/api/verify-plan")
  .then((r) => r.json())
  .then(console.log);
fetch("/api/vapi-debug")
  .then((r) => r.json())
  .then(console.log);
```

---

## 🔧 Common Fixes

### 1. 🔊 Voice Configuration Missing

**Error Message**: Contains "voice", "speech", "audio", or "Voice/Audio configuration"

**This is the #1 cause of failures!**

**Fix:**

1. Go to: https://dashboard.vapi.ai
2. Find your assistant
3. Click **Edit**
4. Go to **Voice** section
5. **IMPORTANT**: You must see a voice provider selected:
   ```
   Provider: OpenAI TTS (or Google, ElevenLabs, etc)
   Voice: (should show a voice name)
   ```
6. If missing:
   - Click on Provider dropdown
   - Select one: OpenAI TTS, Google Cloud TTS, ElevenLabs, AWS Polly, Azure TTS
   - Select a voice model
   - **Click SAVE**
7. Also check **Transcriber** section - must have a provider selected
8. **Refresh the page**: Ctrl+Shift+R
9. **Try the call again**

---

### 2. 🎤 Microphone Permission Denied

**Error Message**: Contains "microphone", "permission", or "NotAllowed"

**Fix:**

1. Look at your **browser address bar** (where the URL is)
2. Click the **lock icon** or **settings icon** on the right
3. Find **"Microphone"** setting
4. Change it to **"Allow"**
5. If you see "Clear" or "Reset", click that to clear the block
6. **Refresh the page**
7. Try the call again - you should see a permission popup
8. Click **"Allow"** when asked

**For different browsers:**

**Chrome/Edge:**

- Address bar → Shield/Lock icon → "Site settings" → "Microphone" → Allow

**Firefox:**

- Address bar → Shield icon → "Permissions" → Microphone → Allow

**Safari:**

- Preferences → Websites → Microphone → (find localhost) → Allow

---

### 3. 🔐 API Key Problem

**Error Message**: Contains "401", "Unauthorized", or "API Key"

**Fix:**

1. Go to: https://dashboard.vapi.ai/account/billing
2. Look for **"API Key"** section
3. **Copy your API key**
4. In your project, find the **.env** file (root directory)
5. Update this line:
   ```
   NEXT_PUBLIC_VAPI_API_KEY=<paste-your-api-key-here>
   ```
6. **Restart the application**: Stop and run `npm run dev` again
7. **Refresh the browser page**
8. Try the call again

---

### 4. ❓ Assistant Not Found

**Error Message**: Contains "404", "Not Found", or "Assistant"

**Fix:**

1. Go to: https://dashboard.vapi.ai
2. Check if your assistant exists in the list
3. If it shows:
   - **Yes** - Copy the Assistant ID
   - **No** - Create a new assistant first
4. Update **.env** file:
   ```
   NEXT_PUBLIC_VAPI_ASSISTANT_ID=<paste-the-id-here>
   ```
5. **Restart the application**
6. **Refresh the page**
7. Try the call again

---

### 5. 🌐 Network Error

**Error Message**: Contains "network", "failed to fetch", or "NetworkError"

**Fix:**

1. Check your **internet connection** - try opening google.com
2. If using **VPN**, try **disabling it** temporarily
3. **Clear browser cache**: Ctrl+Shift+Delete
4. Close all browser tabs with this site
5. **Refresh the page**: Ctrl+Shift+R
6. Try the call again
7. If still failing, try a **different browser**

---

### 6. 🔒 Security/HTTPS Error

**Error Message**: Contains "secure context" or "HTTPS"

**Fix:**

- Make sure you're accessing the site at: **http://localhost:3000** (not an IP address)
- If online, use **https://** URLs (not http://)

---

## 📋 Complete Checklist

Before trying a voice call, verify:

- [ ] **Voice Configuration**
  - Go to VAPI Dashboard → Edit Assistant
  - Voice section has a provider selected ✓
  - Transcriber section has a provider selected ✓
- [ ] **Credentials**
  - .env has NEXT_PUBLIC_VAPI_API_KEY ✓
  - .env has NEXT_PUBLIC_VAPI_ASSISTANT_ID ✓
  - Both are correct (no typos or extra spaces) ✓

- [ ] **Microphone**
  - Browser has microphone permission ✓
  - Microphone is working (test at: https://www.webrtc-experiment.com/RecordRTC/) ✓

- [ ] **Network**
  - Internet is working ✓
  - No VPN blocking the connection ✓
  - Using http://localhost:3000 (or https:// if online) ✓

---

## 🆘 If Nothing Works

### Gather Information

1. Open console (F12)
2. Try calling and look for **red error messages**
3. Note the **exact error message**
4. Run these commands in console:

   ```javascript
   // Check plan
   fetch("/api/verify-plan")
     .then((r) => r.json())
     .then(console.log);

   // Check VAPI config
   fetch("/api/vapi-debug")
     .then((r) => r.json())
     .then(console.log);
   ```

### Contact Support

Provide:

- Your email
- Exact error message from console
- Output from the debug commands above
- Screenshot of the error
- What you've already tried

---

## 🧪 Manual Test

### Test VAPI Connection Without Voice

```javascript
// In browser console
const vapi = new window.Vapi("<your-api-key>");
console.log("VAPI instance:", vapi);
console.log("Has start method:", typeof vapi.start);
```

### Test Microphone

1. Go to: https://www.webrtc-experiment.com/RecordRTC/
2. Try recording audio
3. If it works, microphone is fine
4. If it fails, check browser permissions

---

## 🎯 Most Common Solution

**95% of voice call failures are caused by:**

```
MISSING VOICE CONFIGURATION IN VAPI DASHBOARD

Solution:
1. Go to https://dashboard.vapi.ai
2. Edit your assistant
3. Add Voice provider (OpenAI TTS recommended)
4. Add Transcriber provider (Deepgram recommended)
5. Save
6. Refresh page
7. Try call again
```

Try this first!
