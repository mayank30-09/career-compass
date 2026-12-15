# Career Compass

Career Compass provides a profile-based interface for requesting career recommendations from an Express API.

## Implemented components

- React interface for entering candidate information and viewing recommendations.
- Express endpoints for health checks and recommendation requests.
- Server-side integration with the Gemini API.

## Structure

~~~text
frontend/   React and Vite client
backend/    Express API
~~~

## Setup

Install Node.js and npm. Install dependencies in each application.

~~~sh
cd backend
npm install
npm start
~~~

In a second terminal run the client.

~~~sh
cd frontend
npm install
npm run dev
~~~

Set GEMINI_API_KEY in the backend environment before using the external recommendation service. GEMINI_MODEL, PORT and VITE_API_BASE_URL can be configured as needed. See the example environment files.

## API

The backend exposes GET /api/health and POST /api/recommendations. The latter accepts a candidate profile and returns recommendation data.

## Validation

~~~sh
cd frontend
npm run build
~~~

## Status and limitations

The recommendation flow depends on external service access. No live API call was made during migration. The original guide is retained in [PROJECT_GUIDE.md](PROJECT_GUIDE.md).
