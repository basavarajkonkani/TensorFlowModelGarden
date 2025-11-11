# MongoDB Atlas Setup Guide

MongoDB Atlas is a fully-managed cloud database service for MongoDB. This guide walks you through setting up a database for the TensorFlow Model Garden application.

## Step 1: Create MongoDB Atlas Account

1. Go to https://www.mongodb.com/cloud/atlas/register
2. Sign up with email or Google account
3. Verify your email address
4. Complete the welcome survey (optional)

## Step 2: Create a Cluster

1. **Choose Deployment Type**
   - Click "Build a Database"
   - Select "Shared" (Free tier - M0)
   - This provides 512MB storage, perfect for development

2. **Configure Cluster**
   - **Cloud Provider**: AWS, Google Cloud, or Azure (choose based on your backend hosting)
   - **Region**: Select region closest to your backend server
     - If using Render: Choose same region as your Render service
     - Recommended: `us-east-1` (AWS) or `us-central1` (GCP)
   - **Cluster Tier**: M0 Sandbox (Free)
   - **Cluster Name**: `TensorFlowModelGarden` (or your preferred name)

3. **Click "Create Cluster"**
   - Cluster creation takes 3-5 minutes

## Step 3: Create Database User

1. **Security Quickstart** will appear automatically
2. **Authentication Method**: Username and Password
3. **Create User**:
   - Username: `tfgarden-admin` (or your preferred username)
   - Password: Click "Autogenerate Secure Password" or create your own
   - **IMPORTANT**: Save this password securely - you'll need it for the connection string
4. Click "Create User"

## Step 4: Configure Network Access

1. **Add IP Address**
   - Option 1 (Development): Click "Add My Current IP Address"
   - Option 2 (Production): Click "Allow Access from Anywhere" (0.0.0.0/0)
     - This is required for Render/Heroku as they use dynamic IPs
     - MongoDB Atlas has built-in security, so this is safe
   - Add description: "Backend Server Access"

2. Click "Finish and Close"

## Step 5: Get Connection String

1. **Navigate to Database**
   - Click "Database" in left sidebar
   - Your cluster should show as "Active"

2. **Connect to Cluster**
   - Click "Connect" button on your cluster
   - Select "Connect your application"

3. **Copy Connection String**
   - Driver: Node.js
   - Version: 5.5 or later
   - Copy the connection string (looks like):
     ```
     mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
     ```

4. **Modify Connection String**
   - Replace `<username>` with your database username
   - Replace `<password>` with your database password
   - Add database name after `.net/`: 
     ```
     mongodb+srv://tfgarden-admin:yourpassword@cluster0.xxxxx.mongodb.net/tensorflow-model-garden?retryWrites=true&w=majority
     ```

## Step 6: Create Database and Collections

MongoDB will automatically create the database and collections when your application first connects and inserts data. However, you can create them manually:

1. **Browse Collections**
   - Click "Browse Collections" on your cluster
   - Click "Add My Own Data"

2. **Create Database**
   - Database name: `tensorflow-model-garden`
   - Collection name: `models`
   - Click "Create"

3. **Add Additional Collections** (optional)
   - Click "Create Collection"
   - Collection name: `users`
   - Click "Create"

## Step 7: Configure Indexes (Recommended)

Indexes improve query performance. Create these indexes for optimal performance:

1. **Navigate to Collections**
   - Click "Browse Collections"
   - Select `models` collection

2. **Create Indexes**
   - Click "Indexes" tab
   - Click "Create Index"

3. **Text Search Index**
   ```json
   {
     "name": 1,
     "description": 1,
     "tags": 1
   }
   ```
   - Index Type: Text
   - Click "Review" → "Create Index"

4. **Category Index**
   ```json
   {
     "category": 1
   }
   ```
   - Click "Review" → "Create Index"

5. **Email Index (users collection)**
   - Navigate to `users` collection
   - Create index:
   ```json
   {
     "email": 1
   }
   ```
   - Options: Check "Unique"
   - Click "Review" → "Create Index"

## Step 8: Set Environment Variable

1. **Copy your connection string** from Step 5
2. **Add to your backend environment variables**:

   **For Render:**
   - Go to your service → Environment tab
   - Add variable: `MONGODB_URI`
   - Value: Your connection string
   - Click "Save Changes"

   **For Heroku:**
   ```bash
   heroku config:set MONGODB_URI="your-connection-string"
   ```

   **For Local Development:**
   - Update `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tensorflow-model-garden?retryWrites=true&w=majority
   ```

## Step 9: Test Connection

1. **Start your backend server**
   ```bash
   cd backend
   npm start
   ```

2. **Check logs for successful connection**
   - You should see: "MongoDB Connected: cluster0.xxxxx.mongodb.net"

3. **Test health endpoint**
   ```bash
   curl http://localhost:5000/api/health
   ```

## Security Best Practices

### 1. Strong Password
- Use a strong, unique password for database user
- Minimum 16 characters with mix of letters, numbers, symbols
- Don't use the same password as your MongoDB Atlas account

### 2. Network Access
- For production, use "Allow Access from Anywhere" (0.0.0.0/0)
- MongoDB Atlas has authentication, so this is secure
- Alternatively, add specific IP ranges if your hosting provider supports it

### 3. Connection String Security
- Never commit connection strings to Git
- Use environment variables
- Rotate passwords periodically (every 90 days)

### 4. Database User Permissions
- Use principle of least privilege
- Create separate users for different environments (dev, staging, prod)
- Grant only necessary permissions (readWrite on specific database)

## Monitoring and Alerts

### Set Up Alerts

1. **Navigate to Alerts**
   - Click "Alerts" in left sidebar
   - Click "Add Alert"

2. **Recommended Alerts**
   - **Connections**: Alert when connections > 80% of limit
   - **Disk Space**: Alert when disk usage > 75%
   - **Query Performance**: Alert on slow queries (> 100ms)

3. **Configure Notification**
   - Add email or Slack integration
   - Set alert frequency

### View Metrics

1. **Navigate to Metrics**
   - Click "Metrics" tab on your cluster
   - View real-time metrics:
     - Operations per second
     - Network traffic
     - Connections
     - Query performance

## Backup Configuration

MongoDB Atlas provides automatic backups on paid tiers. For free tier:

1. **Manual Backup** (Free Tier)
   - Use `mongodump` to create backups locally
   - Schedule regular exports

2. **Upgrade for Automatic Backups** (Recommended for Production)
   - Upgrade to M10+ cluster ($0.08/hour)
   - Automatic continuous backups
   - Point-in-time recovery
   - Backup retention policies

## Troubleshooting

### Connection Timeout
- **Issue**: Application can't connect to database
- **Solutions**:
  - Verify IP address is whitelisted (0.0.0.0/0 for Render/Heroku)
  - Check connection string format
  - Ensure username/password are correct
  - Verify cluster is active (not paused)

### Authentication Failed
- **Issue**: "Authentication failed" error
- **Solutions**:
  - Verify username and password in connection string
  - Check for special characters in password (URL encode them)
  - Ensure database user has correct permissions

### Database Not Found
- **Issue**: Database doesn't exist
- **Solutions**:
  - MongoDB creates database on first write operation
  - Ensure database name is in connection string
  - Try inserting a document to trigger creation

### Slow Queries
- **Issue**: Application is slow
- **Solutions**:
  - Create indexes on frequently queried fields
  - Use MongoDB Atlas Performance Advisor
  - Review query patterns in Profiler
  - Consider upgrading cluster tier

## Scaling

### When to Upgrade

Upgrade from free tier (M0) when:
- Storage exceeds 512MB
- Need more than 100 connections
- Require automatic backups
- Need better performance
- Want advanced monitoring

### Upgrade Process

1. Click "Modify" on your cluster
2. Select new tier (M10, M20, M30, etc.)
3. Review pricing
4. Click "Apply Changes"
5. Cluster will upgrade with zero downtime

## Cost Optimization

### Free Tier Limits
- 512MB storage
- Shared RAM
- Shared vCPU
- No backups
- Perfect for development and small projects

### Paid Tier Pricing
- **M10**: ~$57/month (2GB RAM, 10GB storage)
- **M20**: ~$116/month (4GB RAM, 20GB storage)
- **M30**: ~$232/month (8GB RAM, 40GB storage)

### Tips to Reduce Costs
- Start with free tier for development
- Use connection pooling to reduce connections
- Implement efficient queries with indexes
- Archive old data to reduce storage
- Monitor usage and scale appropriately

## Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [Connection String Format](https://docs.mongodb.com/manual/reference/connection-string/)
- [Security Checklist](https://docs.atlas.mongodb.com/security-checklist/)
- [Performance Best Practices](https://docs.atlas.mongodb.com/performance-advisor/)
- [MongoDB University](https://university.mongodb.com/) - Free courses

## Support

- **Community Forums**: https://www.mongodb.com/community/forums
- **Stack Overflow**: Tag questions with `mongodb` and `mongodb-atlas`
- **Atlas Support**: Available in Atlas dashboard (paid tiers get priority support)
