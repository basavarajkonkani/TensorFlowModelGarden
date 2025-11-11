# Design Document

## Overview

The TensorFlow Model Garden Web platform is a full-stack web application built with React.js frontend, Node.js/Express backend, and MongoDB database. The architecture follows a modern three-tier pattern with clear separation between presentation, business logic, and data layers. The platform integrates TensorFlow.js for client-side model inference and provides an AI-powered chatbot for user assistance.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        A[React SPA]
        B[TensorFlow.js Runtime]
        C[AI Assistant UI]
    end
    
    subgraph "API Layer"
        D[Express.js API Gateway]
        E[JWT Auth Middleware]
        F[CORS Handler]
    end
    
    subgraph "Data Layer"
        G[MongoDB Atlas]
        H[Model Repository]
        I[User Collection]
    end
    
    A -->|REST API| D
    B -->|Load Models| A
    C -->|Chat Queries| D
    D --> E
    E --> F
    F --> G
    G --> H
    G --> I
```

### Technology Stack

**Frontend:**
- React.js 18+ with functional components and hooks
- Tailwind CSS for utility-first styling
- Framer Motion for animations
- Axios for HTTP requests
- React Router for navigation
- TensorFlow.js for model inference

**Backend:**
- Node.js 18+ runtime
- Express.js 4+ web framework
- Mongoose ODM for MongoDB
- JWT for authentication
- bcrypt for password hashing
- CORS middleware
- dotenv for configuration

**Database:**
- MongoDB Atlas (cloud) or local MongoDB
- Collections: models, users

**Deployment:**
- Frontend: Vercel
- Backend: Render or Heroku
- Database: MongoDB Atlas

## Components and Interfaces

### Frontend Component Structure

```
src/
├── components/
│   ├── common/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── SearchBar.jsx
│   │   └── LoadingSpinner.jsx
│   ├── models/
│   │   ├── ModelCard.jsx
│   │   ├── ModelGrid.jsx
│   │   ├── ModelFilters.jsx
│   │   └── ModelDemo.jsx
│   └── ai/
│       └── AIAssistant.jsx
├── pages/
│   ├── HomePage.jsx
│   ├── ModelExplorerPage.jsx
│   ├── ModelDetailPage.jsx
│   ├── LoginPage.jsx
│   ├── SignupPage.jsx
│   └── DashboardPage.jsx
├── services/
│   ├── api.js
│   ├── auth.js
│   └── tensorflow.js
├── context/
│   └── AuthContext.jsx
├── utils/
│   ├── constants.js
│   └── helpers.js
└── App.jsx
```

### Backend API Structure

```
server/
├── controllers/
│   ├── modelController.js
│   ├── authController.js
│   └── favoriteController.js
├── models/
│   ├── Model.js
│   └── User.js
├── routes/
│   ├── modelRoutes.js
│   ├── authRoutes.js
│   └── favoriteRoutes.js
├── middleware/
│   ├── authMiddleware.js
│   └── adminMiddleware.js
├── config/
│   └── db.js
└── server.js
```

### API Endpoints

**Public Endpoints:**
- `GET /api/models` - Retrieve all models with optional filters (category, search)
- `GET /api/models/:id` - Retrieve single model details
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Authenticate user and return JWT

**Protected Endpoints (Require JWT):**
- `GET /api/favorites` - Get user's favorite models
- `POST /api/favorites/:modelId` - Add model to favorites
- `DELETE /api/favorites/:modelId` - Remove model from favorites

**Admin Endpoints (Require JWT + Admin Role):**
- `POST /api/admin/models` - Add new model
- `PUT /api/admin/models/:id` - Update existing model
- `DELETE /api/admin/models/:id` - Delete model

## Data Models

### Model Schema

```javascript
{
  name: String (required, unique),
  category: String (required, enum: ['official', 'research', 'community']),
  description: String (required),
  framework: String (required, e.g., "TensorFlow 2.15"),
  tags: [String] (indexed for search),
  github_url: String,
  paper_link: String,
  tensorboard_url: String,
  demo_available: Boolean (default: false),
  architecture_image: String (URL),
  added_by: String (default: 'admin'),
  created_at: Date (default: Date.now),
  updated_at: Date
}
```

### User Schema

```javascript
{
  email: String (required, unique, lowercase),
  password: String (required, hashed),
  name: String,
  role: String (enum: ['user', 'admin'], default: 'user'),
  favorites: [ObjectId] (references Model),
  created_at: Date (default: Date.now)
}
```

## Key Features Implementation

### 1. Model Browsing and Search

**Component Flow:**
1. ModelExplorerPage renders ModelFilters and ModelGrid
2. User interactions update filter/search state
3. API call to `/api/models?category=X&search=Y`
4. ModelGrid receives data and renders ModelCard components with Framer Motion animations

**Search Implementation:**
- Backend uses MongoDB text index on name, tags, and description fields
- Query: `Model.find({ $text: { $search: searchTerm }, category: filterCategory })`

### 2. Authentication Flow

**Registration:**
1. User submits email/password via SignupPage
2. Frontend validates input and calls `POST /api/auth/register`
3. Backend hashes password with bcrypt (10 rounds)
4. Creates user document in MongoDB
5. Returns success message

**Login:**
1. User submits credentials via LoginPage
2. Frontend calls `POST /api/auth/login`
3. Backend validates credentials and generates JWT (24h expiration)
4. Frontend stores JWT in localStorage
5. AuthContext updates global auth state
6. User redirected to dashboard

**Protected Routes:**
- authMiddleware extracts JWT from Authorization header
- Verifies token and attaches user object to request
- Routes check user.role for admin access

### 3. TensorFlow.js Demo Interface

**Implementation:**
1. ModelDetailPage checks model.demo_available flag
2. If true, renders ModelDemo component
3. ModelDemo loads TensorFlow.js model from CDN or local storage
4. Provides input interface (file upload for images, text area for NLP)
5. On user input, runs inference: `model.predict(preprocessedInput)`
6. Displays results with confidence scores

**Example Models:**
- ResNet50 for image classification
- MobileNet for lightweight image recognition
- Universal Sentence Encoder for text embeddings

### 4. AI Assistant Integration

**Architecture:**
- AIAssistant component with chat interface
- Maintains conversation history in component state
- Sends queries to backend endpoint `/api/ai/chat`
- Backend integrates with AI service (OpenAI API or similar)
- System prompt includes TensorFlow model knowledge base
- Returns formatted responses with model suggestions and code snippets

**Capabilities:**
- Model comparison ("What's the difference between ResNet and MobileNet?")
- Recommendations ("Show me small NLP models under 10MB")
- Integration help ("How do I use BERT in Python?")

### 5. Favorites Management

**Flow:**
1. Authenticated user clicks "Add to Favorites" on ModelDetailPage
2. Frontend calls `POST /api/favorites/:modelId` with JWT
3. Backend adds model ObjectId to user.favorites array
4. Returns updated favorites list
5. UI updates button to "Remove from Favorites"
6. Dashboard displays all favorited models by populating user.favorites

## UI/UX Design System

### Color Palette

```css
/* Dark Theme */
--bg-primary: #000000
--bg-secondary: #0a0a0a
--bg-card: #1a1a1a
--text-primary: #ffffff
--text-secondary: #a0a0a0
--accent-pink: #ff006e
--accent-pink-hover: #ff1a7f
--border-color: #2a2a2a
```

### Typography

- Font Family: Inter or Poppins
- Headings: 600-700 weight
- Body: 400 weight
- Code: Monospace (Fira Code or JetBrains Mono)

### Component Patterns

**Model Card:**
- Dark background (#1a1a1a)
- Rounded corners (8px)
- Hover effect: scale(1.02) + pink border
- Framer Motion: fadeIn + slideUp animation
- Shadow on hover

**Buttons:**
- Primary: Pink background, white text
- Secondary: Transparent with pink border
- Hover: Brightness increase + scale(1.05)

**Navigation:**
- Fixed top navbar with blur background
- Logo on left, nav links center, auth buttons right
- Mobile: Hamburger menu

### Responsive Breakpoints

- Mobile: < 640px
- Tablet: 640px - 1024px
- Desktop: > 1024px

### Animations

**Page Transitions:**
- Fade in: 300ms ease-in-out
- Slide up: 400ms ease-out

**Model Cards:**
- Stagger children: 50ms delay between cards
- Initial: opacity 0, y: 20
- Animate: opacity 1, y: 0

**Loading States:**
- Skeleton screens for model grids
- Spinner for API calls
- Progress bar for model loading

## Error Handling

### Frontend Error Handling

**API Errors:**
- Axios interceptor catches all API errors
- Display toast notifications for user-facing errors
- Log detailed errors to console in development
- Retry logic for network failures (max 3 attempts)

**Form Validation:**
- Client-side validation before API calls
- Display inline error messages
- Disable submit button during processing

### Backend Error Handling

**Error Response Format:**
```javascript
{
  success: false,
  error: {
    message: "User-friendly error message",
    code: "ERROR_CODE",
    details: {} // Optional additional info
  }
}
```

**Error Types:**
- 400: Bad Request (validation errors)
- 401: Unauthorized (invalid/missing JWT)
- 403: Forbidden (insufficient permissions)
- 404: Not Found (resource doesn't exist)
- 500: Internal Server Error (unexpected errors)

**Error Middleware:**
- Global error handler catches all unhandled errors
- Logs errors with stack traces
- Returns sanitized error responses to client
- Never exposes sensitive information

## Testing Strategy

### Frontend Testing

**Unit Tests:**
- Test utility functions in isolation
- Test component rendering with React Testing Library
- Mock API calls with MSW (Mock Service Worker)

**Integration Tests:**
- Test user flows (login → browse → favorite)
- Test form submissions and validations
- Test routing and navigation

**E2E Tests (Optional):**
- Cypress or Playwright for critical paths
- Test complete user journeys

### Backend Testing

**Unit Tests:**
- Test controller functions with mocked models
- Test middleware (auth, error handling)
- Test utility functions

**Integration Tests:**
- Test API endpoints with test database
- Test authentication flows
- Test database operations

**API Tests:**
- Use Supertest for HTTP assertions
- Test all endpoints with various inputs
- Test error scenarios

### Testing Tools

- Jest for unit tests
- React Testing Library for component tests
- Supertest for API tests
- MongoDB Memory Server for test database

## Security Considerations

### Authentication Security

- Passwords hashed with bcrypt (10+ rounds)
- JWT tokens with short expiration (24h)
- Refresh token mechanism (optional enhancement)
- HTTP-only cookies for token storage (alternative to localStorage)

### API Security

- CORS configured for specific origins
- Rate limiting on authentication endpoints
- Input validation and sanitization
- SQL injection prevention (MongoDB parameterized queries)
- XSS prevention (React escapes by default)

### Data Security

- Environment variables for sensitive data
- No credentials in source code
- HTTPS enforced in production
- Database connection strings secured

### Admin Security

- Role-based access control
- Admin actions logged
- Admin creation restricted (manual database operation)

## Performance Optimization

### Frontend Optimization

- Code splitting with React.lazy()
- Image optimization (WebP format, lazy loading)
- Memoization with React.memo and useMemo
- Debounced search input (300ms delay)
- Virtual scrolling for large model lists (optional)

### Backend Optimization

- Database indexing on frequently queried fields
- Pagination for model lists (default 20 per page)
- Response compression (gzip)
- Caching frequently accessed data (Redis optional)

### TensorFlow.js Optimization

- Model caching in browser storage
- WebGL acceleration enabled
- Lazy loading of models (only when demo accessed)
- Model quantization for smaller file sizes

## Deployment Configuration

### Environment Variables

**Frontend (.env):**
```
REACT_APP_API_URL=https://api.tfgarden.app
REACT_APP_GOOGLE_CLIENT_ID=xxx (optional)
```

**Backend (.env):**
```
PORT=5000
MONGODB_URI=mongodb+srv://...
JWT_SECRET=random_secure_string
JWT_EXPIRE=24h
CORS_ORIGIN=https://tfgarden.web.app
NODE_ENV=production
```

### Deployment Steps

**Frontend (Vercel):**
1. Connect GitHub repository
2. Configure build command: `npm run build`
3. Set environment variables
4. Deploy with automatic HTTPS

**Backend (Render/Heroku):**
1. Connect GitHub repository
2. Configure start command: `npm start`
3. Set environment variables
4. Enable automatic deployments

**Database (MongoDB Atlas):**
1. Create cluster
2. Configure network access (allow backend IP)
3. Create database user
4. Get connection string

## Future Enhancements

- Model comparison tool (side-by-side)
- User model uploads (community contributions)
- Model performance benchmarks
- Integration with Google Colab
- Model training tutorials
- Email notifications for new models
- Social features (comments, ratings)
- Advanced search with filters (size, accuracy, speed)
