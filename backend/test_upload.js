import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001; // Different port to test

// Enable CORS with restricted origin
const ALLOWED_ORIGINS = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000').split(',');
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (!origin || ALLOWED_ORIGINS.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin || '*');
  }
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

// Simple multer config
const upload = multer({
  dest: 'test_uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  }
});

// Debug middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Test endpoint
app.get('/', (req, res) => {
  res.json({ message: 'Test server running' });
});

// Test upload with more logging
app.post('/voice', upload.single('audio'), (req, res) => {
  console.log('=== /voice endpoint called ===');
  console.log('Request body keys:', Object.keys(req.body));
  console.log('Request file:', req.file);
  console.log('File field name:', req.file?.fieldname);
  console.log('File original name:', req.file?.originalname);
  console.log('File size:', req.file?.size);
  console.log('File path:', req.file?.path);
  console.log('==============================');
  
  if (!req.file) {
    return res.status(400).json({ 
      error: 'No file received',
      receivedFields: Object.keys(req.body),
      receivedFiles: req.files || 'none'
    });
  }
  
  res.json({
    success: true,
    message: 'File received successfully!',
    file: {
      name: req.file.originalname,
      size: req.file.size,
      type: req.file.mimetype,
      fieldname: req.file.fieldname
    },
    transcript: 'This is a test transcript',
    reply: 'Test reply from server'
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);
  res.status(500).json({ 
    error: err.message
  });
});

app.listen(PORT, () => {
  console.log(`🔧 Test server running on http://localhost:${PORT}`);
  console.log(`Use this to debug your Flutter upload issues`);
});