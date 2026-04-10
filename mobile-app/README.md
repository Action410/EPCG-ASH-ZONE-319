# EPCG Mobile App - React Native

Cross-platform mobile app for EPCG Ashiaman Zone Children Ministry.

## Prerequisites

- Node.js (v14 or higher)
- React Native CLI
- Android Studio (for Android)
- Xcode (for iOS - Mac only)
- Firebase project

## Installation

### Step 1: Install React Native CLI
```bash
npm install -g react-native-cli
```

Or use Expo (simpler):
```bash
npm install -g expo-cli
```

### Step 2: Create New Project
```bash
npx react-native init EPCGApp
cd EPCGApp
```

Or with Expo:
```bash
npx create-expo-app EPCGApp
cd EPCGApp
```

### Step 3: Install Dependencies
```bash
# Firebase
npm install @react-native-firebase/app @react-native-firebase/auth @react-native-firebase/firestore

# Navigation
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs
npm install react-native-screens react-native-safe-area-context

# UI Components
npm install react-native-paper react-native-vector-icons

# Charts (for analytics)
npm install react-native-chart-kit

# Date picker
npm install @react-native-community/datetimepicker

# Async Storage
npm install @react-native-async-storage/async-storage
```

### Step 4: iOS Setup (Mac only)
```bash
cd ios && pod install && cd ..
```

### Step 5: Configure Firebase
1. Download `google-services.json` (Android) from Firebase Console
2. Place in `android/app/`
3. Download `GoogleService-Info.plist` (iOS) from Firebase Console
4. Place in `ios/YourProject/`

### Step 6: Run the App
```bash
# Android
npx react-native run-android

# iOS (Mac only)
npx react-native run-ios
```

## Project Structure

```
EPCGApp/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Button.js
│   │   ├── Input.js
│   │   ├── Card.js
│   │   └── StatCard.js
│   ├── screens/             # App screens
│   │   ├── LoginScreen.js
│   │   ├── AdminScreen.js
│   │   ├── TeacherScreen.js
│   │   └── ReportsScreen.js
│   ├── services/            # Firebase services
│   │   ├── firebase.js
│   │   ├── authService.js
│   │   └── firestoreService.js
│   ├── navigation/          # Navigation config
│   │   └── AppNavigator.js
│   ├── context/             # React Context
│   │   └── AuthContext.js
│   └── utils/               # Helper functions
│       ├── analytics.js
│       └── dateUtils.js
├── android/                 # Android specific
├── ios/                     # iOS specific
└── App.js                   # Entry point
```

## File Overview

### Core Files

**App.js** - Entry point, sets up navigation and auth context
**src/navigation/AppNavigator.js** - Defines all app routes based on user role
**src/context/AuthContext.js** - Global authentication state

### Screens

**LoginScreen.js** - Email/password login with role detection
**AdminScreen.js** - Dashboard, teacher management, reports
**TeacherScreen.js** - Attendance marking, daily stats
**ReportsScreen.js** - Analytics and insights (admin only)

### Services

**firebase.js** - Firebase initialization
**authService.js** - Login, logout, user management
**firestoreService.js** - Database operations

## Features

- **Authentication**: Email/password with role-based access
- **Real-time Sync**: Live attendance updates via Firestore
- **Offline Support**: Firestore offline persistence
- **Push Notifications**: Firebase Cloud Messaging (optional)
- **Analytics**: Attendance insights and trends
- **Responsive**: Works on all screen sizes

## Building for Production

### Android
```bash
cd android
./gradlew assembleRelease
```
APK location: `android/app/build/outputs/apk/release/`

### iOS
1. Open `ios/YourProject.xcworkspace` in Xcode
2. Select Product > Archive
3. Upload to App Store

## Customization

### Change App Name
Edit in:
- `android/app/src/main/res/values/strings.xml`
- `ios/YourProject/Info.plist`

### Change Icons
Replace in:
- `android/app/src/main/res/mipmap-*`
- `ios/YourProject/Images.xcassets/AppIcon.appiconset/`

Or use: `npx react-native set-icon`

## Troubleshooting

### Metro Bundler Issues
```bash
npx react-native start --reset-cache
```

### iOS Build Errors
```bash
cd ios && pod deintegrate && pod install
```

### Android Build Errors
```bash
cd android && ./gradlew clean
```

## License

For EPCG Ashiaman Zone Children Ministry use only.
