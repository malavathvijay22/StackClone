const express = require('express');
const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const emailService = require('../utils/emailService');
const languageService = require('../utils/languageService');

// // User registration
// router.post('/register', async (req, res) => {
//     try {
//         const { username, email, password, phone } = req.body;
//         const userLanguage = req.session.language || 'english';
        
//         const existingUser = await User.findOne({
//             $or: [{ email }, { username }]
//         });
        
//         if (existingUser) {
//             return res.status(400).json({
//                 success: false,
//                 error: languageService.translate('user_exists', userLanguage)
//             });
//         }
        
//         const user = new User({
//             username,
//             email,
//             password,
//             phone,
//             language: userLanguage
//         });
        
//         await user.save();
        
//         await emailService.sendVerificationEmail(user.email, user._id);
        
//         res.status(201).json({
//             success: true,
//             message: languageService.translate('registration_successful', userLanguage),
//             user: {
//                 id: user._id,
//                 username: user.username,
//                 email: user.email
//             }
//         });
//     } catch (error) {
//         console.error('Registration error:', error);
//         const userLanguage = req.session.language || 'english';
//         res.status(500).json({
//             success: false,
//             error: languageService.translate('registration_failed', userLanguage),
//             message: error.message
//         });
//     }
// });



// routes/auth.js
const express = require('express');
const router = express.Router();

console.log('✅ Auth routes loaded');

// Test route
router.get('/test', (req, res) => {
    res.json({ message: 'Auth routes are working!' });
});

// Check authentication status
router.get('/check', (req, res) => {
    console.log('🔐 Auth check called');
    if (req.session.user) {
        res.json({ 
            authenticated: true,
            user: req.session.user 
        });
    } else {
        res.json({ authenticated: false });
    }
});

// Register route
router.post('/register', async (req, res) => {
    try {
        console.log('🔐 Register route called with:', req.body);
        
        const { username, email, password, confirmPassword, phone } = req.body;

        // Validation
        if (!username || !email || !password) {
            return res.status(400).json({ 
                error: 'All fields are required' 
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({ 
                error: 'Passwords do not match' 
            });
        }

        // For now, just return success without database
        // In production, you would save to database here
        
        // Set session
        req.session.user = {
            id: 'temp-' + Date.now(),
            username: username,
            email: email,
            subscription: 'free'
        };

        res.json({ 
            message: 'User registered successfully',
            user: {
                id: 'temp-' + Date.now(),
                username: username,
                email: email
            }
        });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            error: 'Internal server error during registration' 
        });
    }
});

// Login route
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // For demo purposes - accept any login
        req.session.user = {
            id: 'temp-user',
            username: 'demo-user',
            email: email,
            subscription: 'free'
        };

        res.json({ 
            message: 'Login successful',
            user: req.session.user
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            error: 'Internal server error during login' 
        });
    }
});

module.exports = router;



// User login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const userLanguage = req.session.language || 'english';
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({
                success: false,
                error: languageService.translate('invalid_credentials', userLanguage)
            });
        }
        
        const isPasswordValid = await user.correctPassword(password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                error: languageService.translate('invalid_credentials', userLanguage)
            });
        }
        
        const userAgent = req.headers['user-agent'];
        const ip = req.ip || req.connection.remoteAddress;
        
        user.loginHistory.push({
            device: getUserDevice(userAgent),
            browser: getBrowser(userAgent),
            os: getOS(userAgent),
            ip: ip,
            type: 'direct',
            userAgent: userAgent
        });
        
        await user.save();
        
        req.session.userId = user._id;
        req.session.username = user.username;
        req.session.email = user.email;
        req.session.language = user.language;
        
        res.json({
            success: true,
            message: languageService.translate('login_successful', userLanguage),
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                subscription: user.subscription,
                language: user.language
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        const userLanguage = req.session.language || 'english';
        res.status(500).json({
            success: false,
            error: languageService.translate('login_failed', userLanguage),
            message: error.message
        });
    }
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
    try {
        const { email } = req.body;
        const userLanguage = req.session.language || 'english';
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({
                success: false,
                error: languageService.translate('user_not_found', userLanguage)
            });
        }
        
        if (!user.canResetPassword()) {
            return res.status(429).json({
                success: false,
                error: languageService.translate('reset_limit_exceeded', userLanguage)
            });
        }
        
        const newPassword = generateRandomPassword();
        user.password = newPassword;
        user.resetPasswordAttempts += 1;
        user.lastResetRequest = new Date();
        
        await user.save();
        
        await emailService.sendPasswordResetEmail(user.email, newPassword);
        
        res.json({
            success: true,
            message: languageService.translate('password_reset_sent', userLanguage)
        });
    } catch (error) {
        console.error('Forgot password error:', error);
        const userLanguage = req.session.language || 'english';
        res.status(500).json({
            success: false,
            error: languageService.translate('password_reset_failed', userLanguage),
            message: error.message
        });
    }
});

// Change language with OTP verification
router.post('/change-language', async (req, res) => {
    try {
        const { language, otp } = req.body;
        const userId = req.session.userId;
        const userLanguage = req.session.language || 'english';
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: languageService.translate('not_authenticated', userLanguage)
            });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: languageService.translate('user_not_found', userLanguage)
            });
        }
        
        if (!await verifyOTP(user, otp, 'language_change')) {
            return res.status(400).json({
                success: false,
                error: languageService.translate('invalid_otp', userLanguage)
            });
        }
        
        user.language = language;
        await user.save();
        
        req.session.language = language;
        languageService.setLanguage(language);
        
        res.json({
            success: true,
            message: languageService.translate('language_changed', userLanguage).replace('{language}', languageService.getLanguageInfo(language)?.name || language)
        });
    } catch (error) {
        console.error('Language change error:', error);
        const userLanguage = req.session.language || 'english';
        res.status(500).json({
            success: false,
            error: languageService.translate('language_change_failed', userLanguage),
            message: error.message
        });
    }
});

// Request OTP for language change
router.post('/request-language-otp', async (req, res) => {
    try {
        const { language } = req.body;
        const userId = req.session.userId;
        const userLanguage = req.session.language || 'english';
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: languageService.translate('not_authenticated', userLanguage)
            });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: languageService.translate('user_not_found', userLanguage)
            });
        }
        
        if (!languageService.isLanguageSupported(language)) {
            return res.status(400).json({
                success: false,
                error: languageService.translate('unsupported_language', userLanguage)
            });
        }
        
        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        
        user.otp = {
            code: otp,
            expiresAt: expiresAt,
            purpose: 'language_change'
        };
        
        await user.save();
        
        if (language === 'french') {
            await emailService.sendOTPEmail(user.email, otp, 'language_change');
        } else {
            if (!user.phone) {
                return res.status(400).json({
                    success: false,
                    error: languageService.translate('phone_not_registered', userLanguage)
                });
            }
            console.log(`SMS OTP for ${user.phone}: ${otp}`);
        }
        
        res.json({
            success: true,
            message: languageService.translate('otp_sent', userLanguage)
        });
    } catch (error) {
        console.error('OTP request error:', error);
        const userLanguage = req.session.language || 'english';
        res.status(500).json({
            success: false,
            error: languageService.translate('otp_send_failed', userLanguage),
            message: error.message
        });
    }
});

// Request OTP for general purposes
router.post('/request-otp', async (req, res) => {
    try {
        const { purpose } = req.body;
        const userId = req.session.userId;
        const userLanguage = req.session.language || 'english';
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: languageService.translate('not_authenticated', userLanguage)
            });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: languageService.translate('user_not_found', userLanguage)
            });
        }
        
        const otp = generateOTP();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
        
        user.otp = {
            code: otp,
            expiresAt: expiresAt,
            purpose: purpose || 'general'
        };
        
        await user.save();
        
        await emailService.sendOTPEmail(user.email, otp, purpose || 'general');
        
        res.json({
            success: true,
            message: languageService.translate('otp_sent', userLanguage)
        });
    } catch (error) {
        console.error('OTP request error:', error);
        const userLanguage = req.session.language || 'english';
        res.status(500).json({
            success: false,
            error: languageService.translate('otp_send_failed', userLanguage),
            message: error.message
        });
    }
});

// Verify OTP
router.post('/verify-otp', async (req, res) => {
    try {
        const { otp } = req.body;
        const userId = req.session.userId;
        const userLanguage = req.session.language || 'english';
        
        if (!userId) {
            return res.status(401).json({
                success: false,
                error: languageService.translate('not_authenticated', userLanguage)
            });
        }
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                error: languageService.translate('user_not_found', userLanguage)
            });
        }
        
        if (!await verifyOTP(user, otp, 'general')) {
            return res.status(400).json({
                success: false,
                error: languageService.translate('invalid_otp', userLanguage)
            });
        }
        
        req.session.otpVerified = true;
        
        res.json({
            success: true,
            message: languageService.translate('otp_verified', userLanguage)
        });
    } catch (error) {
        console.error('OTP verification error:', error);
        const userLanguage = req.session.language || 'english';
        res.status(500).json({
            success: false,
            error: languageService.translate('otp_verification_failed', userLanguage),
            message: error.message
        });
    }
});

// Check authentication status
router.get('/check', async (req, res) => {
    try {
        const userId = req.session.userId;
        
        if (!userId) {
            return res.json({
                success: false,
                authenticated: false
            });
        }
        
        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.json({
                success: false,
                authenticated: false
            });
        }
        
        res.json({
            success: true,
            authenticated: true,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                subscription: user.subscription,
                language: user.language
            }
        });
    } catch (error) {
        console.error('Auth check error:', error);
        res.json({
            success: false,
            authenticated: false
        });
    }
});

// Logout
router.post('/logout', (req, res) => {
    const userLanguage = req.session.language || 'english';
    
    req.session.destroy((err) => {
        if (err) {
            console.error('Logout error:', err);
            return res.status(500).json({
                success: false,
                error: languageService.translate('logout_failed', userLanguage)
            });
        }
        
        res.json({
            success: true,
            message: languageService.translate('logout_successful', userLanguage)
        });
    });
});

// Get translation dictionary for frontend
router.get('/translations', (req, res) => {
    const language = req.query.lang || 'english';
    const translations = languageService.exportTranslations(language);
    
    res.json({
        success: true,
        language: language,
        translations: translations
    });
});

// Get supported languages
router.get('/supported-languages', (req, res) => {
    const languages = languageService.getSupportedLanguages();
    
    res.json({
        success: true,
        languages: languages
    });
});

// Helper functions
function generateRandomPassword() {
    const upperCase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerCase = 'abcdefghijklmnopqrstuvwxyz';
    const allChars = upperCase + lowerCase;
    
    let password = '';
    
    password += upperCase.charAt(Math.floor(Math.random() * upperCase.length));
    password += lowerCase.charAt(Math.floor(Math.random() * lowerCase.length));
    
    for (let i = 2; i < 12; i++) {
        password += allChars.charAt(Math.floor(Math.random() * allChars.length));
    }
    
    return password.split('').sort(() => 0.5 - Math.random()).join('');
}

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

async function verifyOTP(user, otp, purpose) {
    if (!user.otp || user.otp.purpose !== purpose) {
        return false;
    }
    
    if (user.otp.expiresAt < new Date()) {
        return false;
    }
    
    if (user.otp.code !== otp) {
        return false;
    }
    
    user.otp = undefined;
    await user.save();
    
    return true;
}

function getBrowser(userAgent) {
    if (userAgent.includes('Chrome')) return 'Chrome';
    if (userAgent.includes('Firefox')) return 'Firefox';
    if (userAgent.includes('Safari')) return 'Safari';
    if (userAgent.includes('Edge')) return 'Edge';
    return 'Unknown';
}

function getOS(userAgent) {
    if (userAgent.includes('Windows')) return 'Windows';
    if (userAgent.includes('Mac')) return 'MacOS';
    if (userAgent.includes('Linux')) return 'Linux';
    if (userAgent.includes('Android')) return 'Android';
    if (userAgent.includes('iOS')) return 'iOS';
    return 'Unknown';
}

function getUserDevice(userAgent) {
    if (userAgent.includes('Mobile')) return 'mobile';
    if (userAgent.includes('Tablet')) return 'tablet';
    return 'desktop';
}

module.exports = router;