# FormBridge

A form builder application that integrates with Airtable, allowing users to create custom forms from existing Airtable tables and collect responses.

## Features

- OAuth authentication with Airtable
- Create forms using existing Airtable tables and fields
- Public form submissions
- Dual storage (Airtable + MongoDB)
- Response management and export (CSV/JSON)
- Real-time webhook synchronization

## Tech Stack

**Frontend:**
- React + Vite
- TailwindCSS
- React Router

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Airtable API

## Setup

### Prerequisites
- Node.js 16+
- MongoDB database
- Airtable account with OAuth integration

### Installation

1. Clone the repository
```bash
git clone <your-repo-url>
cd FormBridge
```

2. Install dependencies
```bash
cd backend && npm install
cd ../frontend && npm install
```

3. Configure environment variables

**backend/.env:**
```
AIRTABLE_CLIENT_ID=your_client_id
AIRTABLE_CLIENT_SECRET=your_client_secret
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
SERVER_URL=http://localhost:5000
CLIENT_URL=http://localhost:5173
PORT=5000
```

**frontend/.env:**
```
VITE_API_URL=http://localhost:5000/api/v1
```

4. Run the application

```bash
# Terminal 1 - Backend
cd backend
npm start

# Terminal 2 - Frontend
cd frontend
npm run dev
```

5. Access the application at `http://localhost:5173`

## Usage

1. Login with your Airtable account
2. Create a form by selecting an existing Airtable base and table
3. Configure form fields and settings
4. Share the public form link
5. View and manage responses in the dashboard

## License

MIT
