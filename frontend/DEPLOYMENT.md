# Frontend Deployment Guide

## Vercel Deployment

### Prerequisites
- Vercel account (sign up at https://vercel.com)
- GitHub repository connected to Vercel

### Environment Variables
Set the following environment variable in Vercel dashboard:
- `VITE_API_URL` - Your production backend API URL (e.g., https://your-backend.onrender.com)

### Deployment Steps

1. **Connect Repository to Vercel**
   - Go to https://vercel.com/new
   - Import your GitHub repository
   - Select the `frontend` directory as the root directory

2. **Configure Build Settings**
   - Framework Preset: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`

3. **Set Environment Variables**
   - Go to Project Settings → Environment Variables
   - Add `VITE_API_URL` with your backend URL
   - Apply to Production, Preview, and Development environments

4. **Deploy**
   - Click "Deploy"
   - Vercel will automatically build and deploy your application
   - You'll receive a production URL (e.g., https://your-app.vercel.app)

### Automatic Deployments
- Every push to `main` branch triggers a production deployment
- Pull requests create preview deployments automatically

## Local Production Build Testing

Test the production build locally before deploying:

```bash
# Build for production
npm run build

# Preview the production build
npm run preview
```

The preview server will run at http://localhost:3000

### Build Verification Checklist
- [ ] Build completes without errors
- [ ] No console errors in browser
- [ ] All routes work correctly
- [ ] API calls connect to correct backend
- [ ] Images and assets load properly
- [ ] Responsive design works on mobile/tablet/desktop
- [ ] Authentication flow works end-to-end

## Performance Optimization

The build configuration includes:
- Code splitting for React, TensorFlow.js, and UI libraries
- Minification with Terser
- Asset optimization
- Cache headers for static assets (31536000s = 1 year)

## Troubleshooting

### Build Fails
- Check Node.js version (requires 18+)
- Clear node_modules and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check for TypeScript/ESLint errors: `npm run lint`

### Environment Variables Not Working
- Ensure variables are prefixed with `VITE_`
- Rebuild after changing environment variables
- Check Vercel dashboard for correct variable values

### 404 Errors on Refresh
- Ensure `vercel.json` rewrites are configured correctly
- All routes should redirect to `/index.html` for client-side routing

### API Connection Issues
- Verify `VITE_API_URL` is set correctly
- Check CORS configuration on backend
- Ensure backend is deployed and accessible
- Check browser console for CORS errors
