require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { registerUser, loginUser, getUserById, authenticateToken } = require('./auth');
const { analyzeMedicalReport, getMockAnalysis, isCloudinaryConfigured } = require('./cloudinaryService');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024; // 10MB
const UPLOAD_DIR = process.env.UPLOAD_DIR || 'uploads';

// Middleware
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true
}));
app.use(express.json());
app.use(express.static(UPLOAD_DIR));

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, UPLOAD_DIR);
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, `${UPLOAD_DIR}/`);
  },
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    const extension = path.extname(file.originalname);
    cb(null, `report_${timestamp}${extension}`);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: MAX_FILE_SIZE
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only images and PDFs are allowed'));
    }
  }
});

// Routes

// Health check
app.get('/api/health', (req, res) => {
  const cloudinaryConfigured = isCloudinaryConfigured();
  res.json({ 
    status: 'OK', 
    message: 'HealthMate Backend is running',
    aiService: {
      name: 'Cloudinary AI',
      status: cloudinaryConfigured ? 'Available' : 'Not configured',
      features: ['OCR', 'Text Extraction', 'Medical Analysis']
    }
  });
});

// Authentication routes
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const result = await registerUser({ name, email, password });
    res.status(201).json({
      message: 'User registered successfully',
      ...result
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginUser(email, password);
    res.json({
      message: 'Login successful',
      ...result
    });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  try {
    const user = getUserById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// File upload endpoint
app.post('/api/upload', authenticateToken, upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { fileName } = req.body;
    
    res.json({
      id: req.file.filename,
      fileName: fileName || 'Untitled Report',
      message: 'File uploaded successfully',
      filePath: `/uploads/${req.file.filename}`
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Upload failed' });
  }
});

// AI Summary endpoint
app.post('/api/ai-summary', authenticateToken, async (req, res) => {
  const { id, lang } = req.body;

  if (!id || !lang) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    // Check if Cloudinary is configured
    if (!isCloudinaryConfigured()) {
      console.log('Cloudinary not configured, using mock data');
      const mockResponse = getMockAnalysis(lang);
      return res.json(mockResponse);
    }

    // Find the report file
    const filePath = path.join(uploadsDir, id);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Report file not found' });
    }

    console.log(`Analyzing report with Cloudinary AI...`);
    const analysis = await analyzeMedicalReport(filePath, lang);
    
    res.json(analysis);

  } catch (error) {
    console.error('AI Summary Error:', error);
    
    // Fallback to mock data if Cloudinary fails
    try {
      const mockResponse = getMockAnalysis(lang);
      res.json(mockResponse);
    } catch (fallbackError) {
      res.status(500).json({ 
        error: 'AI analysis failed and fallback unavailable',
        details: error.message 
      });
    }
  }
});

// Get all reports
app.get('/api/reports', authenticateToken, (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir);
    const reports = files.map(file => ({
      id: file,
      name: file.replace(/^report_\d+/, '').replace(/\.[^/.]+$/, ''),
      date: fs.statSync(path.join(uploadsDir, file)).mtime.toISOString().split('T')[0],
      type: path.extname(file).substring(1)
    }));
    
    res.json(reports);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// Get specific report details
app.get('/api/reports/:id', authenticateToken, (req, res) => {
  try {
    const reportId = req.params.id;
    const filePath = path.join(uploadsDir, reportId);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Report not found' });
    }
    
    const stats = fs.statSync(filePath);
    const fileExtension = path.extname(reportId).substring(1);
    
    const reportDetails = {
      id: reportId,
      name: reportId.replace(/^report_\d+/, '').replace(/\.[^/.]+$/, '') || 'Untitled Report',
      date: stats.mtime.toISOString().split('T')[0],
      time: stats.mtime.toISOString().split('T')[1].split('.')[0],
      type: fileExtension,
      size: stats.size,
      sizeFormatted: formatFileSize(stats.size),
      status: 'Processed',
      url: `/uploads/${reportId}`
    };
    
    res.json(reportDetails);
  } catch (error) {
    console.error('Error fetching report details:', error);
    res.status(500).json({ error: 'Failed to fetch report details' });
  }
});

// Helper function to format file size
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Serve uploaded files
app.get('/uploads/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(uploadsDir, filename);
  
  if (fs.existsSync(filePath)) {
    res.sendFile(filePath);
  } else {
    res.status(404).json({ error: 'File not found' });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large' });
    }
  }
  res.status(500).json({ error: error.message });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 HealthMate Backend running on port ${PORT}`);
  console.log(`📁 Uploads directory: ${uploadsDir}`);
  console.log(`🌐 API Base URL: http://localhost:${PORT}/api`);
});
