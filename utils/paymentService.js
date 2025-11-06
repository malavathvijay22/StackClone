const stripe = require('stripe')('your-stripe-secret-key');
const Razorpay = require('razorpay');

const razorpay = new Razorpay({
    key_id: 'your-razorpay-key-id',
    key_secret: 'your-razorpay-secret'
});

const paymentService = {
    async processPayment(paymentData) {
        const { amount, currency, user, plan, paymentMethod } = paymentData;

        try {
            if (paymentMethod === 'stripe') {
                return await this.processStripePayment(amount, currency, user, plan);
            } else if (paymentMethod === 'razorpay') {
                return await this.processRazorpayPayment(amount, currency, user, plan);
            } else {
                throw new Error('Unsupported payment method');
            }
        } catch (error) {
            console.error('Payment processing error:', error);
            throw new Error(`Payment failed: ${error.message}`);
        }
    },

    async processStripePayment(amount, currency, user, plan) {
        try {
            const paymentIntent = await stripe.paymentIntents.create({
                amount: amount * 100, // Convert to cents/paise
                currency: currency,
                payment_method_types: ['card'],
                metadata: {
                    user_id: user._id.toString(),
                    user_email: user.email,
                    plan: plan
                },
                description: `Subscription for ${plan} plan - ${user.email}`
            });

            return {
                id: paymentIntent.id,
                client_secret: paymentIntent.client_secret,
                status: paymentIntent.status,
                invoice_url: null // Stripe provides this via webhooks
            };
        } catch (error) {
            console.error('Stripe payment error:', error);
            throw new Error(`Stripe payment failed: ${error.message}`);
        }
    },

    async processRazorpayPayment(amount, currency, user, plan) {
        try {
            const options = {
                amount: amount * 100, // Convert to paise
                currency: currency,
                receipt: `receipt_${Date.now()}_${user._id}`,
                notes: {
                    user_id: user._id.toString(),
                    user_email: user.email,
                    plan: plan
                }
            };

            const order = await razorpay.orders.create(options);

            return {
                id: order.id,
                amount: order.amount,
                currency: order.currency,
                status: order.status,
                invoice_url: null // Razorpay provides this separately
            };
        } catch (error) {
            console.error('Razorpay payment error:', error);
            throw new Error(`Razorpay payment failed: ${error.message}`);
        }
    },

    async verifyPayment(paymentId, paymentMethod) {
        try {
            if (paymentMethod === 'stripe') {
                const paymentIntent = await stripe.paymentIntents.retrieve(paymentId);
                return paymentIntent.status === 'succeeded';
            } else if (paymentMethod === 'razorpay') {
                const payment = await razorpay.payments.fetch(paymentId);
                return payment.status === 'captured';
            }
            return false;
        } catch (error) {
            console.error('Payment verification error:', error);
            return false;
        }
    }
};

module.exports = paymentService;