// ============================================================
// Express application setup — configures all middleware,
// mounts API routes, and attaches error handlers.
// This file does NOT start the server (see server.js).
// ============================================================
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');

const config = require('./config');
const routes = require('./routes');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// --------------- Security middleware ---------------
app.use(helmet());

// --------------- CORS ---------------
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// --------------- Body parsing ---------------
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// --------------- Cookie parsing ---------------
app.use(cookieParser());

// --------------- Response compression ---------------
app.use(compression());

// --------------- HTTP request logging ---------------
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// --------------- API Routes ---------------
app.use('/api/v1', routes);

// --------------- Root endpoint ---------------
app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Performa API',
    version: '1.0.0',
    docs: '/api/v1/health',
  });
});

// --------------- Error handling ---------------
app.use(notFound);
app.use(errorHandler);

module.exports = app;
