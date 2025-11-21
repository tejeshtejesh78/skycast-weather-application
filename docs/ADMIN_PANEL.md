# SkyCast Admin Panel Documentation

## Overview

The SkyCast Admin Panel is a comprehensive administrative interface for managing users, monitoring API usage, configuring system settings, and accessing analytics. The panel implements role-based access control with three distinct admin roles.

## Admin Roles

### Super Admin
- **Full system access**
- Can manage API keys
- Can change user roles (promote/demote admins)
- Can update all system settings
- Can clear audit logs
- Can perform all admin and support admin functions

### Admin
- **Day-to-day management access**
- Can manage users (create, edit, delete, block/unblock)
- Can manage alerts and notifications
- Can modify system settings (except API keys and roles)
- Can view all reports and analytics
- Can respond to feedback and bug reports
- **Cannot** change API keys
- **Cannot** change user roles

### Support Admin
- **Read-only access**
- Can view all modules and data
- Can view user feedback and bug reports
- **Cannot** edit, delete, or create any data
- **Cannot** modify settings
- **Cannot** change roles or API keys

## Accessing the Admin Panel

1. **Login** with an account that has admin privileges
2. Look for the **Shield icon** in the header navigation
3. Click the Shield icon to access the Admin Dashboard

**Note:** The admin button is only visible to users with admin roles. Normal users will not see this option.

## Admin Modules

### 1. Dashboard
- **Overview of key metrics:**
  - Total users
  - Active users (last 24 hours)
  - API calls (current month)
  - Error count (last 24 hours)
- **Charts:**
  - API usage over last 30 days
  - Most searched locations
- **Auto-refreshes** every 60 seconds

### 2. User Management
**Access:** Admin, Super Admin

- View all registered users
- Search users by email or name
- Filter by status (active/blocked)
- Edit user details
- Delete user accounts
- Block/unblock users
- View user activity history

### 3. Saved Locations
**Access:** All admin roles

- View all saved locations across users
- See location popularity (save count)
- Filter by city or country
- Delete invalid locations (Admin/Super Admin only)
- View top 20 most popular locations

### 4. API Monitoring
**Access:** All admin roles

- Monitor API usage against monthly limits
- View API request logs
- Track error logs
- View response time metrics
- **Super Admin only:** Update API keys

### 5. Alerts & Notifications
**Access:** All admin roles (edit: Admin/Super Admin)

- Create weather alerts
- Schedule alerts for future dates
- Set alert severity (info, warning, critical)
- Edit existing alerts
- Delete alerts
- Support Admin: View only

### 6. System Settings
**Access:** All admin roles (edit: Admin/Super Admin)

- Toggle maintenance mode
- Configure rate limiting
- Set user limits
- **Super Admin only:** Manage API keys
- Support Admin: View only

### 7. Admin Roles
**Access:** All admin roles (edit: Super Admin only)

- View all admin users
- See current role assignments
- **Super Admin only:** Change user roles
- View last login times

### 8. Reports & Analytics
**Access:** All admin roles

- Traffic analytics (daily active users)
- Most searched cities
- API usage statistics
- Export reports to PDF
- Export data to CSV

### 9. Feedback & Support
**Access:** All admin roles (respond: Admin/Super Admin)

- View user feedback
- View bug reports
- Filter by status (pending/in progress/resolved)
- **Admin/Super Admin:** Respond to feedback
- Mark items as resolved
- Support Admin: View only

### 10. Audit Logs
**Access:** All admin roles (clear: Super Admin only)

- View admin login events
- View admin actions
- View system errors
- Filter by date, admin, action type
- **Super Admin only:** Clear old logs (>90 days)
- Export logs to CSV

## Promoting Users to Admin

To promote a user to an admin role, you need to:

1. **Set up Firebase Cloud Functions** (if not already done)
2. **Use the Firebase Admin SDK** to set custom claims
3. **Call the `setAdminRole` function** with the user's UID and desired role

### Example Cloud Function

```javascript
// functions/src/index.ts
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();

export const setAdminRole = functions.https.onCall(async (data, context) => {
  // Verify caller is Super Admin
  if (context.auth?.token.role !== 'super_admin') {
    throw new functions.https.HttpsError(
      'permission-denied',
      'Only Super Admins can set roles'
    );
  }
  
  const { uid, role } = data;
  
  // Validate role
  if (!['super_admin', 'admin', 'support_admin'].includes(role)) {
    throw new functions.https.HttpsError(
      'invalid-argument',
      'Invalid role specified'
    );
  }
  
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
    ipAddress: context.rawRequest.ip
  });
  
  return { success: true };
});
```

### Manual Setup (Development)

For development/testing, you can manually set custom claims using Firebase Admin SDK:

```javascript
// In a Node.js script or Firebase Functions
const admin = require('firebase-admin');
admin.initializeApp();

async function makeUserAdmin(email, role) {
  const user = await admin.auth().getUserByEmail(email);
  await admin.auth().setCustomUserClaims(user.uid, { role });
  console.log(`User ${email} is now ${role}`);
}

// Usage
makeUserAdmin('admin@example.com', 'super_admin');
```

## Security Best Practices

1. **Limit Super Admin accounts** - Only assign Super Admin role to trusted individuals
2. **Regular audit log reviews** - Monitor admin actions regularly
3. **Use strong passwords** - Enforce strong password policies for admin accounts
4. **Enable 2FA** - Implement two-factor authentication for admin accounts
5. **Rotate API keys** - Regularly update API keys (Super Admin function)
6. **Monitor unusual activity** - Set up alerts for suspicious admin actions
7. **Backup data** - Regular Firestore backups
8. **Review permissions** - Periodically review who has admin access

## Firestore Security Rules

The admin panel uses Firestore security rules to enforce server-side permissions. Make sure to deploy the security rules:

```bash
firebase deploy --only firestore:rules
```

## Responsive Design

The admin panel is fully responsive and works on:
- Mobile devices (320px+)
- Tablets (768px+)
- Laptops (1024px+)
- Desktops (1280px+)

On mobile devices:
- Navigation sidebar becomes a drawer
- Tables scroll horizontally
- Touch targets are optimized (44x44px minimum)
- Charts resize automatically

## Troubleshooting

### Admin button not showing
- Verify user has admin role in Firebase Auth custom claims
- Check that AdminProvider is wrapping the app
- Ensure user is logged in

### Permission denied errors
- Verify Firestore security rules are deployed
- Check user's role in Firebase Console
- Ensure custom claims are set correctly

### Data not loading
- Check Firestore indexes are created
- Verify network connectivity
- Check browser console for errors

## Future Enhancements

Planned features for future releases:
- Real-time collaboration between admins
- Advanced analytics with ML insights
- Automated alert generation
- Native mobile admin app
- Bulk user operations (CSV import/export)
- Custom dashboard layouts
- Scheduled automated reports
- Multi-language support

## Support

For issues or questions about the admin panel:
1. Check this documentation
2. Review the code comments
3. Check Firestore security rules
4. Verify Firebase configuration
5. Contact the development team

## Version History

- **v1.0.0** - Initial admin panel release
  - Role-based access control
  - 10 admin modules
  - Responsive design
  - Firestore integration
