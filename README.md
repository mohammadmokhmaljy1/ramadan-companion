# Ramadan Companion

A web application built with React and TypeScript to provide a helpful companion experience during Ramadan.

## Getting Started

### Install dependencies

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

### Enable Mock API

The app uses the real API by default. To enable mock API responses during local development:

1. Set `VITE_ENABLE_MOCKS=true` in your `.env.local` file.
2. Restart the development server.
3. Sign in using the mock account:
   - Email: `user@test.com`
   - Password: `Test1234`

To use the real API again, set `VITE_ENABLE_MOCKS=false` and restart the server.

Mock Service Worker (MSW) intercepts API requests and provides mock responses locally.
