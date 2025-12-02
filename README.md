# 🌉 FormBridge

**Transform your Airtable bases into beautiful, shareable forms in minutes**

FormBridge is a modern web application that bridges the gap between Airtable's powerful database capabilities and user-friendly form interfaces. Create custom forms from your existing Airtable tables and collect responses seamlessly.

---

## 🎯 What is FormBridge?

Ever wished you could create public forms that feed directly into your Airtable bases? FormBridge makes it possible! No more manual data entry or complex integrations - just connect your Airtable, design your form, and start collecting responses.

### ✨ Key Features

- 🔗 **Direct Airtable Integration** - Connect seamlessly with your existing bases
- 🎨 **Beautiful Form Designer** - Create stunning forms with conditional logic
- 🌙 **Dark/Light Mode** - Looks great in any theme
- 📱 **Mobile Responsive** - Works perfectly on all devices
- ⚡ **Real-time Webhooks** - Instant updates when responses are submitted
- 🔐 **Secure OAuth** - Safe authentication with Airtable
- 📊 **Response Analytics** - View and manage form submissions
- 🎯 **Smart Validation** - Built-in form validation and error handling

---

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern UI framework
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Shadcn/ui** - Beautiful component library
- **Lucide React** - Clean icon system
- **React Router** - Client-side routing
- **Axios** - HTTP client

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MongoDB** - Database
- **Mongoose** - MongoDB ODM
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **Airtable API** - Base integration

### Infrastructure
- **Vercel** - Frontend deployment
- **Render** - Backend deployment
- **MongoDB Atlas** - Cloud database

---

## 📸 Screenshots

### Form Creation Workflow

![Form Creation Process](./public/diagrams/form-creation.png)

*The intuitive form builder interface showing the step-by-step process of creating forms from your Airtable bases*

---

## 🚀 Quick Start

### Prerequisites

Before you begin, make sure you have:
- Node.js 18+ installed
- MongoDB instance (local or Atlas)
- Airtable account with API access
- ngrok (for local webhook testing)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/FormBridge.git
cd FormBridge
```

### 2. Setup Environment Variables

#### Backend Environment (.env)
```bash
cd backend
cp .env.example .env
```

Fill in your `.env` file:
```env
# Airtable OAuth Credentials
AIRTABLE_CLIENT_ID=your_airtable_client_id
AIRTABLE_CLIENT_SECRET=your_airtable_client_secret

# Database
MONGO_URI=mongodb://localhost:27017/formbridge
# or use MongoDB Atlas:
# MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/

# Security
JWT_SECRET=your_super_secret_jwt_key_here

# Server Configuration
PORT=5000
CLIENT_URL=http://localhost:5173

# For production with webhooks
BACKEND_URL=https://your-backend-domain.com
```

#### Frontend Environment (.env)
```bash
cd ../frontend
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### 3. Install Dependencies

```bash
# Backend dependencies
cd backend
npm install

# Frontend dependencies
cd ../frontend
npm install
```

### 4. Start Development Servers

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```

Your app should now be running at `http://localhost:5173`

---

## 🔧 Airtable OAuth Setup

### Step 1: Create Airtable OAuth App

1. Go to [Airtable Developer Hub](https://airtable.com/developers/web/api/introduction)
2. Click "Create new app"
3. Choose "OAuth integration"
4. Fill in your app details:
   - **App name**: FormBridge
   - **App description**: Form builder for Airtable bases
   - **App URL**: `http://localhost:5173` (for development)

### Step 2: Configure OAuth Settings

**Redirect URLs:**
```
http://localhost:5173/auth-success
https://your-production-domain.vercel.app/auth-success
```

**Scopes:**
- `data.records:read`
- `data.records:write`
- `schema.bases:read`
- `webhook:manage`

### Step 3: Get Your Credentials

Copy the **Client ID** and **Client Secret** to your backend `.env` file.

---

## 🌐 Webhook Configuration

### Local Development with ngrok

Since Airtable webhooks require HTTPS URLs, you'll need to tunnel your local backend:

```bash
# Install ngrok
npm install -g ngrok

# Expose your backend
ngrok http 5000
```

Copy the HTTPS URL (e.g., `https://abc123.ngrok.io`) and update your `.env`:

```env
BACKEND_URL=https://abc123.ngrok.io
```

Restart your backend server for webhook functionality to work locally.

### Production Setup

For production, webhooks work automatically since your backend will be deployed to a service like Render with HTTPS enabled.

---

## 📦 Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Connect your repo to Vercel
3. Set environment variable:
   ```env
   VITE_API_URL=https://your-backend-url.render.com/api/v1
   ```
4. Deploy!

### Backend (Render)

1. Create a new Web Service on Render
2. Connect your GitHub repo
3. Set these environment variables:
   ```env
   AIRTABLE_CLIENT_ID=your_client_id
   AIRTABLE_CLIENT_SECRET=your_client_secret
   MONGO_URI=your_mongodb_connection_string
   JWT_SECRET=your_jwt_secret
   CLIENT_URL=https://your-frontend-url.vercel.app
   BACKEND_URL=https://your-backend-url.render.com
   NODE_ENV=production
   ```
4. Deploy!

---

## 🎮 Usage Guide

### Creating Your First Form

1. **Connect to Airtable**: Login with your Airtable account
2. **Select Base & Table**: Choose which Airtable base and table to use
3. **Design Form**: Add fields, set validation rules, and configure conditional logic
4. **Generate Link**: Get a shareable public form URL
5. **Collect Responses**: Share the link and watch responses flow into your Airtable

### Form Field Types Supported

- 📝 **Text Input** (Single line text)
- 📄 **Textarea** (Multi-line text)  
- 🎯 **Single Select** (Dropdown)
- ☑️ **Multi Select** (Checkboxes)
- 📎 **File Upload** (Multiple attachments)
- 🔗 **URL** (Link validation)

### Conditional Logic

Create smart forms that show/hide fields based on user responses:
- Show field when another field equals specific value
- Hide sections based on previous answers
- Create branching form flows

---

## 🔍 Development

### Project Structure

```
FormBridge/
├── backend/                 # Express.js API
│   ├── controllers/         # Route handlers
│   ├── models/             # MongoDB schemas
│   ├── routes/             # API endpoints
│   ├── middleware/         # Auth & validation
│   └── utils/              # Helper functions
└── frontend/               # React application
    ├── src/
    │   ├── components/     # Reusable UI components
    │   ├── pages/          # Page components
    │   ├── context/        # React contexts
    │   └── lib/            # Utilities & API client
    └── public/             # Static assets
```

### Available Scripts

**Backend:**
```bash
npm run dev      # Development with nodemon
npm start        # Production
npm run lint     # ESLint check
```

**Frontend:**
```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview built app
npm run lint     # ESLint check
```

---

## 🤝 Contributing

We welcome contributions! Here's how to get started:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines

- Follow the existing code style
- Write meaningful commit messages
- Test your changes thoroughly
- Update documentation as needed

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🆘 Troubleshooting

### Common Issues

**OAuth redirect errors:**
- Verify your redirect URLs in Airtable app settings
- Check that CLIENT_URL matches your frontend URL

**Webhook not working:**
- Ensure BACKEND_URL is set to an HTTPS URL
- For local development, use ngrok to tunnel your backend
- Check that your backend is publicly accessible

**Database connection issues:**
- Verify your MongoDB connection string
- Ensure your IP is whitelisted in MongoDB Atlas
- Check network connectivity

**Build failures:**
- Clear node_modules and reinstall dependencies
- Check Node.js version compatibility
- Verify all environment variables are set

---

## 💬 Support

- 📧 **Email**: support@formbridge.com
- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/FormBridge/issues)
- 💬 **Discussions**: [GitHub Discussions](https://github.com/yourusername/FormBridge/discussions)

---

<div align="center">

**Built with ❤️ by the FormBridge team**

[⭐ Star this repo](https://github.com/yourusername/FormBridge) • [🐛 Report Bug](https://github.com/yourusername/FormBridge/issues) • [✨ Request Feature](https://github.com/yourusername/FormBridge/issues)

</div>
