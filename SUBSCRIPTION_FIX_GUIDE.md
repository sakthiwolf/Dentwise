# 🎯 Subscription Status - Troubleshooting Guide

## Problem: "Upgrade Required" Appears Even After Payment

If you've already upgraded but still see "Upgrade Required", follow these steps.

---

## 🔍 Step 1: Check Your Plan Status

### Option A: Check via API (For Developers)

```bash
# In browser console or via curl
fetch('/api/verify-plan').then(r => r.json()).then(console.log)
```

This will show:

- ✅ Database plan status
- ✅ Clerk metadata status
- ✅ Whether you need to upgrade

### Option B: Check Manually

1. Go to: http://localhost:3000/voice
2. Open browser DevTools (F12)
3. Go to **Console** tab
4. Look for log messages showing:
   - "Clerk permission check result:"
   - "User plan in database:"
   - "Final plan status:"

---

## 🔧 Step 2: Sync Your Plan

If the API shows your plan in the database but Clerk metadata is missing:

### Method 1: Auto-Sync (For Developers)

```bash
# In browser console
fetch('/api/verify-plan', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ action: 'sync' })
}).then(r => r.json()).then(console.log)
```

### Method 2: Manual Refresh

1. **Hard refresh the page**: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
2. **Log out**: Click your profile → Sign out
3. **Log back in**: Sign in again
4. Go to http://localhost:3000/voice

---

## ✅ What Should Happen

After these steps, you should see:

1. **Database Check** shows your plan (e.g., `AI_BASIC` or `AI_PRO`)
2. **Clerk Metadata** shows your plan (e.g., `ai_basic` or `ai_pro`)
3. **Status** shows `ACTIVE` instead of `UPGRADE_NEEDED`
4. **Voice page** is now accessible

---

## 🚨 If Still Not Working

### Issue 1: Database Shows FREE But You Paid

- Payment may not have been processed
- Check Razorpay payment status: https://dashboard.razorpay.com
- If paid: **Contact support** to manually update your plan

### Issue 2: Database is Correct But Page Still Says Upgrade

- Click the sync button in browser console (see Step 2)
- Hard refresh (Ctrl+Shift+R)
- Log out and log back in

### Issue 3: Can't See Plan Anywhere

- Check if user account exists in database
- **Contact support** with your email

---

## 🛠️ Debugging Commands

### Check Everything at Once

```javascript
// Copy and paste in browser console
fetch("/api/verify-plan")
  .then((r) => r.json())
  .then((data) => {
    console.log("=== FULL STATUS ===");
    console.log("Database Plan:", data.database.plan);
    console.log("Clerk Metadata:", data.clerk.metadata_plan);
    console.log("Has Pro Plan:", data.summary.hasProPlan);
    console.log("Status:", data.summary.status);
    console.log("Message:", data.debug.message);
  });
```

### Force Sync

```javascript
// Copy and paste in browser console
fetch("/api/verify-plan", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ action: "sync" }),
})
  .then((r) => r.json())
  .then((data) => {
    console.log("Sync result:", data);
    if (data.success) {
      console.log("✅ Plan synced! Refreshing page...");
      setTimeout(() => window.location.reload(), 1000);
    }
  });
```

---

## 📋 Quick Checklist

- [ ] Verified payment was successful in Razorpay
- [ ] Checked `/api/verify-plan` - shows correct plan in database
- [ ] Synced Clerk metadata
- [ ] Hard refreshed the page
- [ ] Logged out and logged back in
- [ ] Tried accessing voice page again

---

## 💬 Need Help?

If none of these steps work:

1. **Save this diagnostic info**:

   ```javascript
   const info = await fetch("/api/verify-plan").then((r) => r.json());
   copy(JSON.stringify(info, null, 2));
   ```

2. **Contact support** with:
   - Your email
   - The diagnostic info above
   - Screenshot of the "Upgrade Required" message
