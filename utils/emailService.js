const nodemailer = require('nodemailer');

const emailConfig = {
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: process.env.EMAIL_PORT || 587,
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
};

const transporter = nodemailer.createTransporter(emailConfig);

transporter.verify(function(error, success) {
    if (error) {
        console.error('Email transporter verification failed:', error);
    } else {
        console.log('Email transporter is ready to send messages');
    }
});

const emailTemplates = {
    verification: (userId, otp) => ({
        subject: 'Verify Your Email Address - StackClone',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #f48024;">Welcome to StackClone!</h2>
                <p>Thank you for registering. Please verify your email address to complete your registration.</p>
                <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
                    <h3 style="margin: 0; color: #333;">Your Verification OTP:</h3>
                    <div style="font-size: 32px; font-weight: bold; color: #f48024; letter-spacing: 5px; margin: 10px 0;">
                        ${otp}
                    </div>
                </div>
                <p>This OTP will expire in 10 minutes.</p>
                <p>If you didn't create an account, please ignore this email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #666; font-size: 12px;">
                    This is an automated message from StackClone. Please do not reply to this email.
                </p>
            </div>
        `
    }),
    
    passwordReset: (email, newPassword) => ({
        subject: 'Password Reset - StackClone',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #f48024;">Password Reset Request</h2>
                <p>Your password has been reset as requested. Here is your new password:</p>
                <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
                    <h3 style="margin: 0; color: #333;">Your New Password:</h3>
                    <div style="font-size: 24px; font-weight: bold; color: #f48024; margin: 10px 0;">
                        ${newPassword}
                    </div>
                </div>
                <p><strong>Important:</strong> Please change this password after logging in for security reasons.</p>
                <p>If you didn't request this reset, please contact our support team immediately.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #666; font-size: 12px;">
                    This is an automated message from StackClone. Please do not reply to this email.
                </p>
            </div>
        `
    }),
    
    subscriptionConfirmation: (plan, planDetails, paymentId, invoiceUrl) => ({
        subject: `Subscription Confirmed - ${planDetails.name} Plan - StackClone`,
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #f48024;">Subscription Confirmed! 🎉</h2>
                <p>Thank you for subscribing to our <strong>${planDetails.name}</strong> plan.</p>
                
                <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; margin: 20px 0;">
                    <h3 style="margin: 0 0 15px 0; color: #333;">Subscription Details:</h3>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;"><strong>Plan:</strong></td>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;">${planDetails.name}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;"><strong>Price:</strong></td>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;">₹${planDetails.price}/month</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;"><strong>Daily Questions:</strong></td>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;">
                                ${planDetails.dailyQuestions === Infinity ? 'Unlimited' : planDetails.dailyQuestions}
                            </td>
                        </tr>
                        <tr>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;"><strong>Payment ID:</strong></td>
                            <td style="padding: 8px 0; border-bottom: 1px solid #ddd;">${paymentId}</td>
                        </tr>
                    </table>
                </div>
                
                ${invoiceUrl ? `
                <p>
                    <a href="${invoiceUrl}" 
                       style="background: #f48024; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Download Invoice
                    </a>
                </p>
                ` : ''}
                
                <p>Your subscription benefits are now active. Thank you for choosing StackClone!</p>
                
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #666; font-size: 12px;">
                    This is an automated message from StackClone. Please do not reply to this email.
                </p>
            </div>
        `
    }),
    
    otpVerification: (otp, purpose) => ({
        subject: 'OTP Verification - StackClone',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2 style="color: #f48024;">OTP Verification</h2>
                <p>You have requested an OTP for ${purpose}.</p>
                <div style="background: #f8f9fa; padding: 20px; border-radius: 5px; text-align: center; margin: 20px 0;">
                    <h3 style="margin: 0; color: #333;">Your OTP Code:</h3>
                    <div style="font-size: 32px; font-weight: bold; color: #f48024; letter-spacing: 5px; margin: 10px 0;">
                        ${otp}
                    </div>
                </div>
                <p>This OTP will expire in 10 minutes.</p>
                <p>If you didn't request this OTP, please ignore this email.</p>
                <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                <p style="color: #666; font-size: 12px;">
                    This is an automated message from StackClone. Please do not reply to this email.
                </p>
            </div>
        `
    })
};

const emailService = {
    async sendVerificationEmail(email, userId) {
        try {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            const template = emailTemplates.verification(userId, otp);
            
            const mailOptions = {
                from: `"StackClone" <${emailConfig.auth.user}>`,
                to: email,
                subject: template.subject,
                html: template.html
            };
            
            await transporter.sendMail(mailOptions);
            console.log(`Verification email sent to ${email}`);
            return { success: true, otp };
        } catch (error) {
            console.error('Error sending verification email:', error);
            throw new Error('Failed to send verification email');
        }
    },
    
    async sendPasswordResetEmail(email, newPassword) {
        try {
            const template = emailTemplates.passwordReset(email, newPassword);
            
            const mailOptions = {
                from: `"StackClone" <${emailConfig.auth.user}>`,
                to: email,
                subject: template.subject,
                html: template.html
            };
            
            await transporter.sendMail(mailOptions);
            console.log(`Password reset email sent to ${email}`);
            return { success: true };
        } catch (error) {
            console.error('Error sending password reset email:', error);
            throw new Error('Failed to send password reset email');
        }
    },
    
    async sendSubscriptionConfirmation(email, plan, planDetails, paymentId, invoiceUrl) {
        try {
            const template = emailTemplates.subscriptionConfirmation(plan, planDetails, paymentId, invoiceUrl);
            
            const mailOptions = {
                from: `"StackClone" <${emailConfig.auth.user}>`,
                to: email,
                subject: template.subject,
                html: template.html
            };
            
            await transporter.sendMail(mailOptions);
            console.log(`Subscription confirmation sent to ${email}`);
            return { success: true };
        } catch (error) {
            console.error('Error sending subscription confirmation:', error);
            throw new Error('Failed to send subscription confirmation');
        }
    },
    
    async sendOTPEmail(email, otp, purpose) {
        try {
            const template = emailTemplates.otpVerification(otp, purpose);
            
            const mailOptions = {
                from: `"StackClone" <${emailConfig.auth.user}>`,
                to: email,
                subject: template.subject,
                html: template.html
            };
            
            await transporter.sendMail(mailOptions);
            console.log(`OTP email sent to ${email}`);
            return { success: true };
        } catch (error) {
            console.error('Error sending OTP email:', error);
            throw new Error('Failed to send OTP email');
        }
    }
};

module.exports = emailService;