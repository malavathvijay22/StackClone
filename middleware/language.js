const languageService = require('../utils/languageService');
const supportedLanguages = ['english', 'spanish', 'hindi', 'portuguese', 'chinese', 'french'];

function languageMiddleware(req, res, next) {
    let lang = req.session.language || 
               req.query.lang || 
               req.headers['accept-language']?.split(',')[0]?.split('-')[0] || 
               'english';
    
    // Normalize language code
    if (lang.includes('en')) lang = 'english';
    else if (lang.includes('es')) lang = 'spanish';
    else if (lang.includes('hi')) lang = 'hindi';
    else if (lang.includes('pt')) lang = 'portuguese';
    else if (lang.includes('zh')) lang = 'chinese';
    else if (lang.includes('fr')) lang = 'french';
    
    // Validate and set language
    if (supportedLanguages.includes(lang)) {
        req.session.language = lang;
        res.locals.language = lang;
        languageService.setLanguage(lang);
    } else {
        req.session.language = 'english';
        res.locals.language = 'english';
        languageService.setLanguage('english');
    }
    
    // Add translation function to response locals for EJS templates
    res.locals.t = (key) => languageService.translate(key, req.session.language);
    res.locals.getSupportedLanguages = () => languageService.getSupportedLanguages();
    res.locals.currentLanguage = req.session.language;
    
    // Set response headers
    res.set('Content-Language', req.session.language);
    
    next();
}

module.exports = languageMiddleware;