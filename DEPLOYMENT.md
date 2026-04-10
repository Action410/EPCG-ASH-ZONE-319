# DEPLOYMENT GUIDE
## EPCG Ashiaman Zone Children Ministry Platform

### TABLE OF CONTENTS
1. [Firebase Hosting Deployment](#firebase-hosting)
2. [Custom Domain Setup](#custom-domain)
3. [Vercel Alternative](#vercel-alternative)
4. [HTTPS & SSL](#https-ssl)
5. [Post-Deployment Checklist](#post-deployment)

---

## FIREBASE HOSTING DEPLOYMENT {#firebase-hosting}

### Prerequisites
- Node.js installed (v14 or higher)
- Firebase project created
- Firebase CLI installed

### Step 1: Install Firebase CLI
```bash
npm install -g firebase-tools
```

### Step 2: Login to Firebase
```bash
firebase login
```
This will open a browser window to authenticate.

### Step 3: Initialize Firebase Hosting
```bash
cd landing-page
firebase init hosting
```

When prompted:
- Select your Firebase project
- Set public directory: `.` (current directory)
- Configure as single-page app: `Yes`
- Set up automatic builds: `No` (manual deployment)

### Step 4: Deploy
```bash
firebase deploy --only hosting
```

After deployment, you'll get a URL like:
`https://your-project-id.web.app`

### Step 5: View Deployment
```bash
firebase hosting:channel:list
```

---

## CUSTOM DOMAIN SETUP {#custom-domain}

### Option A: Firebase Hosting (Recommended)

#### Step 1: Add Custom Domain in Firebase Console
1. Go to Firebase Console > Hosting
2. Click "Add custom domain"
3. Enter your domain: `www.epcgashiaman.org`
4. Click "Continue"

#### Step 2: DNS Configuration
Firebase will provide DNS records. You have two options:

**Option 1: A Records (Recommended for root domain)**
Add these A records to your DNS provider:
```
Type: A
Name: @ (or epcgashiaman.org)
Value: 199.36.158.100
```

**Option 2: CNAME (For www subdomain)**
```
Type: CNAME
Name: www
Value: your-project-id.web.app
```

#### Step 3: Verify Ownership
1. Add TXT record as provided by Firebase:
```
Type: TXT
Name: @
Value: (copy from Firebase console)
```

2. Wait 24-48 hours for DNS propagation
3. Firebase will automatically verify and provision SSL

#### Step 4: Force HTTPS
Firebase Hosting automatically redirects HTTP to HTTPS.

---

### Option B: Using Cloudflare (Best Performance)

#### Step 1: Sign up for Cloudflare
1. Create account at cloudflare.com
2. Add your domain
3. Select "Free" plan

#### Step 2: Update Nameservers
Change your domain's nameservers to Cloudflare's:
```
emma.ns.cloudflare.com
greg.ns.cloudflare.com
```
(Cloudflare will provide specific nameservers)

#### Step 3: Configure DNS in Cloudflare
```
Type: CNAME
Name: www
Target: your-project-id.web.app
Proxy Status: Proxied (orange cloud)
```

#### Step 4: Enable HTTPS
In Cloudflare:
1. Go to SSL/TLS
2. Set encryption mode to "Full"
3. Enable "Always Use HTTPS"

#### Benefits:
- Free SSL certificate
- DDoS protection
- Global CDN
- Analytics

---

## VERCEL ALTERNATIVE {#vercel-alternative}

### Why Vercel?
- Faster global CDN
- Automatic HTTPS
- Preview deployments
- Easy rollbacks

### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

### Step 2: Deploy
```bash
cd landing-page
vercel
```

When prompted:
- Login with Vercel account
- Confirm project settings
- Deploy!

### Step 3: Production Deployment
```bash
vercel --prod
```

### Step 4: Custom Domain on Vercel
1. Go to Vercel Dashboard > Your Project
2. Click "Settings" > "Domains"
3. Add your domain: `www.epcgashiaman.org`
4. Follow DNS instructions provided

#### DNS for Vercel:
```
Type: A
Name: @
Value: 76.76.21.21

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

---

## HTTPS & SSL {#https-ssl}

### Automatic SSL
Both Firebase Hosting and Vercel provide automatic SSL certificates via Let's Encrypt.

### Certificate Details
- **Provider**: Let's Encrypt
- **Type**: DV (Domain Validation)
- **Auto-renewal**: Yes (every 90 days)
- **Cost**: Free

### Force HTTPS
Add this to your `firebase.json` (Firebase Hosting):
```json
{
  "hosting": {
    "rewrites": [{
      "source": "**",
      "destination": "/index.html"
    }],
    "headers": [{
      "source": "/**",
      "headers": [{
        "key": "Strict-Transport-Security",
        "value": "max-age=31536000; includeSubDomains"
      }]
    }]
  }
}
```

### Security Headers
Add these headers for enhanced security:
```json
{
  "hosting": {
    "headers": [
      {
        "source": "/**",
        "headers": [
          {
            "key": "X-Content-Type-Options",
            "value": "nosniff"
          },
          {
            "key": "X-Frame-Options",
            "value": "DENY"
          },
          {
            "key": "X-XSS-Protection",
            "value": "1; mode=block"
          },
          {
            "key": "Referrer-Policy",
            "value": "strict-origin-when-cross-origin"
          }
        ]
      }
    ]
  }
}
```

---

## POST-DEPLOYMENT CHECKLIST {#post-deployment}

### Security
- [ ] Firestore rules deployed
- [ ] Firebase Auth enabled
- [ ] HTTPS enabled
- [ ] Security headers configured
- [ ] Custom domain connected

### Testing
- [ ] Login works on production
- [ ] Admin dashboard loads
- [ ] Teacher portal loads
- [ ] Attendance marking works
- [ ] Reports generate correctly
- [ ] PDF/Excel export works
- [ ] Mobile responsive on all devices

### Monitoring
- [ ] Set up Firebase Analytics
- [ ] Enable Firebase Performance Monitoring
- [ ] Configure Firebase Crashlytics (for mobile)
- [ ] Test loading speeds (target < 3 seconds)

### SEO & Meta
- [ ] Add meta tags for social sharing
- [ ] Create sitemap.xml
- [ ] Submit to Google Search Console
- [ ] Test with Google PageSpeed Insights

### Backup
- [ ] Export Firestore data
- [ ] Document admin credentials (securely)
- [ ] Save Firebase project settings

---

## TROUBLESHOOTING

### "Permission Denied" Errors
```bash
# Redeploy Firestore rules
firebase deploy --only firestore:rules
```

### Custom Domain Not Working
1. Check DNS propagation: `dig www.epcgashiaman.org`
2. Clear browser cache
3. Wait 24-48 hours for SSL provisioning

### CORS Errors
Add authorized domains in Firebase Console:
1. Authentication > Settings > Authorized domains
2. Add: `www.epcgashiaman.org`
3. Add: `epcgashiaman.org`

### Cache Issues
Force fresh deployment:
```bash
firebase deploy --only hosting --force
```

---

## DOMAIN REGISTRAR DNS EXAMPLES

### GoDaddy
1. Log in to GoDaddy
2. Go to My Products > DNS
3. Add records as specified above

### Namecheap
1. Domain List > Manage
2. Advanced DNS
3. Add records

### Google Domains
1. My Domains > DNS
4. Custom records > Manage
5. Add records

---

## COST ESTIMATE

### Firebase Spark Plan (Free)
- Hosting: 1 GB storage, 10 GB/month transfer
- Firestore: 1 GB storage, 50K reads/day, 20K writes/day
- Auth: 10K users/month
- **Total: FREE**

### Firebase Blaze Plan (Pay-as-you-go)
- Hosting: ~$0.15/GB transfer
- Firestore: ~$0.18/GB storage, $0.06/100K reads
- **Typical cost: $5-20/month for small church**

---

## SUPPORT

### Firebase Support
- Documentation: https://firebase.google.com/docs/hosting
- Support: https://firebase.google.com/support

### Vercel Support
- Documentation: https://vercel.com/docs
- Support: https://vercel.com/support

---

**Your platform is now production-ready!**
