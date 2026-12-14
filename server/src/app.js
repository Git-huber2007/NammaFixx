const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const morgan = require('morgan');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const officerRoutes = require('./routes/officerRoutes');
const publicRoutes = require('./routes/publicRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Trust first proxy (needed on Render for rate-limiting and secure cookies)
app.set('trust proxy', 1);

// Security headers
app.use(helmet());

// CORS whitelist so httpOnly cookies work between client and server
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);

// Request logging in development only
if (env.nodeEnv === 'development') {
  app.use(morgan('dev'));
}
//hi
// Body parsers and cookie parser
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Prevent NoSQL injection operators ($gt, $ne, etc.) in request payloads
app.use(mongoSanitize());

// Health check endpoint used by Render and smoke tests
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/officer', officerRoutes);
app.use('/api/public', publicRoutes);

// 404 & central error handler
app.use(notFound);
app.use(errorHandler);

module.exports = app;
