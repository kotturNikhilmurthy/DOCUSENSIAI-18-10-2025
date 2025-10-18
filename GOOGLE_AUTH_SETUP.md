# 🔐 Google Authentication Setup Guide

## ✅ **What's Been Implemented:**

I've successfully integrated **Google OAuth 2.0** into your DocuSenseAI project!

### **Features Added:**
- ✅ **Login with Google** button on login page
- ✅ **Email/Password OR Google** - Users can use either method
- ✅ **Profile Picture** - Shows Google avatar in navbar
- ✅ **User Info** - Displays name and email in dropdown
- ✅ **Account Linking** - Links Google to existing email accounts
- ✅ **Secure JWT** - Same token system for both auth methods

---

## 📋 **Step 1: Install Dependencies**

### **Backend:**
```bash
cd Backend
npm install passport passport-google-oauth20
```

This installs:
- `passport` - Authentication middleware
- `passport-google-oauth20` - Google OAuth 2.0 strategy

---

## 🔑 **Step 2: Get Google OAuth Credentials**

### **A. Create Google Cloud Project:**

1. **Go to:** https://console.cloud.google.com/
2. **Click:** "Select a project" → "New Project"
3. **Name:** "DocuSenseAI" or any name
4. **Click:** "Create"

### **B. Enable Google+ API:**

1. **Go to:** https://console.cloud.google.com/apis/library
2. **Search:** "Google+ API"
3. **Click:** "Enable"

### **C. Create OAuth Credentials:**

1. **Go to:** https://console.cloud.google.com/apis/credentials
2. **Click:** "Create Credentials" → "OAuth client ID"
3. **Configure Consent Screen (if prompted):**
   - User Type: **External**
   - App name: **DocuSenseAI**
   - User support email: Your email
   - Developer contact: Your email
   - **Save and Continue** through all steps

4. **Create OAuth Client ID:**
   - Application type: **Web application**
   - Name: **DocuSenseAI Web Client**
   
5. **Authorized JavaScript origins:**
   ```
   http://localhost:5173
   http://localhost:5000
   ```

6. **Authorized redirect URIs:**
   ```
   http://localhost:5000/api/auth/google/callback
   ```

7. **Click:** "Create"

8. **Copy** `Client ID` and `Client secret` - You'll need these!

---

## 🛠️ **Step 3: Configure Environment Variables**

### **Backend `.env` file:**

Open `Backend/.env` and add these lines:

```env
# Google OAuth Configuration
GOOGLE_CLIENT_ID=your_actual_client_id_here
GOOGLE_CLIENT_SECRET=your_actual_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
```

**Replace:**
- `your_actual_client_id_here` → Your actual Google Client ID
- `your_actual_client_secret_here` → Your actual Google Client Secret

### **Example:**
```env
GOOGLE_CLIENT_ID=123456789-abcdefghijklmnop.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-abc123def456ghi789
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
FRONTEND_URL=http://localhost:5173
```

---

## 🚀 **Step 4: Start the Application**

### **Terminal 1 - Backend:**
```bash
cd Backend
npm run dev
```

**Should see:**
```
✅ MongoDB Connected
🚀 DocuSenseAI Backend Server
   Port: 5000
   API: http://localhost:5000/api
```

### **Terminal 2 - Frontend:**
```bash
cd docu-sense-aura-main
npm run dev
```

**Should see:**
```
  ➜  Local:   http://localhost:5173/
```

---

## 🧪 **Step 5: Test Google Login**

### **A. Regular Email/Password Login (Still Works!):**

1. Go to http://localhost:5173/login
2. Enter email and password
3. Click "Sign In"
4. ✅ Should work as before

### **B. Google Login (NEW!):**

1. Go to http://localhost:5173/login
2. **Click** "Sign in with Google" button
3. **Select** your Google account
4. **Allow** permissions
5. **Redirected** to dashboard
6. **Check navbar** → Should show your Google profile picture!

### **C. Verify in Navbar:**

After Google login, navbar should display:
- ✅ Your Google profile picture (if available)
- ✅ Your name when you click the avatar
- ✅ Your email below your name

---

## 📊 **How It Works:**

### **Flow Diagram:**

```
User clicks "Sign in with Google"
    ↓
Frontend redirects to: http://localhost:5000/api/auth/google
    ↓
Backend redirects to: Google OAuth consent screen
    ↓
User allows permissions
    ↓
Google redirects to: http://localhost:5000/api/auth/google/callback
    ↓
Backend receives user data from Google
    ↓
Backend checks if user exists:
    ├─ Yes → Login user
    └─ No  → Create new user
    ↓
Backend generates JWT token
    ↓
Backend redirects to: http://localhost:5173/auth/callback?token=...&name=...
    ↓
Frontend stores token and user info
    ↓
Frontend redirects to: /dashboard
    ↓
✅ User is logged in!
```

---

## 🗂️ **Files Modified/Created:**

### **Backend:**

1. ✅ **`models/User.js`** - Added Google OAuth fields
   - `googleId` - Google user ID
   - `authProvider` - 'local' or 'google'
   - `picture` - Google profile picture URL
   
2. ✅ **`config/passport.js`** - NEW FILE
   - Google OAuth strategy
   - User serialization
   
3. ✅ **`controllers/googleAuthController.js`** - NEW FILE
   - Handles Google OAuth flow
   - Generates JWT tokens
   
4. ✅ **`routes/authRoutes.js`** - Updated
   - Added `/google` route
   - Added `/google/callback` route
   
5. ✅ **`server.js`** - Updated
   - Initialize Passport
   - Configure middleware
   
6. ✅ **`package.json`** - Updated
   - Added passport dependencies
   
7. ✅ **`.env.example`** - Updated
   - Added Google OAuth variables

### **Frontend:**

1. ✅ **`pages/Login.tsx`** - Updated
   - Added "Sign in with Google" button
   - Added divider
   - Added Google icon
   
2. ✅ **`pages/AuthCallback.tsx`** - NEW FILE
   - Handles OAuth redirect
   - Stores token and user info
   
3. ✅ **`components/Navbar.tsx`** - Updated
   - Shows Google profile picture
   - Shows user name and email
   - Clears Google data on logout
   
4. ✅ **`App.tsx`** - Updated
   - Added `/auth/callback` route

---

## 🎨 **User Experience:**

### **Login Page:**
```
┌─────────────────────────────────────┐
│  Email: [________________]          │
│  Password: [____________]           │
│  [✓] Remember me   Forgot password? │
│                                     │
│  [ Sign In → ]                      │
│                                     │
│  ────── Or continue with ──────     │
│                                     │
│  [ 🔵 Sign in with Google ]         │
│                                     │
│  Don't have an account? Register    │
└─────────────────────────────────────┘
```

### **After Google Login - Navbar:**
```
┌─────────────────────────────────────┐
│  [Search...]        🔔  [👤 Photo]  │
│                          ↓          │
│                     ┌──────────────┐│
│                     │ John Doe     ││
│                     │ john@gmail   ││
│                     ├──────────────┤│
│                     │ Settings     ││
│                     │ Logout       ││
│                     └──────────────┘│
└─────────────────────────────────────┘
```

---

## 🔒 **Security Features:**

### **1. JWT Token Authentication:**
- Same secure JWT tokens for both auth methods
- 30-day expiration
- Stored in localStorage

### **2. Account Linking:**
- If email exists, links Google to existing account
- User can login with either method
- Single user profile

### **3. Protected Routes:**
- All API routes still use JWT validation
- No changes to existing security

### **4. User Data:**
- Name, email, picture stored in MongoDB
- Google ID for unique identification
- Password not required for Google users

---

## 🧪 **Testing Scenarios:**

### **Test 1: New User via Google**
1. Use Google account that's NOT registered
2. Click "Sign in with Google"
3. ✅ New user created
4. ✅ Redirected to dashboard
5. ✅ Profile picture shows in navbar

### **Test 2: Existing User via Google**
1. Register with email: `test@gmail.com`
2. Logout
3. Sign in with Google using same email
4. ✅ Account linked
5. ✅ Can now use either method

### **Test 3: Mix Login Methods**
1. Login with Google
2. Logout
3. Login with email/password
4. ✅ Both work for same account

---

## ⚠️ **Troubleshooting:**

### **Issue 1: "redirect_uri_mismatch"**

**Error:** Google shows redirect URI error

**Solution:**
1. Go to Google Cloud Console
2. OAuth 2.0 Client IDs
3. Edit your client
4. Add EXACT URL: `http://localhost:5000/api/auth/google/callback`
5. Save

### **Issue 2: "Missing Google Client ID"**

**Error:** Backend shows error about missing credentials

**Solution:**
1. Check `Backend/.env` file
2. Ensure `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set
3. No quotes needed
4. No spaces
5. Restart backend server

### **Issue 3: Profile Picture Not Showing**

**Solution:**
1. Check browser console for errors
2. Verify `user_picture` in localStorage
3. Hard refresh: Ctrl+Shift+R
4. Clear localStorage and login again

### **Issue 4: "Cannot GET /api/auth/google"**

**Solution:**
1. Backend not running - start it: `npm run dev`
2. Check port 5000 is not blocked
3. Verify passport is initialized in `server.js`

---

## 📦 **Database Changes:**

Your MongoDB `users` collection now includes:

```javascript
{
  _id: ObjectId("..."),
  name: "John Doe",
  email: "john@gmail.com",
  password: null,  // null for Google users
  googleId: "1234567890",  // NEW
  authProvider: "google",  // NEW: 'local' or 'google'
  picture: "https://lh3.googleusercontent.com/...",  // NEW
  role: "user",
  createdAt: ISODate("..."),
  updatedAt: ISODate("...")
}
```

---

## 🎯 **Summary:**

✅ **Backend:** Fully configured with Passport.js + Google OAuth
✅ **Frontend:** Beautiful Google Sign-In button
✅ **User Experience:** Seamless login with profile picture
✅ **Security:** JWT tokens + account linking
✅ **Compatibility:** Works alongside email/password login

---

## 🚀 **Quick Start Checklist:**

- [ ] Install dependencies: `npm install passport passport-google-oauth20`
- [ ] Create Google Cloud project
- [ ] Get Client ID and Client Secret
- [ ] Add to `Backend/.env`
- [ ] Start backend: `npm run dev`
- [ ] Start frontend: `npm run dev`
- [ ] Test Google login
- [ ] Verify profile picture in navbar
- [ ] Test logout and re-login

---

## 💡 **Production Deployment:**

When deploying to production:

### **1. Update Google OAuth URLs:**
```
Authorized JavaScript origins:
- https://yourdomain.com

Authorized redirect URIs:
- https://yourdomain.com/api/auth/google/callback
```

### **2. Update Environment Variables:**
```env
GOOGLE_CALLBACK_URL=https://yourdomain.com/api/auth/google/callback
FRONTEND_URL=https://yourdomain.com
CORS_ORIGIN=https://yourdomain.com
```

### **3. Use Environment Secrets:**
- Don't commit `.env` to Git
- Use platform secrets (Heroku, Vercel, etc.)
- Keep credentials secure

---

**Google Authentication is now fully integrated!** 🎉

Users can login with either:
- ✅ Email & Password (existing method)
- ✅ Google Account (new method)

**Start the servers and test it now!** 🚀
