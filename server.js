const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const app = express();

// Test message at the very beginning
console.log('🚀 Starting server initialization...');

// Create necessary directories
const directories = [
    'public/uploads/images',
    'public/uploads/videos',
    'logs'
];

directories.forEach(dir => {
    if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
    }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use(session({
    secret: 'stackoverflow-clone-secret-key-2024',
    resave: false,
    saveUninitialized: true,
    cookie: { 
        secure: false,
        maxAge: 24 * 60 * 60 * 1000
    }
}));

// Test route before any imports
app.get('/health-check', (req, res) => {
    res.json({ status: 'Server is running!', timestamp: new Date().toISOString() });
});

console.log('📦 Loading configurations and routes...');

try {
    // Import configurations
    const databaseConfig = require('./config/database');
    console.log('✅ Database config loaded');

    // Import routes with error handling
    const authRoutes = require('./routes/auth');
    console.log('✅ Auth routes loaded');
    
    const publicSpaceRoutes = require('./routes/publicSpace');
    console.log('✅ Public space routes loaded');
    
    const subscriptionRoutes = require('./routes/subscription');
    console.log('✅ Subscription routes loaded');
    
    const profileRoutes = require('./routes/profile');
    console.log('✅ Profile routes loaded');

    // Import middleware with error handling
    const languageMiddleware = require('./middleware/language');
    console.log('✅ Language middleware loaded');
    
    const accessControlMiddleware = require('./middleware/accessControl');
    console.log('✅ Access control middleware loaded');

    // Custom middleware
    app.use(languageMiddleware);
    app.use(accessControlMiddleware);

    // Database connection with better logging
    console.log('🔗 Attempting MongoDB connection...');
    mongoose.connect(databaseConfig.uri, databaseConfig.options)
        .then(() => console.log('✅ MongoDB connected successfully'))
        .catch(err => {
            console.error('❌ MongoDB connection error:', err.message);
            console.log('⚠️  Continuing without database connection...');
        });

    // Routes
    app.use('/auth', authRoutes);
    app.use('/public-space', publicSpaceRoutes);
    app.use('/subscription', subscriptionRoutes);
    app.use('/profile', profileRoutes);
    console.log('✅ All routes mounted');

} catch (error) {
    console.error('❌ Error during initialization:', error.message);
    console.log('🔄 Continuing with basic server functionality...');
}

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve login page
app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

// Serve subscription page
app.get('/subscription-page', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'subscription.html'));
});

// Serve profile page
app.get('/profile', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'profile.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({ 
        error: 'Internal server error',
        message: err.message 
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 3000;

// Start server with confirmation
const server = app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`🌐 Access the application at: http://localhost:${PORT}`);
    console.log(`🔧 Health check: http://localhost:${PORT}/health-check`);
    console.log('='.repeat(50));
});

// Handle server errors
server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`❌ Port ${PORT} is already in use!`);
        console.log('💡 Try using a different port: PORT=3001 node server.js');
    } else {
        console.error('❌ Server error:', error);
    }
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    server.close(() => {
        console.log('✅ Server closed');
        process.exit(0);
    });
});