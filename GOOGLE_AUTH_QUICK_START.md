# 🚀 Google Auth - Quick Start

## 📦 **1. Install (30 seconds)**

```bash
cd Backend
npm install passport passport-google-oauth20
```

---

## 🔑 **2. Get Google Credentials (5 minutes)**

1. **Go to:** https://console.cloud.google.com/apis/credentials
2. **Create OAuth Client ID** (Web application)
3. **Add redirect URI:** `http://localhost:5000/api/auth/google/callback`
4. **Copy:** Client ID and Client Secret

---

## ⚙️ **3. Configure (1 minute)**

Add to `Backend/.env`:

```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
```

---

## ▶️ **4. Start & Test (1 minute)**

### **Terminal 1:**
```bash
cd Backend
npm run dev
```

### **Terminal 2:**
```bash
cd docu-sense-aura-main
npm run dev
```

### **Browser:**
1. Go to: http://localhost:5173/login
2. Click "Sign in with Google"
3. ✅ Done!

---

## ✅ **What You Get:**

- 🔵 **Google Sign-In button** on login page
- 👤 **Profile picture** in navbar
- 📧 **Name & email** in dropdown
- 🔗 **Account linking** (Google + email/password)
- 🔒 **Secure JWT** authentication

---

## 🎯 **Expected Result:**

**Login Page:**
```
[ Email & Password fields ]
[ Sign In button ]

────── Or continue with ──────

[ 🔵 Sign in with Google ]
```

**After Login - Navbar:**
```
[Search]  🔔  [👤 Your Photo]
              ↓
         ┌─────────────┐
         │ Your Name   │
         │ your@email  │
         ├─────────────┤
         │ Settings    │
         │ Logout      │
         └─────────────┘
```

---

## 🐛 **Common Issues:**

### **"redirect_uri_mismatch"**
➡️ Add exact URL in Google Console: `http://localhost:5000/api/auth/google/callback`

### **"Missing Google Client ID"**
➡️ Check `.env` file, restart backend

### **Picture not showing**
➡️ Hard refresh browser (Ctrl+Shift+R)

---

**Total Setup Time: ~7 minutes** ⏱️

**See full guide:** `GOOGLE_AUTH_SETUP.md`
