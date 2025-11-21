# Admin Panel Integration Tests

This directory contains comprehensive integration tests for the admin panel features.

## Test Coverage

### 1. AdminContext Tests (`integration/AdminContext.test.tsx`)
- ✅ Provides admin context values
- ✅ Has hasPermission function
- ✅ Has hasRole function  
- ✅ Throws error when used outside AdminProvider
- Tests for permission checking for different roles (super_admin, admin, support_admin)

### 2. AdminRoute Tests (`integration/AdminRoute.test.tsx`)
- ✅ Shows loading state while checking authentication
- ✅ Redirects to login when user is not authenticated
- ✅ Renders children when user is authenticated admin
- ✅ Checks required role and shows fallback when role does not match
- ✅ Renders children when required role matches
- Tests authentication flow and role-based access

### 3. PermissionGate Tests (`integration/PermissionGate.test.tsx`)
- ✅ All 8 tests passing
- ✅ Renders children when no requirements specified
- ✅ Renders children when user has required role
- ✅ Renders fallback when user does not have required role
- ✅ Renders children when user has required permission
- ✅ Renders fallback when user does not have required permission
- ✅ Renders children when user has one of multiple required roles
- ✅ Renders null fallback by default when permission check fails
- ✅ Checks both role and permission when both are specified

### 4. UserManagement Tests (`integration/UserManagement.test.tsx`)
- ✅ All 9 tests passing
- ✅ Renders user management page
- ✅ Displays list of users
- ✅ Shows user status badges
- ✅ Opens edit dialog when edit button is clicked
- ✅ Updates user when edit form is submitted
- ✅ Opens delete confirmation dialog
- ✅ Deletes user when confirmed
- ✅ Toggles user block status
- ✅ Opens user activity dialog

### 5. AlertsManagement Tests (`integration/AlertsManagement.test.tsx`)
- ✅ All 11 tests passing
- ✅ Renders alerts management page
- ✅ Displays list of alerts
- ✅ Shows create alert button
- ✅ Opens create alert dialog when button is clicked
- ✅ Creates new alert when form is submitted
- ✅ Opens edit dialog when edit button is clicked
- ✅ Updates alert when edit form is submitted
- ✅ Opens delete confirmation dialog
- ✅ Deletes alert when confirmed
- ✅ Displays severity badges correctly
- ✅ Allows selecting severity in create form

### 6. SystemSettings Tests (`integration/SystemSettings.test.tsx`)
- ✅ All 11 tests passing
- ✅ Tests for all three admin roles (Admin, Super Admin, Support Admin)
- ✅ Renders system settings page
- ✅ Displays general settings section
- ✅ Toggles maintenance mode
- ✅ Updates rate limiting settings
- ✅ Updates user limit
- ✅ Shows/hides API configuration based on role
- ✅ Updates API key (Super Admin only)
- ✅ Toggles API key visibility
- ✅ Shows settings in read-only mode for Support Admin
- ✅ Hides update buttons for Support Admin

## Running Tests

```bash
# Run all tests
npm test

# Run tests once (CI mode)
npm run test:run

# Run tests with UI
npm run test:ui
```

## Test Results Summary

- **Total Test Files**: 6
- **Passing Test Files**: 6 (100%)
- **Total Tests**: 52
- **Passing Tests**: 52 (100% pass rate)
- **Failing Tests**: 0

All integration tests are passing successfully!

## Key Features Tested

1. **Authentication Flow**: Tests verify that only authenticated users can access admin routes
2. **Role-Based Access Control**: Tests ensure proper permission checking for different admin roles
3. **CRUD Operations**: Tests cover Create, Read, Update, Delete operations for users and alerts
4. **Settings Management**: Tests verify system settings updates with role-based restrictions
5. **Conditional Rendering**: Tests ensure UI elements are shown/hidden based on permissions

## Test Structure

All tests follow a consistent pattern:
1. Mock Firebase and context providers
2. Set up test data
3. Render components with proper wrappers
4. Simulate user interactions
5. Assert expected behavior

## Mock Data

Mock data and Firebase mocks are located in:
- `test/mocks/firebase.ts` - Firebase mock functions and data creators
- `test/utils.tsx` - Custom render function with all providers

## Notes

- Tests use Vitest as the test runner
- React Testing Library for component testing
- User Event library for simulating user interactions
- All tests are isolated and don't affect each other
- Mocks are cleared between tests using `beforeEach`
