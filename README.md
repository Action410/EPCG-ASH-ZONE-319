# EPCG Ashiaman Zone Children Ministry - Firebase Platform

A production-ready church ministry management platform built with Firebase, featuring real-time authentication, attendance tracking, teacher management, and reporting.

## Features

### Authentication System
- **Email & Password Authentication** via Firebase Auth
- **Role-Based Access Control** (Admin & Teacher roles)
- **Secure Route Protection** - Unauthorized users redirected to login
- **Persistent Sessions** with localStorage

### Admin Dashboard
- **Real-time Teacher Management** - Add, view, delete teachers
- **Attendance Monitoring** - View today's attendance records
- **Report Generation** - Date range-based attendance reports
- **Export Functionality** - Download reports as PDF or Excel
- **Statistics Overview** - Total teachers, attendance rate, children registered

### Teacher Portal
- **Mark Attendance** - Add children to attendance list
- **Real-time Updates** - Live sync with Firestore database
- **Quick Stats** - Present, absent, and total counts
- **Date Selection** - Mark attendance for any date

### Gallery (localStorage-based)
- **Image Upload** - Upload and preview images
- **localStorage Persistence** - Images saved locally
- **Fullscreen Modal** - View images in detail

## Project Structure

```
landing-page/
├── index.html              # Public homepage
├── login.html              # Firebase authentication login
├── admin.html              # Admin dashboard (protected)
├── teachers.html           # Teacher portal (protected)
├── gallery.html            # Image gallery with upload
├── learning.html           # Learning resources
├── history.html            # Ministry history
├── firebase.js             # Firebase configuration
├── auth-service.js         # Authentication service module
├── firestore-service.js    # Firestore database service
├── script.js               # Main application scripts
├── styles.css              # Global styles
├── assets/                 # Images and logos
└── FIREBASE_SETUP.md       # Detailed setup instructions
```

## Quick Start

### 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add Project" and follow the setup wizard
3. Enable **Google Analytics** (optional but recommended)

### 2. Enable Firebase Services

In your Firebase project, enable these services:

**Authentication:**
- Go to Build > Authentication
- Click "Get Started"
- Enable **Email/Password** sign-in method

**Firestore Database:**
- Go to Build > Firestore Database
- Click "Create Database"
- Start in **production mode** (you'll update rules later)
- Choose a location close to your users (e.g., `eur3` for Europe, `us-central` for US)

**Firebase Storage** (optional for gallery):
- Go to Build > Storage
- Click "Get Started"
- Start in production mode

### 3. Get Firebase Config

1. Go to Project Settings (gear icon)
2. Scroll to "Your apps" section
3. Click the web icon (`</>`) to add a web app
4. Register the app with a nickname (e.g., "EPCG Website")
5. **Copy the firebaseConfig object**

### 4. Configure the Project

Open `firebase.js` and replace the placeholder config:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 5. Deploy Firestore Security Rules

Go to Firestore Database > Rules and paste these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow read/write for authenticated users
    match /users/{userId} {
      allow read, write: if request.auth != null;
    }
    
    match /teachers/{teacherId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /attendance/{recordId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null;
    }
  }
}
```

Click **Publish**.

### 6. Create First Admin User

You need to create the first admin manually:

**Option A: Using Firebase Console**
1. Go to Authentication > Users
2. Click "Add User"
3. Enter email and password
4. Then add a document to Firestore:
   - Collection: `users`
   - Document ID: (UID from the user you just created)
   - Fields:
     - `uid`: (same UID)
     - `email`: "admin@yourdomain.com"
     - `name`: "Admin Name"
     - `role`: "admin"

**Option B: Direct in Firestore (recommended)**
1. Create a temporary registration form or use this code snippet in browser console:

```javascript
// Run this in the login page console after setting up firebase.js
import { createUser } from './auth-service.js';
await createUser('admin@yourdomain.com', 'Admin123!', 'Administrator', 'admin', {});
```

### 7. Run the Project

Since this is a client-side Firebase project, you can run it with any static server:

**Option 1: Python (if installed)**
```bash
cd landing-page
python -m http.server 8000
```

**Option 2: Node.js (http-server)**
```bash
npm install -g http-server
cd landing-page
http-server -p 8000
```

**Option 3: VS Code Live Server**
Install the "Live Server" extension and right-click on `index.html` → "Open with Live Server"

**Option 4: Direct file open (limited)**
You can open `index.html` directly in browser, but some Firebase features may have CORS issues.

### 8. Access the Application

- **Public Site**: http://localhost:8000/index.html
- **Login**: http://localhost:8000/login.html
- **Admin Dashboard**: http://localhost:8000/admin.html (requires admin login)
- **Teacher Portal**: http://localhost:8000/teachers.html (requires teacher login)

## User Roles

### Admin
- Access: `admin.html`
- Can: Add/delete teachers, view all attendance, generate reports, export data
- Cannot: Mark attendance (future feature)

### Teacher
- Access: `teachers.html`
- Can: Mark attendance for children, view their own records
- Cannot: Access admin dashboard or manage other teachers

## Adding Teachers

1. Log in as Admin
2. Go to "Teacher Management" section
3. Click "Add Teacher"
4. Fill in the form:
   - Full Name
   - Email (will be their login)
   - Subject/Class (Beginners, Primary, Juniors, Teens)
   - Phone (optional)
5. Default password is `Teacher123!` (they should change this later)

## Attendance Workflow

1. **Teachers** log in and navigate to Teacher Portal
2. Select date (defaults to today)
3. Enter child's name, select class, and status
4. Click "Add" to add to the queue
5. Review the list (can remove items if needed)
6. Click "Save All Attendance" to commit to database
7. Data appears in real-time on Admin dashboard

## Generating Reports

1. Log in as Admin
2. Go to "Attendance Reports" section
3. Select date range (Start Date to End Date)
4. Click "Generate"
5. View the table of all attendance records
6. Click "Export PDF" or "Export Excel" to download

## Mobile App Preparation

The codebase is structured for easy migration to mobile frameworks:

### Modular JavaScript
- `auth-service.js` - All authentication logic isolated
- `firestore-service.js` - All database operations isolated
- Easy to wrap in React Native or Flutter

### Clean Separation
- UI logic separate from business logic
- Service modules export clean functions
- No hardcoded values in HTML/JS

### Future Migration Path
**React/React Native:**
- Import service functions directly
- Replace DOM manipulation with React state
- Use React Router for navigation

**Flutter:**
- Use `firebase_auth` and `cloud_firestore` packages
- Port service functions to Dart
- Keep same business logic

## Security Considerations

1. **Firestore Rules**: Only authenticated users can access data
2. **Role-based access**: Admin-only operations protected
3. **Client-side validation**: Always validate inputs before sending to Firebase
4. **HTTPS**: Deploy to HTTPS-enabled hosting (required for Firebase Auth)

## Deployment

### Firebase Hosting (Recommended)

1. Install Firebase CLI:
```bash
npm install -g firebase-tools
```

2. Login and initialize:
```bash
firebase login
firebase init hosting
```

3. Select your project, set public directory to `.`

4. Deploy:
```bash
firebase deploy
```

### Alternative Hosting

Any static hosting works (Netlify, Vercel, GitHub Pages, etc.):
1. Upload all files
2. Ensure CORS is configured for Firebase
3. Update Firebase authorized domains in Console > Authentication > Settings

## Troubleshooting

### "Permission Denied" Errors
- Check Firestore rules are published
- Ensure user is authenticated
- Verify user document exists in Firestore with correct `role` field

### Login Not Working
- Check `firebase.js` has correct config
- Ensure Email/Password provider is enabled in Firebase Console
- Check browser console for detailed error messages

### Page Redirects to Login Unexpectedly
- Check `localStorage` has `user` item
- Verify `protectRoute()` is called correctly
- Ensure user role matches page requirement

### Images Not Uploading (Gallery)
- localStorage has 5-10MB limit
- For production, implement Firebase Storage
- Check browser console for quota exceeded errors

## Support

For technical support:
- Firebase Documentation: https://firebase.google.com/docs
- Firebase Support: https://firebase.google.com/support

For ministry-specific questions, contact your administrator.

## License

This project is for EPCG Ashiaman Zone Children Ministry use.

---

**Built with Firebase** - A production-ready platform for ministry management.
