const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// const userSchema = new mongoose.Schema({
//     username: { 
//         type: String, 
//         required: [true, 'Username is required'], 
//         unique: true,
//         trim: true,
//         minlength: [3, 'Username must be at least 3 characters long'],
//         maxlength: [30, 'Username cannot exceed 30 characters']
//     },
//     email: { 
//         type: String, 
//         required: [true, 'Email is required'], 
//         unique: true,
//         lowercase: true,
//         match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
//     },
//     phone: { 
//         type: String,
//         match: [/^\d{10}$/, 'Please enter a valid 10-digit phone number']
//     },
//     password: { 
//         type: String, 
//         required: [true, 'Password is required'],
//         minlength: [6, 'Password must be at least 6 characters long']
//     },
//     friends: [{ 
//         type: mongoose.Schema.Types.ObjectId, 
//         ref: 'User' 
//     }],
//     subscription: {
//         plan: { 
//             type: String, 
//             enum: ['free', 'bronze', 'silver', 'gold'], 
//             default: 'free' 
//         },
//         expiry: Date,
//         questionsPostedToday: { type: Number, default: 0 },
//         lastPostDate: Date,
//         lastQuestionDate: Date
//     },
//     language: { 
//         type: String, 
//         enum: ['english', 'spanish', 'hindi', 'portuguese', 'chinese', 'french'], 
//         default: 'english' 
//     },
//     isVerified: { type: Boolean, default: false },
//     isEmailVerified: { type: Boolean, default: false },
//     isPhoneVerified: { type: Boolean, default: false },
//     loginHistory: [{
//         device: String,
//         browser: String,
//         os: String,
//         ip: String,
//         loginTime: { type: Date, default: Date.now },
//         type: String,
//         userAgent: String
//     }],
//     resetPasswordAttempts: { type: Number, default: 0 },
//     lastResetRequest: Date,
//     otp: {
//         code: String,
//         expiresAt: Date,
//         purpose: String
//     },
//     createdAt: { type: Date, default: Date.now },
//     updatedAt: { type: Date, default: Date.now }
// });


const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    subscription: {
        type: String,
        enum: ['free', 'premium'],
        default: 'free'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});


// userSchema.index({ email: 1 });
// userSchema.index({ 'subscription.plan': 1 });

// userSchema.pre('save', async function(next) {
//     if (!this.isModified('password')) return next();
    
//     try {
//         this.password = await bcrypt.hash(this.password, 12);
//         next();
//     } catch (error) {
//         next(error);
//     }
// });

// userSchema.pre('save', function(next) {
//     this.updatedAt = Date.now();
//     next();
// });

// userSchema.methods.correctPassword = async function(candidatePassword) {
//     return await bcrypt.compare(candidatePassword, this.password);
// };

// userSchema.methods.canResetPassword = function() {
//     const now = new Date();
//     if (this.lastResetRequest) {
//         const lastReset = new Date(this.lastResetRequest);
//         const diffTime = Math.abs(now - lastReset);
//         const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
//         if (diffDays < 1 && this.resetPasswordAttempts >= 1) {
//             return false;
//         }
//     }
//     return true;
// };

// userSchema.statics.getPostingLimit = function(friendCount) {
//     if (friendCount === 0) return 0;
//     if (friendCount >= 1 && friendCount < 2) return 1;
//     if (friendCount >= 2 && friendCount < 10) return 2;
//     return Infinity;
// };

module.exports = mongoose.model('User', userSchema);
