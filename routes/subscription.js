const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const paymentService = require('../utils/paymentService');
const emailService = require('../utils/emailService');

const PLANS = {
    free: { 
        name: 'Free', 
        price: 0, 
        dailyQuestions: 1,
        description: 'Basic access with limited questions'
    },
    bronze: { 
        name: 'Bronze', 
        price: 100, 
        dailyQuestions: 5,
        description: 'Enhanced question limit'
    },
    silver: { 
        name: 'Silver', 
        price: 300, 
        dailyQuestions: 10,
        description: 'Premium features with higher limits'
    },
    gold: { 
        name: 'Gold', 
        price: 1000, 
        dailyQuestions: Infinity,
        description: 'Unlimited questions and premium support'
    }
};

function isWithinPaymentWindow() {
    const now = new Date();
    const utcHours = now.getUTCHours();
    const istHours = utcHours + 5.5;
    
    const normalizedIstHours = istHours >= 24 ? istHours - 24 : istHours < 0 ? istHours + 24 : istHours;
    
    return normalizedIstHours >= 10 && normalizedIstHours < 11;
}

router.get('/plans', (req, res) => {
    res.json({
        success: true,
        plans: PLANS,
        currentTime: new Date().toISOString(),
        isPaymentWindow: isWithinPaymentWindow()
    });
});

router.post('/create', async (req, res) => {
    try {
        const userId = req.session.userId;
        const { plan, paymentMethod } = req.body;

        if (!userId) {
            return res.status(401).json({
                error: 'Not authenticated'
            });
        }

        if (!isWithinPaymentWindow()) {
            return res.status(403).json({
                error: 'Payments are only accepted between 10:00 AM and 11:00 AM IST. Current time: ' + new Date().toLocaleString()
            });
        }

        if (!PLANS[plan]) {
            return res.status(400).json({
                error: 'Invalid subscription plan'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                error: 'User not found'
            });
        }

        const planDetails = PLANS[plan];

        let paymentResult;
        try {
            paymentResult = await paymentService.processPayment({
                amount: planDetails.price,
                currency: 'INR',
                user: user,
                plan: plan,
                paymentMethod: paymentMethod
            });
        } catch (paymentError) {
            return res.status(400).json({
                error: 'Payment processing failed',
                message: paymentError.message
            });
        }

        const startDate = new Date();
        const endDate = new Date();
        endDate.setDate(endDate.getDate() + 30);

        const subscription = new Subscription({
            user: userId,
            plan: plan,
            price: planDetails.price,
            paymentId: paymentResult.id,
            paymentMethod: paymentMethod,
            invoiceUrl: paymentResult.invoice_url,
            endDate: endDate,
            status: 'active'
        });

        await subscription.save();

        user.subscription.plan = plan;
        user.subscription.expiry = endDate;
        user.subscription.questionsPostedToday = 0;
        user.subscription.lastQuestionDate = null;
        
        await user.save();

        await emailService.sendSubscriptionConfirmation(
            user.email, 
            plan, 
            planDetails, 
            paymentResult.id, 
            paymentResult.invoice_url
        );

        res.json({
            success: true,
            message: `Successfully subscribed to ${planDetails.name} plan`,
            subscription: {
                plan: plan,
                price: planDetails.price,
                endDate: endDate,
                paymentId: paymentResult.id,
                invoiceUrl: paymentResult.invoice_url
            },
            payment: paymentResult
        });

    } catch (error) {
        console.error('Subscription creation error:', error);
        res.status(500).json({
            error: 'Subscription creation failed',
            message: error.message
        });
    }
});

router.get('/current', async (req, res) => {
    try {
        const userId = req.session.userId;
        
        if (!userId) {
            return res.status(401).json({
                error: 'Not authenticated'
            });
        }

        const subscription = await Subscription.getActiveSubscription(userId);
        const user = await User.findById(userId);

        if (!subscription) {
            return res.json({
                success: true,
                subscription: null,
                currentPlan: 'free',
                limits: PLANS.free
            });
        }

        res.json({
            success: true,
            subscription: subscription,
            currentPlan: subscription.plan,
            limits: PLANS[subscription.plan],
            remainingDays: subscription.getRemainingDays(),
            isActive: subscription.isActive()
        });

    } catch (error) {
        console.error('Get subscription error:', error);
        res.status(500).json({
            error: 'Failed to fetch subscription',
            message: error.message
        });
    }
});

module.exports = router;