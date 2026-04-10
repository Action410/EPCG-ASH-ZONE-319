# EPCG Ministry Platform - Complete Setup Guide

## Production-Ready Church Management System

This guide covers the complete setup of your secure, scalable, and intelligent ministry platform.

---

## TABLE OF CONTENTS

1. [Quick Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Firebase Setup](#firebase-setup)
4. [Security Rules Deployment](#security-rules)
5. [Web App Deployment](#web-deployment)
6. [Custom Domain Setup](#custom-domain)
7. [Mobile App Setup](#mobile-app)
8. [First Admin Creation](#first-admin)
9. [AI Analytics Setup](#ai-analytics)
10. [Troubleshooting](#troubleshooting)

---

## QUICK OVERVIEW {#overview}

Your platform includes:

### Web Application
- **Public Site**: Landing page, learning resources, gallery, history
- **Admin Dashboard**: Teacher management, attendance reports, AI analytics
- **Teacher Portal**: Attendance marking with real-time sync
- **AI Analytics Dashboard**: Smart insights and predictive analytics

### Mobile Application (React Native)
- **Cross-platform**: iOS & Android
- **Same Backend**: Uses same Firebase project
- **Full Feature Parity**: All web features on mobile

### Security
- **Role-based Access**: Admin vs Teacher permissions
- **Firestore Security Rules**: Enforced at backend level
- **Authentication**: Firebase Auth with email/password

---

## PREREQUISITES {#prerequisites}

### Accounts Needed
1. **Google Account** - For Firebase
2. **Domain Name** (optional) - For custom domain (e.g., www.epcgashiaman.org)
3. **Apple Developer Account** (if deploying iOS app) - $99/year
4. **Google Play Developer Account** (if deploying Android) - $25 one-time

### Tools to Install
```bash
# Node.js (v14 or higher)
# Download from: https://nodejs.org

# Firebase CLI
npm install -g firebase-tools

# React Native CLI (for mobile)
npm install -g react-native-cli

# OR use Expo (easier)
npm install -g expo-cli
```

---

## FIREBASE SETUP {#firebase-setup}

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project"
3. Enter project name: `epcg-ashiaman-zone` (or your preferred name)
4. Enable Google Analytics (recommended)
5. Accept terms and create project

### Step 2: Enable Authentication

1. In Firebase Console, go to **Build > Authentication**
2. Click "Get Started"
3. Enable **Email/Password** provider
4. Save

### Step 3: Enable Firestore

1. Go to **Build > Firestore Database**
2. Click "Create Database"
3. Choose "Production mode" (we'll update rules)
4. Select location closest to your users:
   - Ghana/Europe: `eur3` (europe-west)
   - US: `us-central`
   - Other: Choose nearest region

### Step 4: Get Firebase Config

1. Go to **Project Settings** (gear icon)
2. Scroll to "Your apps" section
3. Click the web icon `</>`
4. Register app nickname: "EPCG Web"
5. **Copy the firebaseConfig object**

### Step 5: Update Configuration

Replace the config in these files:

**firebase.js** (Web):
```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

**mobile-app/src/services/firebase.js** (Mobile):
```javascript
const firebaseConfig = {
    // Same config as above
};
```

---

## SECURITY RULES DEPLOYMENT {#security-rules}

### Deploy Firestore Rules

**Option 1: Using Firebase CLI (Recommended)**

1. Copy `firestore.rules` to your project root
2. Update `firebase.json` to reference the rules file:
```json
{
  "firestore": {
    "rules": "firestore.rules"
  }
}
```

3. Deploy:
```bash
firebase deploy --only firestore:rules
```

**Option 2: Using Firebase Console**

1. Go to Firestore Database > Rules
2. Copy contents of `firestore.rules`
3. Paste into the rules editor
4. Click "Publish"

### Rules Overview

The security rules enforce:
- ✅ Only authenticated users can read/write
- ✅ Admins have full access
- ✅ Teachers can only access their own data
- ✅ Input validation (email format, date format)
- ✅ 24-hour edit window for teachers
- ✅ Role-based access control

---

## WEB APP DEPLOYMENT {#web-deployment}

### Option A: Firebase Hosting (Recommended)

1. **Initialize Hosting**:
```bash
cd landing-page
firebase init hosting
```
- Select your project
- Set public directory: `.` (current directory)
- Single-page app: Yes

2. **Deploy**:
```bash
firebase deploy --only hosting
```

3. **Your site is live at**:
`https://your-project-id.web.app`

### Option B: Vercel

1. **Install Vercel CLI**:
```bash
npm install -g vercel
```

2. **Deploy**:
```bash
cd landing-page
vercel --prod
```

### Option C: Netlify

1. Go to [Netlify](https://netlify.com)
2. Drag and drop your `landing-page` folder
3. Site is instantly live

---

## CUSTOM DOMAIN SETUP {#custom-domain}

### Step 1: Purchase Domain (if needed)

Recommended registrars:
- Namecheap (recommended)
- Google Domains
- GoDaddy

### Step 2: Add Domain to Firebase

1. In Firebase Console, go to **Hosting**
2. Click "Add custom domain"
3. Enter your domain: `www.epcgashiaman.org`
4. Click "Continue"

### Step 3: DNS Configuration

Firebase will provide DNS records. Add these to your domain registrar:

**For root domain (`epcgashiaman.org`)**:
```
Type: A
Name: @
Value: 199.36.158.100
```

**For www subdomain (`www.epcgashiaman.org`)**:
```
Type: CNAME
Name: www
Value: your-project-id.web.app
```

**Verification TXT Record**:
```
Type: TXT
Name: @
Value: (copy from Firebase console)
```

### Step 4: Wait for SSL

- DNS propagation: 1-48 hours
- SSL certificate: Auto-provisioned by Firebase
- HTTPS redirects: Automatic

### Step 5: Update Authorized Domains

1. Go to **Authentication > Settings**
2. Authorized domains
3. Add:
   - `www.epcgashiaman.org`
   - `epcgashiaman.org`
   - `localhost` (for development)

---

## MOBILE APP SETUP {#mobile-app}

### Prerequisites

```bash
# Install React Native dependencies
npm install -g react-native-cli

# For iOS (Mac only)
# Install Xcode from App Store

# For Android
# Install Android Studio
```

### Step 1: Create React Native Project

```bash
npx react-native init EPCGApp
cd EPCGApp
```

### Step 2: Install Dependencies

```bash
npm install @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context
npm install react-native-paper react-native-vector-icons
npm install react-native-chart-kit
npm install @react-native-async-storage/async-storage
```

### Step 3: Copy Source Files

Copy files from `mobile-app/` to your React Native project:
- `App.js` → `App.js`
- `src/` → `src/`

### Step 4: iOS Setup (Mac only)

```bash
cd ios
pod install
cd ..
```

### Step 5: Add Firebase Config Files

**Android**:
1. Download `google-services.json` from Firebase Console
2. Place in `android/app/`

**iOS**:
1. Download `GoogleService-Info.plist` from Firebase Console
2. Place in `ios/YourProject/`
3. Add to Xcode project

### Step 6: Run the App

```bash
# Android
npx react-native run-android

# iOS (Mac only)
npx react-native run-ios
```

### Building for Production

**Android APK**:
```bash
cd android
./gradlew assembleRelease
```
APK location: `android/app/build/outputs/apk/release/`

**iOS**:
1. Open `ios/YourProject.xcworkspace` in Xcode
2. Select Product > Archive
3. Upload to App Store

---

## FIRST ADMIN CREATION {#first-admin}

### Method 1: Using Firebase Console (Easiest)

1. Go to **Authentication > Users**
2. Click "Add User"
3. Enter email and password
4. Note the UID

5. Go to **Firestore Database**
6. Create collection: `users`
7. Create document with ID = UID from step 4
8. Add fields:
   ```json
   {
     "uid": "(the UID)",
     "email": "admin@yourdomain.com",
     "name": "Administrator",
     "role": "admin",
     "createdAt": (timestamp)
   }
   ```

### Method 2: Using Web Console (Quick)

1. Open your deployed web app
2. Open browser console (F12)
3. Run this code:
```javascript
import { createUser } from './auth-service.js';
await createUser('admin@yourdomain.com', 'AdminPass123!', 'Administrator', 'admin', {});
```

### Method 3: Temporary Registration Form

Create a one-time use registration page, then remove it after creating the admin.

---

## AI ANALYTICS SETUP {#ai-analytics}

The AI analytics system is automatically included. No additional setup needed.

### Features Available

1. **Growth Analysis**: Detects attendance increases/decreases
2. **Pattern Recognition**: Identifies consistent vs irregular patterns
3. **Day Analysis**: Finds best/worst performing days
4. **Class Performance**: Compares class attendance rates
5. **Predictive Analytics**: Predicts next session attendance
6. **Weekly Trends**: Week-over-week analysis

### Using AI Analytics

1. Log in as Admin
2. Navigate to "AI Analytics" page
3. Select date range
4. Click "Generate Insights"
5. View charts and AI-generated insights

---

## TROUBLESHOOTING {#troubleshooting}

### "Permission Denied" Errors

**Cause**: Firestore rules not deployed or user role not set

**Solution**:
```bash
firebase deploy --only firestore:rules
```

Check user has role field in Firestore:
- Collection: `users`
- Document ID: user's UID
- Field: `role` = "admin" or "teacher"

### Login Not Working

**Cause**: Firebase config incorrect or auth not enabled

**Solution**:
1. Check `firebase.js` has correct API keys
2. Verify Email/Password provider enabled in Firebase Console
3. Check authorized domains include your domain

### Custom Domain Not Working

**Cause**: DNS not propagated or SSL not provisioned

**Solution**:
1. Check DNS records with: `dig www.yourdomain.org`
2. Wait 24-48 hours for SSL provisioning
3. Clear browser cache and DNS cache

### Mobile App Build Fails

**Cause**: Missing dependencies or incorrect config

**Solution**:
```bash
# Clean and reinstall
cd android && ./gradlew clean && cd ..
npm install
cd ios && pod install && cd ..
```

### Charts Not Displaying

**Cause**: Chart.js not loading or no data

**Solution**:
- Check Chart.js CDN link in analytics.html
- Verify date range has attendance records
- Check browser console for errors

### CORS Errors

**Cause**: Domain not authorized

**Solution**:
1. Firebase Console > Authentication > Settings
2. Add your domain to "Authorized domains"

---

## MAINTENANCE

### Regular Tasks

**Weekly**:
- Review attendance reports
- Check AI insights for trends
- Backup Firestore data (automated)

**Monthly**:
- Export attendance data
- Review and clean old data if needed
- Update app if needed

**As Needed**:
- Add new teachers
- Update Firebase security rules
- Scale Firebase plan if needed

### Backup Firestore Data

```bash
# Using Firebase CLI
firebase firestore:export ./backups/backup-$(date +%Y%m%d)
```

Or use Firebase Console > Firestore > Export

---

## SECURITY CHECKLIST

Before going live:

- [x] Firestore security rules deployed
- [x] Firebase Auth enabled
- [x] User roles configured
- [x] Custom domain with HTTPS
- [x] Authorized domains updated
- [x] Admin user created
- [x] Test teacher account created
- [x] Test attendance marking works
- [x] AI analytics generates insights
- [x] Mobile app connects to backend
- [x] Backup strategy in place

---

## SUPPORT & RESOURCES

### Documentation
- Firebase: https://firebase.google.com/docs
- React Native: https://reactnative.dev/docs
- Chart.js: https://www.chartjs.org/docs

### Support Channels
- Firebase Support: https://firebase.google.com/support
- React Native: https://github.com/facebook/react-native/issues

### Emergency Contacts
- Keep Firebase project ID and support PIN handy
- Document admin credentials securely

---

## NEXT STEPS

1. ✅ Complete Firebase setup
2. ✅ Deploy security rules
3. ✅ Deploy web app
4. ✅ Create first admin
5. ✅ Set up custom domain
6. ✅ Build mobile app
7. ✅ Train staff on usage
8. ✅ Go live!

---

**Your ministry platform is now production-ready!**

Built with ❤️ for EPCG Ashiaman Zone Children Ministry
