# HealthMate – Health ka Smart Dost

A full-stack health report management application with AI-powered analysis.

## 🏗️ Project Structure

```
HealthMate/
├── frontend/                 # Next.js Frontend Application
│   ├── src/
│   │   ├── components/      # React Components
│   │   ├── pages/          # Next.js Pages & API Routes
│   │   └── styles/         # Global Styles
│   ├── public/             # Static Assets
│   └── package.json        # Frontend Dependencies
├── backend/                 # Express.js Backend API
│   ├── server.js           # Main Server File
│   ├── uploads/            # File Upload Directory
│   └── package.json        # Backend Dependencies
└── package.json            # Root Package Manager
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Environment Configuration:**
```bash
# Copy environment files
cp .env.example .env
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

2. **Install all dependencies:**
```bash
npm run install-all
```

3. **Start both frontend and backend:**
```bash
npm run dev
```

This will start:
- **Backend API**: http://localhost:5000
- **Frontend App**: http://localhost:3000

### Individual Commands

**Frontend only:**
```bash
npm run dev:frontend
```

**Backend only:**
```bash
npm run dev:backend
```

## 🎯 Features

### Frontend (Next.js + TypeScript + TailwindCSS)
- ✅ **Dashboard**: Health reports and vitals tracking
- ✅ **File Upload**: PDF and image upload with custom naming
- ✅ **Report Viewer**: Interactive image preview with zoom
- ✅ **AI Summary**: Bilingual analysis (English/Roman Urdu)
- ✅ **Vitals Form**: Track blood pressure, sugar, weight
- ✅ **Responsive Design**: Mobile-first approach

### Backend (Express.js + Node.js)
- ✅ **File Upload API**: Handles PDF/image uploads
- ✅ **AI Summary API**: Mock AI analysis with bilingual support
- ✅ **File Serving**: Static file serving for uploaded reports
- ✅ **CORS Enabled**: Cross-origin requests support
- ✅ **Error Handling**: Comprehensive error management

## 🔧 API Endpoints

### Backend API (Port 5000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/upload` | Upload health reports |
| POST | `/api/ai-summary` | Get AI analysis |
| GET | `/api/reports` | List all reports |
| GET | `/uploads/:filename` | Serve uploaded files |

### Frontend Routes (Port 3000)

| Route | Description |
|-------|-------------|
| `/` | Dashboard |
| `/report/[id]` | Report viewer |

## 🛠️ Development

### Frontend Development
```bash
cd frontend
npm run dev
```

### Backend Development
```bash
cd backend
npm run dev
```

### Production Build
```bash
npm run build
npm start
```

## 📁 File Structure Details

### Frontend (`/frontend`)
- **Next.js 14** with Pages Router
- **TypeScript** for type safety
- **TailwindCSS** for styling
- **React Hook Form** for form handling
- **Axios** for API calls

### Backend (`/backend`)
- **Express.js** web framework
- **Multer** for file uploads
- **CORS** for cross-origin requests
- **File system** for file storage

## 🔒 Security Features
- File type validation
- File size limits (10MB)
- CORS configuration
- Error handling

## 🌐 Deployment

### Frontend (Vercel/Netlify)
```bash
cd frontend
npm run build
# Deploy the 'out' directory
```

### Backend (Railway/Heroku/DigitalOcean)
```bash
cd backend
npm start
```

## 📝 Environment Variables

### Backend
```env
PORT=5000
NODE_ENV=development
```

### Frontend
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

## Environment Variables

The application uses environment variables for configuration. Here are the key variables:

### Root Environment (.env)
- `APP_NAME`: Application name
- `NODE_ENV`: Environment (development/production)
- `FRONTEND_PORT`: Frontend server port (default: 3000)
- `BACKEND_PORT`: Backend server port (default: 5000)

### Frontend Environment (.env.local)
- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NEXT_PUBLIC_BACKEND_URL`: Backend server URL
- `NEXT_PUBLIC_APP_NAME`: Application name for frontend
- `NEXT_PUBLIC_DEBUG_MODE`: Enable debug mode

### Backend Environment (.env)
- `PORT`: Server port
- `FRONTEND_URL`: Frontend URL for CORS
- `MAX_FILE_SIZE`: Maximum file upload size in bytes
- `UPLOAD_DIR`: Directory for uploaded files

## Development Notes

- Environment variables are loaded automatically
- Frontend variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser
- Backend uses `dotenv` to load environment variables
- All `.env` files are gitignored for security

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support, email support@healthmate.com or create an issue in the repository.

---

**HealthMate** - Your health companion for a better tomorrow! 🏥💚
