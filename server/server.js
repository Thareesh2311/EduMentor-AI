require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');                        
const {rateLimit} = require('express-rate-limit');     
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();

// ---- Config ----
const PORT = process.env.PORT || 5000;
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:3000')
  .split(',')
  .map(s => s.trim());

// ---- Security / middleware ----
app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ limit: '1mb', extended: true }));

// ---- Global rate limiter ----
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  
  max: 300,                 
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// ---- Health check ----
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'EduMentor AI API',
    timestamp: new Date().toISOString(),
  });
});

// ---- Routers (mount your routers here, e.g. app.use('/api/auth', authRouter)) ----
app.use('/api/auth', authRoutes);


// ---- 404 handler ----
const notFound = (req, res, next) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
};
app.use(notFound);

// ---- Global error handler (MUST be last, must have 4 args) ----
const errorHandler = (err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ error: messages.join(', ') });
  }
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Duplicate field value: email already exists' });
  }
  console.error(err.stack);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({ error: err.message || 'Internal server error' });
};
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
