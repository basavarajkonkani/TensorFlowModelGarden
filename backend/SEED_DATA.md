# Database Seed Script Documentation

## Overview

The seed script populates the MongoDB database with sample TensorFlow models and test user accounts for development and testing purposes.

## What Gets Seeded

### Models (12 total)

The script adds 12 sample TensorFlow models across three categories:

**Official Models (5):**
- ResNet50 - Deep residual network for image classification (demo available)
- MobileNetV2 - Lightweight model for mobile devices (demo available)
- BERT Base - Transformer for NLP tasks
- EfficientNet-B0 - Efficient CNN with scaled architecture (demo available)
- Inception V3 - Factorized convolution network (demo available)
- Universal Sentence Encoder - Text embedding model

**Research Models (4):**
- Mask R-CNN - Instance segmentation model
- DeepLab V3+ - Semantic segmentation with atrous convolution
- StyleGAN2 - High-quality image synthesis GAN
- ViT (Vision Transformer) - Transformer-based image classifier

**Community Models (3):**
- YOLOv4 - Real-time object detection
- GPT-2 Small - Text generation transformer

Each model includes:
- Name, category, and description
- Framework version (TensorFlow 2.13-2.15)
- Relevant tags for search
- Links to GitHub repositories and research papers
- Demo availability flag
- Architecture images (where applicable)

### Users (2 total)

**Admin User:**
- Email: `admin@tfgarden.com`
- Password: `Admin123!`
- Role: admin
- Can add/edit/delete models

**Test User:**
- Email: `test@example.com`
- Password: `Test123!`
- Role: user
- Can browse models and manage favorites

## Prerequisites

Before running the seed script, ensure:

1. MongoDB is running (local or Atlas)
2. Environment variables are configured in `.env` file
3. Required dependencies are installed

## How to Run the Seed Script

### Method 1: Using npm script (Recommended)

```bash
cd backend
npm run seed
```

### Method 2: Direct execution

```bash
cd backend
node scripts/seed.js
```

## Expected Output

When the script runs successfully, you'll see:

```
🌱 Starting database seeding...

🗑️  Clearing existing data...
✅ Existing data cleared

📦 Inserting sample models...
✅ Inserted 12 models

👤 Creating users...
✅ Admin user created: admin@tfgarden.com
✅ Test user created: test@example.com

📊 Seeding Summary:
==================
Models: 12
  - Official: 6
  - Research: 4
  - Community: 2
  - Demo Available: 4

Users: 2
  - Admin: admin@tfgarden.com (password: Admin123!)
  - Test User: test@example.com (password: Test123!)

✨ Database seeding completed successfully!
```

## Important Notes

### ⚠️ Warning: Data Deletion

The seed script **clears all existing data** before inserting new records. This includes:
- All models in the `models` collection
- All users in the `users` collection

**Do not run this script on a production database!**

### Password Security

The seed script uses plain text passwords that are automatically hashed by the User model's pre-save hook. The passwords shown in the output are for development/testing purposes only.

### Database Connection

The script uses the same database connection configuration as the main application (`backend/config/db.js`). Ensure your `MONGODB_URI` environment variable is set correctly.

## Testing the Seeded Data

After running the seed script, you can:

1. **Test Authentication:**
   - Login as admin: `admin@tfgarden.com` / `Admin123!`
   - Login as test user: `test@example.com` / `Test123!`

2. **Browse Models:**
   - Visit the Model Explorer page
   - Filter by category (official, research, community)
   - Search by name or tags

3. **Test Admin Features:**
   - Login as admin
   - Access the Admin Dashboard
   - Add new models

4. **Test Demos:**
   - View models with `demo_available: true`
   - Try running demos (ResNet50, MobileNetV2, EfficientNet-B0, Inception V3)

5. **Test Favorites:**
   - Login as any user
   - Add models to favorites
   - View favorites in dashboard

## Customizing Seed Data

To modify the seed data, edit `backend/scripts/seed.js`:

### Adding More Models

Add new model objects to the `sampleModels` array:

```javascript
{
  name: 'Your Model Name',
  category: 'official', // or 'research', 'community'
  description: 'Model description',
  framework: 'TensorFlow 2.15',
  tags: ['tag1', 'tag2'],
  github_url: 'https://github.com/...',
  paper_link: 'https://arxiv.org/...',
  demo_available: false,
  architecture_image: null,
  added_by: 'admin'
}
```

### Changing User Credentials

Modify the `adminUser` or `testUser` objects:

```javascript
const adminUser = {
  email: 'your-admin@example.com',
  password: 'YourPassword123!',
  name: 'Your Name',
  role: 'admin',
  favorites: []
};
```

### Adding More Users

Create additional user objects and add them to the seeding process:

```javascript
const anotherUser = await User.create({
  email: 'another@example.com',
  password: 'Password123!',
  name: 'Another User',
  role: 'user'
});
```

## Troubleshooting

### Connection Errors

If you see MongoDB connection errors:
- Verify `MONGODB_URI` in `.env` file
- Check if MongoDB is running
- For Atlas: verify network access and credentials

### Duplicate Key Errors

If you see duplicate key errors:
- The script should clear existing data first
- Manually clear collections if needed:
  ```javascript
  db.models.deleteMany({})
  db.users.deleteMany({})
  ```

### Validation Errors

If models fail to insert:
- Check that all required fields are present
- Verify enum values (category must be 'official', 'research', or 'community')
- Ensure email format is valid for users

## Re-running the Script

You can safely re-run the seed script multiple times. Each run will:
1. Clear all existing data
2. Insert fresh seed data
3. Reset user accounts to default passwords

This is useful for:
- Resetting development database
- Testing with clean data
- Recovering from data corruption

## Production Considerations

**Never run this script in production!**

For production environments:
- Use database migrations instead
- Import data through admin interface
- Maintain proper backups before any data operations
- Use secure password generation for admin accounts

## Related Files

- `backend/scripts/seed.js` - Main seed script
- `backend/models/Model.js` - Model schema definition
- `backend/models/User.js` - User schema with password hashing
- `backend/config/db.js` - Database connection configuration
- `backend/.env` - Environment variables (not in version control)
