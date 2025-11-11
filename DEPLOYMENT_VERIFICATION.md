# Deployment Verification Guide

This guide provides step-by-step instructions to deploy and verify the TensorFlow Model Garden application in production.

## Prerequisites

Before starting deployment:
- [ ] MongoDB Atlas cluster created and configured
- [ ] MongoDB connection string obtained
- [ ] GitHub repository with latest code
- [ ] Vercel account created
- [ ] Render account created (or Heroku)

## Deployment Checklist

### Phase 1: Deploy Backend

#### 1.1 Deploy to Render

1. **Create Web Service**
   - Go to https://dashboard.render.com/
   - Click "New +" → "Web Service"
   - Connect GitHub repository
   - Select repository

2. **Configure Service**
   ```
   Name: tensorflow-model-garden-api
   Region: Oregon (US West) or closest to your users
   Branch: main
   Root Directory: backend
   Runtime: Node
   Build Command: npm install
   Start Command: npm start
   Instance Type: Free (or Starter for production)
   ```

3. **Set Environment Variables**
   ```
   PORT=5000
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tensorflow-model-garden?retryWrites=true&w=majority
   JWT_SECRET=<generate-secure-random-string>
   JWT_EXPIRE=24h
   CORS_ORIGIN=http://localhost:3000
   NODE_ENV=production
   OPENAI_API_KEY=<your-openai-key>
   ```

   **Generate JWT_SECRET:**
   ```bash
   node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
   ```

4. **Deploy**
   - Click "Create Web Service"
   - Wait for deployment (3-5 minutes)
   - Note your backend URL: `https://your-service.onrender.com`

#### 1.2 Verify Backend Deployment

1. **Test Health Endpoint**
   ```bash
   curl https://your-service.onrender.com/api/health
   ```
   
   Expected response:
   ```json
   {
     "status": "ok",
     "message": "TensorFlow Model Garden API is running"
   }
   ```

2. **Check Logs**
   - Go to Render dashboard → Your Service → Logs
   - Verify: "MongoDB Connected: cluster0.xxxxx.mongodb.net"
   - Verify: "Server running on port 5000 in production mode"

3. **Test Database Connection**
   ```bash
   curl https://your-service.onrender.com/api/models
   ```
   
   Expected: Empty array `[]` or existing models

### Phase 2: Deploy Frontend

#### 2.1 Update Frontend Configuration

1. **Update CORS on Backend**
   - Go to Render → Your Service → Environment
   - Update `CORS_ORIGIN` to include your Vercel URL (you'll get this after deployment)
   - For now, keep it as is and update after getting Vercel URL

#### 2.2 Deploy to Vercel

1. **Import Project**
   - Go to https://vercel.com/new
   - Click "Import Project"
   - Select your GitHub repository
   - Click "Import"

2. **Configure Project**
   ```
   Framework Preset: Vite
   Root Directory: frontend
   Build Command: npm run build
   Output Directory: dist
   Install Command: npm install
   ```

3. **Set Environment Variables**
   - Click "Environment Variables"
   - Add variable:
     ```
     Name: VITE_API_URL
     Value: https://your-service.onrender.com
     ```
   - Apply to: Production, Preview, Development

4. **Deploy**
   - Click "Deploy"
   - Wait for deployment (2-3 minutes)
   - Note your frontend URL: `https://your-app.vercel.app`

#### 2.3 Update Backend CORS

1. **Update CORS_ORIGIN**
   - Go to Render → Your Service → Environment
   - Update `CORS_ORIGIN`:
     ```
     CORS_ORIGIN=https://your-app.vercel.app,https://your-app-git-main.vercel.app
     ```
   - Click "Save Changes"
   - Service will automatically redeploy

### Phase 3: Verification Testing

#### 3.1 Test Frontend Deployment

1. **Visit Frontend URL**
   - Open `https://your-app.vercel.app`
   - Verify homepage loads without errors

2. **Check Browser Console**
   - Open Developer Tools (F12)
   - Check Console tab for errors
   - Should see no CORS errors
   - Should see no 404 errors

3. **Test Navigation**
   - [ ] Home page loads
   - [ ] Model Explorer page loads
   - [ ] Login page loads
   - [ ] Signup page loads
   - [ ] All navigation links work

#### 3.2 Test API Endpoints

Use these curl commands or Postman to test:

1. **Health Check**
   ```bash
   curl https://your-service.onrender.com/api/health
   ```

2. **Get Models**
   ```bash
   curl https://your-service.onrender.com/api/models
   ```

3. **Register User**
   ```bash
   curl -X POST https://your-service.onrender.com/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "Test123456!",
       "name": "Test User"
     }'
   ```

4. **Login**
   ```bash
   curl -X POST https://your-service.onrender.com/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "Test123456!"
     }'
   ```
   
   Save the returned token for next tests.

5. **Get Favorites (Protected)**
   ```bash
   curl https://your-service.onrender.com/api/favorites \
     -H "Authorization: Bearer YOUR_TOKEN_HERE"
   ```

#### 3.3 Test Authentication Flow End-to-End

1. **Register New Account**
   - [ ] Go to Signup page
   - [ ] Fill in email, password, name
   - [ ] Click "Sign Up"
   - [ ] Verify success message
   - [ ] Verify redirect to login page

2. **Login**
   - [ ] Go to Login page
   - [ ] Enter credentials
   - [ ] Click "Login"
   - [ ] Verify redirect to dashboard
   - [ ] Verify navbar shows "Dashboard" link
   - [ ] Verify navbar shows user name or logout button

3. **Test Protected Routes**
   - [ ] Access Dashboard (should work when logged in)
   - [ ] Logout
   - [ ] Try to access Dashboard (should redirect to login)

#### 3.4 Test Model Browsing

1. **Browse Models**
   - [ ] Go to Model Explorer
   - [ ] Verify models load (or empty state if no models)
   - [ ] Test category filters (All, Official, Research, Community)
   - [ ] Test search functionality
   - [ ] Verify responsive design on mobile

2. **View Model Details**
   - [ ] Click on a model card (if models exist)
   - [ ] Verify model details page loads
   - [ ] Verify all information displays correctly
   - [ ] Test "Add to Favorites" button (when logged in)

#### 3.5 Test Favorites

1. **Add Favorite**
   - [ ] Login to account
   - [ ] Go to Model Detail page
   - [ ] Click "Add to Favorites"
   - [ ] Verify success message
   - [ ] Verify button changes to "Remove from Favorites"

2. **View Favorites**
   - [ ] Go to Dashboard
   - [ ] Verify favorited model appears
   - [ ] Click on favorite model
   - [ ] Verify it opens model detail page

3. **Remove Favorite**
   - [ ] On Model Detail page, click "Remove from Favorites"
   - [ ] Verify success message
   - [ ] Go to Dashboard
   - [ ] Verify model no longer in favorites

#### 3.6 Verify HTTPS

1. **Check SSL Certificate**
   - [ ] Frontend URL uses HTTPS (Vercel provides automatically)
   - [ ] Backend URL uses HTTPS (Render provides automatically)
   - [ ] No mixed content warnings in browser console

2. **Test Security Headers**
   ```bash
   curl -I https://your-app.vercel.app
   ```
   
   Verify headers include:
   - `strict-transport-security`
   - `x-content-type-options`
   - `x-frame-options`

### Phase 4: Performance Testing

#### 4.1 Test Load Times

1. **Frontend Performance**
   - Open Chrome DevTools → Network tab
   - Reload page
   - Verify:
     - [ ] Initial load < 3 seconds
     - [ ] Time to Interactive < 5 seconds
     - [ ] No failed requests

2. **Backend Performance**
   - Test API response times:
   ```bash
   time curl https://your-service.onrender.com/api/models
   ```
   - Should complete in < 1 second

#### 4.2 Test on Multiple Devices

- [ ] Desktop (Chrome, Firefox, Safari)
- [ ] Tablet (iPad, Android tablet)
- [ ] Mobile (iPhone, Android phone)
- [ ] Different screen sizes (320px, 768px, 1024px, 1920px)

### Phase 5: Admin Testing (Optional)

If you have admin functionality:

1. **Create Admin User**
   - Connect to MongoDB Atlas
   - Find your user in `users` collection
   - Update role to "admin":
   ```javascript
   db.users.updateOne(
     { email: "admin@example.com" },
     { $set: { role: "admin" } }
   )
   ```

2. **Test Admin Features**
   - [ ] Login as admin
   - [ ] Access Admin Dashboard
   - [ ] Add new model
   - [ ] Verify model appears in Model Explorer

## Troubleshooting

### Frontend Issues

#### CORS Errors
**Symptom**: Console shows "CORS policy" errors

**Solution**:
1. Verify `CORS_ORIGIN` in backend includes your Vercel URL
2. Check for trailing slashes (should match exactly)
3. Redeploy backend after updating CORS_ORIGIN

#### API Connection Failed
**Symptom**: "Network Error" or "Failed to fetch"

**Solution**:
1. Verify `VITE_API_URL` is set correctly in Vercel
2. Test backend health endpoint directly
3. Check backend logs for errors
4. Verify backend is running (Render free tier spins down after 15 min)

#### 404 on Page Refresh
**Symptom**: Refreshing a route shows 404

**Solution**:
1. Verify `vercel.json` exists in frontend directory
2. Check rewrites configuration
3. Redeploy frontend

### Backend Issues

#### Database Connection Failed
**Symptom**: "MongooseServerSelectionError"

**Solution**:
1. Verify MongoDB Atlas connection string
2. Check MongoDB Atlas network access (should allow 0.0.0.0/0)
3. Verify database user credentials
4. Test connection string locally first

#### JWT Token Errors
**Symptom**: "Invalid token" or "Token expired"

**Solution**:
1. Verify `JWT_SECRET` is set in backend
2. Check token expiration time
3. Clear browser localStorage and login again
4. Verify frontend sends token in Authorization header

#### 502 Bad Gateway
**Symptom**: Backend returns 502 error

**Solution**:
1. Check Render logs for startup errors
2. Verify all environment variables are set
3. Check if MongoDB is accessible
4. Restart service in Render dashboard

### Performance Issues

#### Slow Initial Load
**Solution**:
1. Render free tier has cold starts (15-30 seconds)
2. Upgrade to Starter tier for always-on service
3. Implement loading states in frontend

#### Large Bundle Size
**Solution**:
1. Check bundle size in build output
2. Implement code splitting (already configured)
3. Lazy load TensorFlow.js models

## Post-Deployment Tasks

### 1. Set Up Monitoring

**Frontend (Vercel)**:
- Enable Vercel Analytics
- Set up error tracking (Sentry, LogRocket)

**Backend (Render)**:
- Set up log aggregation
- Configure uptime monitoring (UptimeRobot, Pingdom)
- Set up error tracking (Sentry)

### 2. Configure Custom Domain (Optional)

**Frontend**:
1. Go to Vercel → Project Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed

**Backend**:
1. Go to Render → Service Settings → Custom Domains
2. Add your custom domain
3. Update DNS records as instructed

### 3. Set Up CI/CD

Both Vercel and Render automatically deploy on push to main branch:
- [ ] Test automatic deployment by pushing a small change
- [ ] Verify preview deployments work for pull requests
- [ ] Set up branch protection rules on GitHub

### 4. Documentation

- [ ] Update README with production URLs
- [ ] Document environment variables
- [ ] Create runbook for common issues
- [ ] Document deployment process for team

### 5. Security Audit

- [ ] Review all environment variables
- [ ] Ensure no secrets in source code
- [ ] Verify HTTPS is enforced
- [ ] Test authentication flows
- [ ] Review CORS configuration
- [ ] Check for exposed API keys

## Success Criteria

Deployment is successful when:
- [x] Backend health endpoint returns 200 OK
- [x] Frontend loads without errors
- [x] User can register and login
- [x] User can browse models
- [x] User can add/remove favorites
- [x] All API endpoints work correctly
- [x] HTTPS is enforced on both frontend and backend
- [x] No CORS errors in browser console
- [x] Responsive design works on mobile/tablet/desktop
- [x] Database connection is stable

## Rollback Plan

If deployment fails:

1. **Revert Backend**
   - Go to Render → Deployments
   - Click "Rollback" on previous successful deployment

2. **Revert Frontend**
   - Go to Vercel → Deployments
   - Click "..." on previous deployment → "Promote to Production"

3. **Database Issues**
   - MongoDB Atlas has automatic backups (paid tier)
   - Restore from backup if needed

## Support and Resources

- **Vercel Documentation**: https://vercel.com/docs
- **Render Documentation**: https://render.com/docs
- **MongoDB Atlas Documentation**: https://docs.atlas.mongodb.com/
- **Project Repository**: [Your GitHub URL]
- **Issue Tracker**: [Your GitHub Issues URL]

## Next Steps

After successful deployment:
1. Monitor application performance
2. Gather user feedback
3. Plan feature enhancements
4. Set up regular backups
5. Implement analytics
6. Optimize performance based on real usage
