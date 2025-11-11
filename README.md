# TensorFlow Model Garden Web

An interactive web platform for discovering, exploring, and interacting with TensorFlow models from official, research, and community sources.

## Project Structure

```
TensorFlowModelGarden/
├── frontend/          # React + Vite frontend application
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── utils/
│   └── package.json
├── backend/           # Node.js + Express backend API
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── config/
│   └── server.js
└── README.md
```

## Tech Stack

### Frontend
- React 18+
- Vite
- Tailwind CSS
- Framer Motion
- TensorFlow.js
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcrypt

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation

1. Clone the repository
2. Install frontend dependencies:
   ```bash
   cd frontend
   npm install
   ```

3. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

4. Configure environment variables:
   - Copy `frontend/.env.example` to `frontend/.env`
   - Copy `backend/.env.example` to `backend/.env`
   - Update the values as needed

### Running the Application

1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Start the frontend development server:
   ```bash
   cd frontend
   npm run dev
   ```

3. Open your browser and navigate to `http://localhost:5173`

### Seeding the Database

To populate the database with sample TensorFlow models and test users:

```bash
cd backend
npm run seed
```

This will create:
- 12 sample TensorFlow models (ResNet50, MobileNetV2, BERT, etc.)
- Admin user: `admin@tfgarden.com` / `Admin123!`
- Test user: `test@example.com` / `Test123!`

**⚠️ Warning**: The seed script clears all existing data before inserting new records. Only use this in development!

For detailed information about the seed script, see `backend/SEED_DATA.md`.

## Environment Variables

### Frontend (.env)
- `VITE_API_URL` - Backend API URL (default: http://localhost:5000)

### Backend (.env)
- `PORT` - Server port (default: 5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret key for JWT tokens
- `JWT_EXPIRE` - JWT token expiration time
- `CORS_ORIGIN` - Allowed CORS origin
- `NODE_ENV` - Environment (development/production)
- `OPENAI_API_KEY` - OpenAI API key for AI Assistant (optional)

## Features

- **Model Explorer**: Browse and search TensorFlow models by category and tags
- **Model Details**: View comprehensive information about each model including architecture, papers, and resources
- **Live Demos**: Run TensorFlow.js models directly in your browser
- **User Authentication**: Register and login to save favorite models
- **Favorites**: Save and manage your favorite models
- **Admin Panel**: Add and manage models (admin users only)
- **AI Assistant**: Get help and recommendations from an AI-powered chatbot (requires OpenAI API key)
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## AI Assistant

The AI Assistant feature provides an interactive chatbot to help users understand TensorFlow models, their differences, and use cases. To enable this feature:

1. Sign up for an OpenAI API key at https://platform.openai.com/
2. Add your API key to the backend `.env` file:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```
3. The AI Assistant will appear as a floating button in the bottom-right corner of the application

**Note**: The AI Assistant is optional. The application will work without it, but users will see an error message if they try to use it without a configured API key.

## Deployment

### Production Deployment

This application is designed to be deployed with:
- **Frontend**: Vercel
- **Backend**: Render or Heroku
- **Database**: MongoDB Atlas

### Quick Deployment Guide

1. **Deploy Backend to Render**
   - See `backend/DEPLOYMENT.md` for detailed instructions
   - Set up environment variables in Render dashboard
   - Note your backend URL

2. **Set Up MongoDB Atlas**
   - See `backend/MONGODB_ATLAS_SETUP.md` for step-by-step guide
   - Create cluster and database user
   - Get connection string

3. **Deploy Frontend to Vercel**
   - See `frontend/DEPLOYMENT.md` for detailed instructions
   - Set `VITE_API_URL` to your backend URL
   - Deploy and note your frontend URL

4. **Update CORS**
   - Update backend `CORS_ORIGIN` with your Vercel URL
   - Redeploy backend

5. **Verify Deployment**
   - See `DEPLOYMENT_VERIFICATION.md` for comprehensive testing checklist
   - Test all features end-to-end

### Deployment Documentation

- `frontend/DEPLOYMENT.md` - Frontend deployment guide
- `backend/DEPLOYMENT.md` - Backend deployment guide
- `backend/MONGODB_ATLAS_SETUP.md` - MongoDB Atlas setup guide
- `DEPLOYMENT_VERIFICATION.md` - Deployment verification checklist

### Environment Variables for Production

**Frontend (Vercel)**:
```
VITE_API_URL=https://your-backend.onrender.com
```

**Backend (Render)**:
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/tensorflow-model-garden
JWT_SECRET=<generate-secure-random-string>
JWT_EXPIRE=24h
CORS_ORIGIN=https://your-app.vercel.app
NODE_ENV=production
OPENAI_API_KEY=<your-openai-key>
```

## License

ISC
