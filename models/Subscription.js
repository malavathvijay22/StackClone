const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    user: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: [true, 'User reference is required'] 
    },
    plan: { 
        type: String, 
        enum: ['free', 'bronze', 'silver', 'gold'], 
        required: [true, 'Plan type is required'] 
    },
    price: { 
        type: Number, 
        required: [true, 'Price is required'],
        min: [0, 'Price cannot be negative']
    },
    paymentId: { 
        type: String, 
        required: [true, 'Payment ID is required'] 
    },
    paymentMethod: { 
        type: String, 
        enum: ['stripe', 'razorpay', 'paypal'], 
        required: true 
    },
    invoiceUrl: String,
    startDate: { 
        type: Date, 
        default: Date.now 
    },
    endDate: { 
        type: Date, 
        required: [true, 'End date is required'] 
    },
    status: { 
        type: String, 
        enum: ['active', 'expired', 'cancelled', 'pending'], 
        default: 'active' 
    },
    autoRenew: { 
        type: Boolean, 
        default: false 
    },
    features: {
        dailyQuestions: { type: Number, required: true },
        canPostUnlimited: { type: Boolean, default: false },
        prioritySupport: { type: Boolean, default: false },
        analytics: { type: Boolean, default: false }
    },
    createdAt: { 
        type: Date, 
        default: Date.now 
    },
    updatedAt: { 
        type: Date, 
        default: Date.now 
    }
});

subscriptionSchema.index({ user: 1 });
subscriptionSchema.index({ status: 1 });
subscriptionSchema.index({ endDate: 1 });

subscriptionSchema.pre('save', function(next) {
    this.updatedAt = Date.now();
    
    if (this.isModified('plan')) {
        this.setPlanFeatures();
    }
    
    next();
});

subscriptionSchema.methods.setPlanFeatures = function() {
    const planFeatures = {
        free: { dailyQuestions: 1, canPostUnlimited: false, prioritySupport: false, analytics: false },
        bronze: { dailyQuestions: 5, canPostUnlimited: false, prioritySupport: false, analytics: false },
        silver: { dailyQuestions: 10, canPostUnlimited: false, prioritySupport: true, analytics: false },
        gold: { dailyQuestions: Infinity, canPostUnlimited: true, prioritySupport: true, analytics: true }
    };
    
    this.features = planFeatures[this.plan] || planFeatures.free;
};

subscriptionSchema.methods.isActive = function() {
    return this.status === 'active' && this.endDate > new Date();
};

subscriptionSchema.methods.getRemainingDays = function() {
    const now = new Date();
    const diffTime = this.endDate - now;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

subscriptionSchema.statics.getActiveSubscription = async function(userId) {
    return await this.findOne({
        user: userId,
        status: 'active',
        endDate: { $gt: new Date() }
    }).sort({ createdAt: -1 });
};

module.exports = mongoose.model('Subscription', subscriptionSchema);