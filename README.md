# Core.AI — Learning & Qualification Compliance Assistant

Core.AI is a full-stack learning and qualification compliance assistant that helps organizations manage employee training, track certifications, and ensure regulatory compliance. The application provides an intuitive dashboard for administrators and learners to monitor progress, assign courses, and generate compliance reports.

## Prerequisites

- **Node.js** 20 or later

## Setup

Install dependencies for both the backend and frontend:

```bash
cd backend && npm install
```

```bash
cd frontend && npm install
```

## Running

### Backend

Start the backend development server on port **3001**:

```bash
cd backend
npm run dev
```

The API will be available at `http://localhost:3001`.

### Frontend

Start the frontend development server on port **5173**:

```bash
cd frontend
npm run dev
```

The application will be available at `http://localhost:5173`.

## Build

To create a production build, compile the frontend and copy the output into the backend's static directory:

```bash
cd frontend && npm run build
```

Then copy the `dist/` folder to `backend/public/`.

## License

This project is **private and proprietary**. All rights reserved. Unauthorized copying, distribution, or modification of this software is strictly prohibited.
