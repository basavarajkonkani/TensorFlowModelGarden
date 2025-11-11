# Backend Deployment Guide

## Render Deployment (Recommended)

### Prerequisites
- Render account (sign up at https://render.com)
- MongoDB Atlas database (see section 19.3)
- GitHub repository

### Environment Variables
Set the following environment variables in Render dashboard:

| Variable | Description | Example |
|----------|-------------|---------|
| `PORT` | Server port (Render sets this automatically) | `5000` |
| `MONGODB_URI` | MongoDB Atlas connection string | `mongodb+srv://user:pass@cluster.mongodb.net/dbname` |
| `JWT_SECRET` | Secret key for JWT tokens (use strong random string) | `your-secure-random-string` |
| `JWT_EXPIRE` | JWT token expiration time | `24h` |
| `CORS_ORIGIN` | Allowed frontend URLs (comma-separated) | `https://your-app.vercel.app` |
| `NODE_ENV` | Environment mode | `production` |
| `OPENAI_API_KEY` | OpenAI API key for AI assistant (optional) | `sk-...` |

### Deployment Steps

1. **Create New Web Service**
   - Go to https://dashboard.render.com/
   - Click "New +" → "Web Service"
   - Connect your GitHub repository
   - Select the repository containing your backend code

2. **Configure Service**
   - Name: `tensorflow-model-garden-api` (or your preferred name)
   - Region: Choose closest to your users
   - Branch: `main`
   - Root Directory: `backend`
   - Runtime: `Node`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free or Starter (upgrade as needed)

3. **Set Environment Variables**
   - In the service settings, go to "Environment" tab
   - Add all environment variables listed above
   - **Important**: Generate a strong JWT_SECRET using:
     ```bash
     node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
     ```

4. **Deploy**
   - Click "Create Web Service"
   - Render will automatically build and deploy
   - You'll receive a URL like: `https://your-service.onrender.com`

5. **Update Frontend**
   - Copy your Render URL
   - Update `VITE_API_URL` in Vercel environment variables
   - Redeploy frontend

### Automatic Deployments
- Every push to `main` branch triggers automatic deployment
- Pull requests can create preview deployments (configure in settings)

## Alternative: Heroku Deployment

### Prerequisites
- Heroku account and CLI installed
- MongoDB Atlas database

### Deployment Steps

1. **Login to Heroku**
   ```bash
   heroku login
   ```

2. **Create Heroku App**
   ```bash
   cd backend
   heroku create your-app-name
   ```

3. **Set Environment Variables**
   ```bash
   heroku config:set MONGODB_URI="your-mongodb-uri"
   heroku config:set JWT_SECRET="your-jwt-secret"
   heroku config:set JWT_EXPIRE="24h"
   heroku config:set CORS_ORIGIN="https://your-frontend.vercel.app"
   heroku config:set NODE_ENV="production"
   heroku config:set OPENAI_API_KEY="your-openai-key"
   ```

4. **Create Procfile**
   ```bash
   echo "web: npm start" > Procfile
   ```

5. **Deploy**
   ```bash
   git add .
   git commit -m "Prepare for Heroku deployment"
   git push heroku main
   ```

6. **Open App**
   ```bash
   heroku open
   ```

## Health Check Endpoint

The backend includes a health check endpoint at `/api/health`:

```bash
curl https://your-backend-url.onrender.com/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "TensorFlow Model Garden API is running"
}
```

## CORS Configuration

The backend supports multiple frontend origins. Set `CORS_ORIGIN` as comma-separated URLs:

```
CORS_ORIGIN=https://your-app.vercel.app,https://your-app-preview.vercel.app
```

## Security Checklist

- [ ] Strong JWT_SECRET generated (64+ characters)
- [ ] MongoDB connection string uses strong password
- [ ] CORS_ORIGIN set to specific frontend URLs (not *)
- [ ] NODE_ENV set to "production"
- [ ] No sensitive data in source code
- [ ] Environment variables set in hosting platform (not in .env files)
- [ ] HTTPS enforced (automatic on Render/Heroku)

## Performance Optimization

The backend includes:
- Gzip compression for all responses
- MongoDB connection pooling
- Efficient database queries with indexes
- Error handling and logging

## Monitoring and Logs

### Render
- View logs in Render dashboard → Your Service → Logs
- Set up log drains for external monitoring (optional)

### Heroku
```bash
heroku logs --tail
```

## Troubleshooting

### Database Connection Issues
- Verify MongoDB Atlas connection string is correct
- Check MongoDB Atlas network access allows Render/Heroku IPs
- Test connection string locally first

### CORS Errors
- Ensure CORS_ORIGIN includes your frontend URL
- Check for trailing slashes (should match exactly)
- Verify frontend is making requests to correct backend URL

### 502 Bad Gateway
- Check if service is running: visit `/api/health`
- Review logs for startup errors
- Verify all environment variables are set
- Check if MongoDB is accessible

### JWT Token Issues
- Ensure JWT_SECRET is set and matches across deployments
- Check token expiration time
- Verify frontend is sending token in Authorization header

## Scaling

### Render
- Upgrade instance type in service settings
- Enable autoscaling (paid plans)
- Add Redis for session management (optional)

### Heroku
```bash
heroku ps:scale web=2  # Scale to 2 dynos
```

## Database Backups

- MongoDB Atlas provides automatic backups
- Configure backup schedule in Atlas dashboard
- Test restore process periodically

## Cost Optimization

### Free Tier Limitations
- **Render Free**: Spins down after 15 minutes of inactivity (cold starts)
- **Heroku Free**: Deprecated (use Render or paid plan)

### Recommendations
- Start with Render free tier for testing
- Upgrade to Starter ($7/month) for production
- Monitor usage and scale as needed
