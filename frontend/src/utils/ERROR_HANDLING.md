# Error Handling and Validation Guide

This document describes the comprehensive error handling and validation system implemented in the TensorFlow Model Garden Web application.

## Overview

The application implements multiple layers of error handling:

1. **Global API Error Handling** - Axios interceptors with retry logic
2. **React Error Boundaries** - Catches React component errors
3. **Form Validation Helpers** - Reusable validation functions
4. **User-Friendly Error Messages** - Toast notifications for all errors

## Components

### 1. API Error Handling (`services/api.js`)

The API service includes:

- **Automatic Retry Logic**: Failed requests are retried up to 3 times with exponential backoff
- **Global Error Interceptor**: Catches all API errors and displays user-friendly messages
- **Token Expiration Handling**: Automatically redirects to login when JWT expires
- **Development Logging**: Detailed error logs in development mode

#### Retryable Errors
- Network errors (no connection)
- Server errors (5xx status codes)
- Timeout errors

#### Error Status Handling
- `400` - Bad Request: Shows validation error message
- `401` - Unauthorized: Clears auth and redirects to login
- `403` - Forbidden: Shows permission error
- `404` - Not Found: Shows resource not found error
- `409` - Conflict: Shows resource already exists error
- `429` - Too Many Requests: Shows rate limit error
- `5xx` - Server Error: Shows generic server error

### 2. Error Boundary (`components/common/ErrorBoundary.jsx`)

React Error Boundary component that catches JavaScript errors in the component tree.

**Features:**
- Displays user-friendly error page
- Shows error details in development mode
- Provides "Try Again" and "Go Home" buttons
- Prevents entire app from crashing

**Usage:**
```jsx
<ErrorBoundary>
  <App />
</ErrorBoundary>
```

### 3. Validation Helpers (`utils/validation.js`)

Reusable validation functions for forms and user input.

#### Available Validators

**`validateEmail(email)`**
- Validates email format
- Returns: `{ isValid: boolean, error: string }`

**`validatePassword(password, options)`**
- Options: `minLength`, `requireUppercase`, `requireLowercase`, `requireNumber`, `requireSpecialChar`
- Returns: `{ isValid: boolean, error: string }`

**`validateRequired(value, fieldName)`**
- Checks if field has a value
- Returns: `{ isValid: boolean, error: string }`

**`validateLength(value, minLength, maxLength, fieldName)`**
- Validates string length
- Returns: `{ isValid: boolean, error: string }`

**`validateURL(url, required)`**
- Validates URL format
- Returns: `{ isValid: boolean, error: string }`

**`validateArray(array, fieldName)`**
- Checks if array has items
- Returns: `{ isValid: boolean, error: string }`

**`validateFile(file, options)`**
- Options: `maxSize`, `allowedTypes`, `required`
- Returns: `{ isValid: boolean, error: string }`

**`validateForm(formData, validationRules)`**
- Validates multiple fields at once
- Returns: `{ isValid: boolean, errors: object }`

**`sanitizeInput(input)`**
- Sanitizes string to prevent XSS
- Returns: sanitized string

**`debounceValidation(validationFn, delay)`**
- Creates debounced validation function
- Returns: debounced function

#### Usage Examples

```javascript
import { validateEmail, validatePassword, validateForm } from '../utils/validation';

// Single field validation
const emailResult = validateEmail('user@example.com');
if (!emailResult.isValid) {
  console.error(emailResult.error);
}

// Password with requirements
const passwordResult = validatePassword('MyPass123', {
  minLength: 8,
  requireUppercase: true,
  requireNumber: true,
});

// Form validation
const { isValid, errors } = validateForm(
  { email: 'test@test.com', password: 'pass123' },
  {
    email: [validateEmail],
    password: [(val) => validatePassword(val, { minLength: 6 })],
  }
);
```

### 4. Toast Notifications (`utils/toast.js`)

User-friendly notification system for displaying errors and success messages.

**Methods:**
- `toast.success(message, duration)` - Green success notification
- `toast.error(message, duration)` - Red error notification
- `toast.info(message, duration)` - Blue info notification
- `toast.warning(message, duration)` - Yellow warning notification

**Features:**
- Auto-dismiss after duration (default 3 seconds)
- Manual close button
- Respects user's motion preferences
- Stacks multiple notifications
- Limits to 5 visible toasts

## Implementation Examples

### Login Form with Validation

```javascript
import { validateEmail, validatePassword } from '../utils/validation';
import toast from '../utils/toast';

const validateForm = () => {
  const errors = {};
  
  const emailValidation = validateEmail(formData.email);
  if (!emailValidation.isValid) {
    errors.email = emailValidation.error;
  }
  
  const passwordValidation = validatePassword(formData.password);
  if (!passwordValidation.isValid) {
    errors.password = passwordValidation.error;
  }
  
  return Object.keys(errors).length === 0;
};

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!validateForm()) {
    toast.error('Please fix the errors in the form');
    return;
  }
  
  try {
    await login(formData);
    toast.success('Login successful!');
  } catch (error) {
    // Error is handled by API interceptor
  }
};
```

### File Upload with Validation

```javascript
import { validateFile } from '../utils/validation';
import toast from '../utils/toast';

const handleFileSelect = (event) => {
  const file = event.target.files[0];
  
  const validation = validateFile(file, {
    maxSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png'],
    required: true,
  });
  
  if (!validation.isValid) {
    toast.error(validation.error);
    return;
  }
  
  // Process file...
};
```

## Best Practices

1. **Always validate on both client and server** - Client validation improves UX, server validation ensures security

2. **Use specific error messages** - Tell users exactly what went wrong and how to fix it

3. **Clear errors when user makes changes** - Remove error messages when user starts typing

4. **Log errors in development** - Use `console.error()` for debugging, but don't expose sensitive info

5. **Handle all promise rejections** - Always use try/catch with async/await

6. **Provide retry options** - For network errors, allow users to retry the action

7. **Don't expose internal errors** - Show user-friendly messages, log technical details

8. **Test error scenarios** - Verify error handling works for all edge cases

## Development Mode Features

When `import.meta.env.DEV` is true:

- Detailed error logs in console
- Error stack traces in Error Boundary
- API request/response logging
- Retry attempt logging

## Production Considerations

- All sensitive error details are hidden from users
- Errors are logged (can be sent to error tracking service)
- User sees friendly, actionable error messages
- HTTPS enforced for all API calls
- CORS properly configured
