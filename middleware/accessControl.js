function accessControlMiddleware(req, res, next) {
    const userAgent = req.headers['user-agent'] || '';
    const isMobile = userAgent.includes('Mobile') && !userAgent.includes('iPad');
    
    const excludedPaths = ['/auth/login', '/auth/register', '/auth/forgot-password'];
    if (excludedPaths.includes(req.path)) {
        return next();
    }
    
    if (isMobile) {
        const now = new Date();
        const hours = now.getHours();
        
        if (hours < 10 || hours >= 13) {
            return res.status(403).json({
                error: 'Mobile access is only allowed between 10:00 AM and 1:00 PM. Current time: ' + now.toLocaleString()
            });
        }
    }
    
    if (userAgent.includes('Chrome')) {
        if (!req.session.otpVerified && req.session.userId) {
            return res.status(403).json({
                error: 'OTP verification required for Chrome browser'
            });
        }
    }
    
    next();
}

module.exports = accessControlMiddleware;