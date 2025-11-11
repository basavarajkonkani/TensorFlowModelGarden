#!/bin/bash

# TensorFlow Model Garden Deployment Checklist Script
# This script helps verify your deployment readiness

echo "=========================================="
echo "TensorFlow Model Garden Deployment Checker"
echo "=========================================="
echo ""

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check functions
check_pass() {
    echo -e "${GREEN}✓${NC} $1"
}

check_fail() {
    echo -e "${RED}✗${NC} $1"
}

check_warn() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Check Node.js version
echo "Checking prerequisites..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    check_pass "Node.js installed: $NODE_VERSION"
else
    check_fail "Node.js not found. Please install Node.js 18+"
    exit 1
fi

# Check npm
if command -v npm &> /dev/null; then
    NPM_VERSION=$(npm -v)
    check_pass "npm installed: $NPM_VERSION"
else
    check_fail "npm not found"
    exit 1
fi

echo ""
echo "Checking frontend..."

# Check frontend dependencies
if [ -d "frontend/node_modules" ]; then
    check_pass "Frontend dependencies installed"
else
    check_warn "Frontend dependencies not installed. Run: cd frontend && npm install"
fi

# Check frontend .env
if [ -f "frontend/.env" ] || [ -f "frontend/.env.production" ]; then
    check_pass "Frontend environment file exists"
else
    check_warn "Frontend .env file not found. Copy from .env.example"
fi

# Check frontend build
echo ""
echo "Testing frontend build..."
cd frontend
if npm run build > /dev/null 2>&1; then
    check_pass "Frontend builds successfully"
else
    check_fail "Frontend build failed. Run 'npm run build' to see errors"
fi
cd ..

echo ""
echo "Checking backend..."

# Check backend dependencies
if [ -d "backend/node_modules" ]; then
    check_pass "Backend dependencies installed"
else
    check_warn "Backend dependencies not installed. Run: cd backend && npm install"
fi

# Check backend .env
if [ -f "backend/.env" ] || [ -f "backend/.env.production" ]; then
    check_pass "Backend environment file exists"
else
    check_warn "Backend .env file not found. Copy from .env.example"
fi

# Check for required files
echo ""
echo "Checking deployment configuration files..."

if [ -f "frontend/vercel.json" ]; then
    check_pass "Frontend vercel.json exists"
else
    check_fail "Frontend vercel.json not found"
fi

if [ -f "backend/Procfile" ]; then
    check_pass "Backend Procfile exists"
else
    check_fail "Backend Procfile not found"
fi

if [ -f "frontend/DEPLOYMENT.md" ]; then
    check_pass "Frontend deployment guide exists"
else
    check_warn "Frontend deployment guide not found"
fi

if [ -f "backend/DEPLOYMENT.md" ]; then
    check_pass "Backend deployment guide exists"
else
    check_warn "Backend deployment guide not found"
fi

if [ -f "backend/MONGODB_ATLAS_SETUP.md" ]; then
    check_pass "MongoDB Atlas setup guide exists"
else
    check_warn "MongoDB Atlas setup guide not found"
fi

if [ -f "DEPLOYMENT_VERIFICATION.md" ]; then
    check_pass "Deployment verification guide exists"
else
    check_warn "Deployment verification guide not found"
fi

echo ""
echo "=========================================="
echo "Deployment Readiness Summary"
echo "=========================================="
echo ""
echo "Next steps:"
echo "1. Set up MongoDB Atlas (see backend/MONGODB_ATLAS_SETUP.md)"
echo "2. Deploy backend to Render (see backend/DEPLOYMENT.md)"
echo "3. Deploy frontend to Vercel (see frontend/DEPLOYMENT.md)"
echo "4. Verify deployment (see DEPLOYMENT_VERIFICATION.md)"
echo ""
echo "For detailed instructions, see the deployment guides in:"
echo "  - frontend/DEPLOYMENT.md"
echo "  - backend/DEPLOYMENT.md"
echo "  - backend/MONGODB_ATLAS_SETUP.md"
echo "  - DEPLOYMENT_VERIFICATION.md"
echo ""
