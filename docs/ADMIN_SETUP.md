# Admin Panel Setup Guide

## Quick Start

The admin panel has been integrated into your SkyCast application. Follow these steps to get started:

## 1. Deploy Firestore Security Rules

The security rules have been created in `firestore.rules`. Deploy them to Firebase:

```bash
firebase deploy --only firestore:rules
```

## 2. Create Your First Admin User

Since you need a Super Admin to create other admins, you'll need to manually set the first admin using Firebase Admin SDK.

### Option A: Using Firebase Console (Easiest)

1. Go to Firebase Console → Authentication
2. Find your user account
3. Note the UID
4. Go to Firestore Database
5. Find the `users` collection
6. Find your user document (by UID)
7. Add a field: `role` with value `super_admin`

**Important:** You also need to set custom claims. This requires using Firebase Admin SDK or Cloud Functions.

### Option B: Using Node.js Script (Recommended)

Create a file `scripts/makeAdmin.js`:

```javascript
const admin = require('firebase-admin');
const serviceAccount = require('./path-to-your-service-account-key.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

async function makeUserAdmin(email, role = 'super_admin') {
  try {
    // Get user by email
    const user = await admin.auth().getUserByEmail(email);
    
    // Set custom claims
    await admin.auth().setCustomUserClaims(user.uid, { role });
    
    // Update Firestore
    await admin.firestore().collection('users').doc(user.uid).set({
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });
    
    console.log(`✅ User ${email} is now ${role}`);
    console.log('User must log out and log back in for changes to take effect.');
  } catch (error) {
    console.error('Error:', error);
  }
  
  process.exit();
}

// Replace with your email
makeUserAdmin('your-email@example.com', 'super_admin');
```

Run the script:

```bash
node scripts/makeAdmin.js
```

## 3. Set Up Firebase Cloud Functions (Optional but Recommended)

For production, you should set up Cloud Functions to manage admin roles securely.

### Initialize Firebase Functions

```bash
firebase init functions
```

Select TypeScript or JavaScript, and install dependencies.

### Create the setAdminRole Function

Edit `functions/src/index.ts`:

```typescript
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

export const setAdminRole = functions.https.onCall(async (data, context) => {
  // Verify caller is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      'unauthenticated',
      'User must be authenticated'
    );
  }

  // Verify caller is Super Admin
  if (context.auth.token.role !== 'super_admin') {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only Super Admins can set roles'
    );
  }

  const { uid, role } = data;

  // Validate role
  const validRoles = ['super_admin', 'admin', 'support_admin', 'user'];
  if (!validRoles.includes(role)) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Invalid role specified'
    );
  }

  try {
    // Set custom claim
    await admin.auth().setCustomUserClaims(uid, { role });

    // Update Firestore
    await admin.firestore().collection('users').doc(uid).update({
      role,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    // Log action
    await admin.firestore().collection('adminLogs').add({
      adminUid: context.auth.uid,
      adminEmail: context.auth.token.email,
      action: 'role_changed',
      targetResource: `user:${uid}`,
      details: { newRole: role },
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
      ipAddress: context.rawRequest.ip || 'unknown'
    });

    return { success: true, message: `User role updated to ${role}` };
  } catch (error) {
    console.error('Error setting admin role:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Failed to set admin role'
    );
  }
});
```

### Deploy Cloud Functions

```bash
firebase deploy --only functions
```

## 4. Initialize Firestore Collections

Create the initial system settings document:

```javascript
// Run this once in Firebase Console or via script
const admin = require('firebase-admin');
admin.initializeApp();

async function initializeSettings() {
  await admin.firestore().collection('systemSettings').doc('config').set({
    maintenanceMode: false,
    rateLimit: {
      requestsPerMinute: 60,
      requestsPerHour: 1000
    },
    userLimit: 10000,
    apiKeys: {
      openWeatherMap: process.env.VITE_OPENWEATHER_API_KEY || ''
    },
    emailNotifications: {
      enabled: false,
      fromAddress: 'noreply@skycast.com'
    },
    cache: {
      weatherDataTTL: 300,
      forecastDataTTL: 3600
    },
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    updatedBy: 'system'
  });
  
  console.log('✅ System settings initialized');
}

initializeSettings();
```

## 5. Test the Admin Panel

1. **Log out** of your application (if logged in)
2. **Log back in** with your admin account
3. Look for the **Shield icon** in the header
4. Click it to access the Admin Dashboard
5. Verify you can see all admin modules

## 6. Create Additional Admins

Once you're logged in as Super Admin:

1. Go to **Admin Roles** page
2. Find the user you want to promote
3. Select their new role from the dropdown
4. Confirm the change

**Note:** The user must log out and log back in for role changes to take effect.

## Firestore Indexes

Some queries may require composite indexes. Firebase will prompt you to create them when needed. Click the provided link to auto-generate the index.

Common indexes needed:
- `users` collection: `lastLogin` (descending)
- `apiLogs` collection: `timestamp` (descending), `statusCode` (ascending)
- `adminLogs` collection: `timestamp` (descending), `action` (ascending)

## Environment Variables

Ensure these are set in your `.env` file:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_OPENWEATHER_API_KEY=your_weather_api_key
```

## Troubleshooting

### Admin button not showing
- Clear browser cache and cookies
- Verify custom claims are set (check in Firebase Console)
- Ensure user logged out and back in after role change
- Check browser console for errors

### Permission denied errors
- Verify Firestore security rules are deployed
- Check that custom claims match Firestore role field
- Ensure user has correct role in both Auth and Firestore

### Cloud Function errors
- Check Firebase Functions logs: `firebase functions:log`
- Verify service account has correct permissions
- Ensure billing is enabled (Cloud Functions require Blaze plan)

## Security Checklist

- [ ] Firestore security rules deployed
- [ ] First Super Admin created
- [ ] Cloud Functions deployed (if using)
- [ ] System settings initialized
- [ ] Environment variables configured
- [ ] Admin access tested
- [ ] Regular users cannot see admin panel
- [ ] Audit logging working

## Next Steps

1. **Customize the admin panel** - Add more features as needed
2. **Set up monitoring** - Use Firebase Performance Monitoring
3. **Configure alerts** - Set up email notifications for critical events
4. **Regular backups** - Schedule Firestore backups
5. **Review security** - Regularly audit admin actions

## Support

For issues or questions:
- Check `docs/ADMIN_PANEL.md` for usage documentation
- Review Firebase Console logs
- Check browser console for client-side errors
- Review Cloud Functions logs for server-side errors

## Production Deployment

Before deploying to production:

1. **Review all security rules**
2. **Test with different admin roles**
3. **Set up proper monitoring**
4. **Configure backup strategy**
5. **Document your admin users**
6. **Set up 2FA for admin accounts**
7. **Review and test all permissions**

## Maintenance

Regular maintenance tasks:
- Review audit logs weekly
- Clear old logs (>90 days) monthly
- Update API keys quarterly
- Review admin user list monthly
- Check for security updates
- Monitor API usage and costs
