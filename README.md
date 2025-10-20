# BabyLog - Baby Care & Maternal Health Tracker

## Description
A comprehensive web application designed to help parents track their baby's daily activities, growth milestones, and maternal health. The app provides an intuitive interface for logging feeding sessions, sleep patterns, diaper changes, and growth measurements while offering AI-powered assistance for parenting guidance.

## Tech Stack
- **Frontend**: Next.js 15, React 19, Bootstrap 5
- **Backend**: Node.js, Next.js API Routes
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js with Google OAuth
-**Charts**: Recharts for growth visualization
- **AI Integration**: Google Generative AI (Gemini)
- **Styling**: Bootstrap 5, Tailwind CSS utilities

## Features
- ✅ **User Authentication & Authorization**
  - Google OAuth integration
  - Role-based access (Mother, Family Members)
  - Secure session management

- ✅ **Baby Profile Management**
  - Create and manage multiple baby profiles
  - Track birth information and current stats
  - Age calculation and milestone tracking

- ✅ **Activity Tracking**
  - Feeding sessions (bottle, breastfeeding, solid food)
  - Sleep monitoring with duration and quality
  - Diaper change logging
  - Custom activity notes

- ✅ **Growth Monitoring**
  - Weight and height tracking
  - Growth charts and visualizations
  - Milestone recording

- ✅ **Maternal Health**
  - Health tracking for mothers
  - Recovery monitoring
  - Health metrics dashboard

- ✅ **Family Management**
  - Multi-user family accounts
  - Shared baby care responsibilities
  - Family member permissions

- ✅ **AI Assistant**
  - Parenting guidance and tips
  - Activity recommendations
  - Q&A support powered by Gemini AI

- ✅ **Analytics & Insights**
  - Daily activity summaries
  - Growth trend analysis
  - Sleep pattern insights

## Installation
```bash
# Clone the repository
git clone <repository-url>

# Navigate to the project directory
cd capstone

# Install dependencies
npm install

# Copy environment variables
cp env.local.example .env.local

# Configure your environment variables (see Environment Variables section)
```

## Environment Variables
Create a `.env.local` file in the root directory with the following variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `NEXTAUTH_SECRET` | Secret key for NextAuth.js sessions | Yes |
| `NEXTAUTH_URL` | Base URL for authentication callbacks | Yes |
| `GOOGLE_CLIENT_ID` | Google OAuth client ID | Yes |
| `GOOGLE_CLIENT_SECRET` | Google OAuth client secret | Yes |
| `MONGODB_URI` | MongoDB connection string | Yes |
| `GEMINI_API_KEY` | Google Gemini AI API key | Yes |
| `NODE_ENV` | Environment (development/production) | Yes |

## Running the App
```bash
# Development mode with Turbopack
npm run dev

# Production build
npm run build
npm start

# Linting
npm run lint
```

The application will be available at `http://localhost:3000`

## Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run dummy tests
npm run test:dummy
```

## Project Structure
```
src/
├── app/                    # Next.js 13+ App Router
│   ├── api/               # API routes
│   ├── baby-care/         # Activity tracking pages
│   ├── growth/            # Growth monitoring
│   ├── maternal-health/   # Maternal health tracking
│   ├── family/            # Family management
│   └── ai-assistant/      # AI-powered assistance
├── components/            # Reusable React components
├── lib/                   # Business logic
│   ├── controllers/       # Application controllers
│   ├── dao/              # Data access objects
│   ├── models/           # Data models
│   └── database/         # Database configuration
└── styles/               # Global styles
```

## Key Features by Page
- **Home**: Overview dashboard with today's activities and quick stats
- **Baby Care**: Log feeding, sleep, and diaper activities
- **Growth**: Track weight, height, and growth milestones
- **Maternal Health**: Monitor maternal recovery and health metrics
- **Family**: Manage family members and permissions
- **AI Assistant**: Get parenting guidance and recommendations

## Deployment
The application is configured for automatic deployment to Vercel:
1. Push changes to the main branch
2. Vercel will automatically build and deploy
3. Configure environment variables in Vercel dashboard

## Contributing
1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Testing Strategy
- Unit tests for controllers and data access layers
- Component testing for React components
- API endpoint testing
- Authentication and authorization testing

## License
This is a capstone project - check with the educational institution for specific licensing terms.