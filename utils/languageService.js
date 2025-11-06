const axios = require('axios');

// Language configuration
const supportedLanguages = {
    english: { name: 'English', code: 'en', nativeName: 'English' },
    spanish: { name: 'Spanish', code: 'es', nativeName: 'Español' },
    hindi: { name: 'Hindi', code: 'hi', nativeName: 'हिन्दी' },
    portuguese: { name: 'Portuguese', code: 'pt', nativeName: 'Português' },
    chinese: { name: 'Chinese', code: 'zh', nativeName: '中文' },
    french: { name: 'French', code: 'fr', nativeName: 'Français' }
};

// Translation dictionaries for common phrases
const translationDictionary = {
    // English (base language)
    english: {
        // Navigation
        'home': 'Home',
        'public_space': 'Public Space',
        'subscription': 'Subscription',
        'profile': 'Profile',
        'login': 'Login',
        'register': 'Register',
        'logout': 'Logout',
        
        // Auth
        'welcome': 'Welcome to StackClone',
        'join_community': 'Join Community',
        'sign_in': 'Sign In',
        'create_account': 'Create Account',
        'username': 'Username',
        'email': 'Email',
        'phone_number': 'Phone Number',
        'password': 'Password',
        'confirm_password': 'Confirm Password',
        'forgot_password': 'Forgot Password?',
        'reset_password': 'Reset Password',
        'send_reset_link': 'Send Reset Link',
        
        // Features
        'platform_features': 'Platform Features',
        'public_posts': 'Public Posts',
        'secure_authentication': 'Secure Authentication',
        'flexible_subscriptions': 'Flexible Subscriptions',
        'multi_language': 'Multi-language',
        'share_thoughts': 'Share your thoughts, images, and videos with the community',
        'multi_factor_auth': 'Multi-factor authentication with OTP verification',
        'multiple_plans': 'Choose from multiple plans based on your needs',
        'six_languages': 'Support for 6 different languages',
        
        // Posts
        'create_post': 'Create Post',
        'post_content': 'What\'s on your mind?',
        'add_images': 'Add Images',
        'add_videos': 'Add Videos',
        'post': 'Post',
        'like': 'Like',
        'comment': 'Comment',
        'share': 'Share',
        'comments': 'Comments',
        'add_comment': 'Add a comment',
        'post_comment': 'Comment',
        
        // Subscription
        'subscription_plans': 'Subscription Plans',
        'free_plan': 'Free',
        'bronze_plan': 'Bronze',
        'silver_plan': 'Silver',
        'gold_plan': 'Gold',
        'current_plan': 'Current Plan',
        'upgrade': 'Upgrade',
        'monthly': 'month',
        'questions_per_day': 'questions/day',
        'unlimited': 'Unlimited',
        'basic_access': 'Basic access with limited questions',
        'enhanced_limit': 'Enhanced question limit',
        'premium_features': 'Premium features with higher limits',
        'unlimited_questions': 'Unlimited questions and premium support',
        
        // Messages
        'registration_successful': 'Registration successful! Please check your email for verification.',
        'login_successful': 'Login successful!',
        'logout_successful': 'Logged out successfully!',
        'password_reset_sent': 'Password reset instructions sent to your email!',
        'post_created': 'Post created successfully',
        'comment_added': 'Comment added successfully',
        'subscription_activated': 'Subscription activated successfully',
        
        // Errors
        'error': 'Error',
        'invalid_credentials': 'Invalid email or password',
        'user_exists': 'User already exists with this email or username',
        'posting_limit_reached': 'Daily posting limit reached',
        'need_friends': 'You need at least 1 friend to post in public space',
        'payment_window': 'Payments are only accepted between 10:00 AM and 11:00 AM IST',
        'otp_required': 'OTP verification required',
        'invalid_otp': 'Invalid or expired OTP'
    },

    // Spanish
    spanish: {
        'home': 'Inicio',
        'public_space': 'Espacio Público',
        'subscription': 'Suscripción',
        'profile': 'Perfil',
        'login': 'Iniciar Sesión',
        'register': 'Registrarse',
        'logout': 'Cerrar Sesión',
        'welcome': 'Bienvenido a StackClone',
        'join_community': 'Unirse a la Comunidad',
        'sign_in': 'Iniciar Sesión',
        'create_account': 'Crear Cuenta',
        'username': 'Nombre de Usuario',
        'email': 'Correo Electrónico',
        'phone_number': 'Número de Teléfono',
        'password': 'Contraseña',
        'confirm_password': 'Confirmar Contraseña',
        'forgot_password': '¿Olvidaste tu Contraseña?',
        'reset_password': 'Restablecer Contraseña',
        'send_reset_link': 'Enviar Enlace de Restablecimiento',
        'platform_features': 'Características de la Plataforma',
        'public_posts': 'Publicaciones Públicas',
        'secure_authentication': 'Autenticación Segura',
        'flexible_subscriptions': 'Suscripciones Flexibles',
        'multi_language': 'Multilenguaje',
        'share_thoughts': 'Comparte tus pensamientos, imágenes y videos con la comunidad',
        'multi_factor_auth': 'Autenticación multifactor con verificación OTP',
        'multiple_plans': 'Elige entre múltiples planes según tus necesidades',
        'six_languages': 'Soporte para 6 idiomas diferentes',
        'create_post': 'Crear Publicación',
        'post_content': '¿Qué estás pensando?',
        'add_images': 'Agregar Imágenes',
        'add_videos': 'Agregar Videos',
        'post': 'Publicar',
        'like': 'Me Gusta',
        'comment': 'Comentar',
        'share': 'Compartir',
        'comments': 'Comentarios',
        'add_comment': 'Agregar un comentario',
        'post_comment': 'Comentar',
        'subscription_plans': 'Planes de Suscripción',
        'free_plan': 'Gratis',
        'bronze_plan': 'Bronce',
        'silver_plan': 'Plata',
        'gold_plan': 'Oro',
        'current_plan': 'Plan Actual',
        'upgrade': 'Mejorar',
        'monthly': 'mes',
        'questions_per_day': 'preguntas/día',
        'unlimited': 'Ilimitado',
        'basic_access': 'Acceso básico con preguntas limitadas',
        'enhanced_limit': 'Límite de preguntas mejorado',
        'premium_features': 'Características premium con límites más altos',
        'unlimited_questions': 'Preguntas ilimitadas y soporte premium',
        'registration_successful': '¡Registro exitoso! Por favor revise su correo para la verificación.',
        'login_successful': '¡Inicio de sesión exitoso!',
        'logout_successful': '¡Sesión cerrada exitosamente!',
        'password_reset_sent': '¡Instrucciones para restablecer contraseña enviadas a su correo!',
        'post_created': 'Publicación creada exitosamente',
        'comment_added': 'Comentario agregado exitosamente',
        'subscription_activated': 'Suscripción activada exitosamente',
        'error': 'Error',
        'invalid_credentials': 'Correo electrónico o contraseña inválidos',
        'user_exists': 'Ya existe un usuario con este correo o nombre de usuario',
        'posting_limit_reached': 'Límite diario de publicaciones alcanzado',
        'need_friends': 'Necesitas al menos 1 amigo para publicar en el espacio público',
        'payment_window': 'Los pagos solo se aceptan entre 10:00 AM y 11:00 AM IST',
        'otp_required': 'Se requiere verificación OTP',
        'invalid_otp': 'OTP inválido o expirado'
    },

    // Hindi
    hindi: {
        'home': 'होम',
        'public_space': 'सार्वजनिक स्थान',
        'subscription': 'सदस्यता',
        'profile': 'प्रोफाइल',
        'login': 'लॉगिन',
        'register': 'रजिस्टर',
        'logout': 'लॉगआउट',
        'welcome': 'StackClone में आपका स्वागत है',
        'join_community': 'कम्युनिटी में शामिल हों',
        'sign_in': 'साइन इन',
        'create_account': 'अकाउंट बनाएं',
        'username': 'यूजरनेम',
        'email': 'ईमेल',
        'phone_number': 'फोन नंबर',
        'password': 'पासवर्ड',
        'confirm_password': 'पासवर्ड कन्फर्म करें',
        'forgot_password': 'पासवर्ड भूल गए?',
        'reset_password': 'पासवर्ड रीसेट',
        'send_reset_link': 'रीसेट लिंक भेजें',
        'platform_features': 'प्लेटफॉर्म विशेषताएं',
        'public_posts': 'सार्वजनिक पोस्ट',
        'secure_authentication': 'सुरक्षित प्रमाणीकरण',
        'flexible_subscriptions': 'लचीली सदस्यता',
        'multi_language': 'बहु-भाषा',
        'share_thoughts': 'समुदाय के साथ अपने विचार, छवियां और वीडियो साझा करें',
        'multi_factor_auth': 'OTP सत्यापन के साथ बहु-कारक प्रमाणीकरण',
        'multiple_plans': 'अपनी आवश्यकताओं के आधार पर कई योजनाओं में से चुनें',
        'six_languages': '6 विभिन्न भाषाओं के लिए समर्थन',
        'create_post': 'पोस्ट बनाएं',
        'post_content': 'आप क्या सोच रहे हैं?',
        'add_images': 'छवियां जोड़ें',
        'add_videos': 'वीडियो जोड़ें',
        'post': 'पोस्ट',
        'like': 'लाइक',
        'comment': 'कमेंट',
        'share': 'शेयर',
        'comments': 'कमेंट्स',
        'add_comment': 'एक कमेंट जोड़ें',
        'post_comment': 'कमेंट',
        'subscription_plans': 'सदस्यता योजनाएं',
        'free_plan': 'फ्री',
        'bronze_plan': 'ब्रॉन्ज',
        'silver_plan': 'सिल्वर',
        'gold_plan': 'गोल्ड',
        'current_plan': 'वर्तमान योजना',
        'upgrade': 'अपग्रेड',
        'monthly': 'महीना',
        'questions_per_day': 'प्रश्न/दिन',
        'unlimited': 'असीमित',
        'basic_access': 'सीमित प्रश्नों के साथ बुनियादी पहुंच',
        'enhanced_limit': 'बढ़ी हुई प्रश्न सीमा',
        'premium_features': 'उच्च सीमा के साथ प्रीमियम सुविधाएं',
        'unlimited_questions': 'असीमित प्रश्न और प्रीमियम समर्थन',
        'registration_successful': 'पंजीकरण सफल! कृपया सत्यापन के लिए अपना ईमेल जांचें।',
        'login_successful': 'लॉगिन सफल!',
        'logout_successful': 'सफलतापूर्वक लॉगआउट!',
        'password_reset_sent': 'पासवर्ड रीसेट निर्देश आपके ईमेल पर भेजे गए!',
        'post_created': 'पोस्ट सफलतापूर्वक बनाई गई',
        'comment_added': 'कमेंट सफलतापूर्वक जोड़ा गया',
        'subscription_activated': 'सदस्यता सफलतापूर्वक सक्रिय',
        'error': 'त्रुटि',
        'invalid_credentials': 'अमान्य ईमेल या पासवर्ड',
        'user_exists': 'इस ईमेल या यूजरनेम के साथ पहले से ही उपयोगकर्ता मौजूद है',
        'posting_limit_reached': 'दैनिक पोस्टिंग सीमा पूरी हो गई',
        'need_friends': 'सार्वजनिक स्थान पर पोस्ट करने के लिए आपको कम से कम 1 मित्र की आवश्यकता है',
        'payment_window': 'भुगतान केवल सुबह 10:00 बजे से 11:00 बजे IST के बीच स्वीकार किए जाते हैं',
        'otp_required': 'OTP सत्यापन आवश्यक है',
        'invalid_otp': 'अमान्य या समाप्त OTP'
    },

    // Portuguese
    portuguese: {
        'home': 'Início',
        'public_space': 'Espaço Público',
        'subscription': 'Assinatura',
        'profile': 'Perfil',
        'login': 'Entrar',
        'register': 'Registrar',
        'logout': 'Sair',
        'welcome': 'Bem-vindo ao StackClone',
        'join_community': 'Juntar-se à Comunidade',
        'sign_in': 'Entrar',
        'create_account': 'Criar Conta',
        'username': 'Nome de Usuário',
        'email': 'E-mail',
        'phone_number': 'Número de Telefone',
        'password': 'Senha',
        'confirm_password': 'Confirmar Senha',
        'forgot_password': 'Esqueceu a Senha?',
        'reset_password': 'Redefinir Senha',
        'send_reset_link': 'Enviar Link de Redefinição',
        'platform_features': 'Recursos da Plataforma',
        'public_posts': 'Posts Públicos',
        'secure_authentication': 'Autenticação Segura',
        'flexible_subscriptions': 'Assinaturas Flexíveis',
        'multi_language': 'Multi-idioma',
        'share_thoughts': 'Compartilhe seus pensamentos, imagens e vídeos com a comunidade',
        'multi_factor_auth': 'Autenticação multifatorial com verificação OTP',
        'multiple_plans': 'Escolha entre múltiplos planos baseados em suas necessidades',
        'six_languages': 'Suporte para 6 idiomas diferentes',
        'create_post': 'Criar Post',
        'post_content': 'No que você está pensando?',
        'add_images': 'Adicionar Imagens',
        'add_videos': 'Adicionar Vídeos',
        'post': 'Postar',
        'like': 'Curtir',
        'comment': 'Comentar',
        'share': 'Compartilhar',
        'comments': 'Comentários',
        'add_comment': 'Adicionar um comentário',
        'post_comment': 'Comentar',
        'subscription_plans': 'Planos de Assinatura',
        'free_plan': 'Grátis',
        'bronze_plan': 'Bronze',
        'silver_plan': 'Prata',
        'gold_plan': 'Ouro',
        'current_plan': 'Plano Atual',
        'upgrade': 'Atualizar',
        'monthly': 'mês',
        'questions_per_day': 'perguntas/dia',
        'unlimited': 'Ilimitado',
        'basic_access': 'Acesso básico com perguntas limitadas',
        'enhanced_limit': 'Limite de perguntas aprimorado',
        'premium_features': 'Recursos premium com limites mais altos',
        'unlimited_questions': 'Perguntas ilimitadas e suporte premium',
        'registration_successful': 'Registro bem-sucedido! Por favor, verifique seu e-mail para verificação.',
        'login_successful': 'Login bem-sucedido!',
        'logout_successful': 'Logout bem-sucedido!',
        'password_reset_sent': 'Instruções de redefinição de senha enviadas para seu e-mail!',
        'post_created': 'Post criado com sucesso',
        'comment_added': 'Comentário adicionado com sucesso',
        'subscription_activated': 'Assinatura ativada com sucesso',
        'error': 'Erro',
        'invalid_credentials': 'E-mail ou senha inválidos',
        'user_exists': 'Usuário já existe com este e-mail ou nome de usuário',
        'posting_limit_reached': 'Limite diário de postagem atingido',
        'need_friends': 'Você precisa de pelo menos 1 amigo para postar no espaço público',
        'payment_window': 'Pagamentos são aceitos apenas entre 10:00 e 11:00 AM IST',
        'otp_required': 'Verificação OTP necessária',
        'invalid_otp': 'OTP inválido ou expirado'
    },

    // Chinese
    chinese: {
        'home': '首页',
        'public_space': '公共空间',
        'subscription': '订阅',
        'profile': '个人资料',
        'login': '登录',
        'register': '注册',
        'logout': '退出',
        'welcome': '欢迎来到 StackClone',
        'join_community': '加入社区',
        'sign_in': '登录',
        'create_account': '创建账户',
        'username': '用户名',
        'email': '电子邮件',
        'phone_number': '电话号码',
        'password': '密码',
        'confirm_password': '确认密码',
        'forgot_password': '忘记密码？',
        'reset_password': '重置密码',
        'send_reset_link': '发送重置链接',
        'platform_features': '平台功能',
        'public_posts': '公共帖子',
        'secure_authentication': '安全认证',
        'flexible_subscriptions': '灵活订阅',
        'multi_language': '多语言',
        'share_thoughts': '与社区分享您的想法、图片和视频',
        'multi_factor_auth': '带有 OTP 验证的多因素认证',
        'multiple_plans': '根据您的需求选择多种计划',
        'six_languages': '支持 6 种不同语言',
        'create_post': '创建帖子',
        'post_content': '你在想什么？',
        'add_images': '添加图片',
        'add_videos': '添加视频',
        'post': '发布',
        'like': '点赞',
        'comment': '评论',
        'share': '分享',
        'comments': '评论',
        'add_comment': '添加评论',
        'post_comment': '评论',
        'subscription_plans': '订阅计划',
        'free_plan': '免费',
        'bronze_plan': '青铜',
        'silver_plan': '白银',
        'gold_plan': '黄金',
        'current_plan': '当前计划',
        'upgrade': '升级',
        'monthly': '月',
        'questions_per_day': '问题/天',
        'unlimited': '无限',
        'basic_access': '有限问题的基础访问',
        'enhanced_limit': '增强的问题限制',
        'premium_features': '具有更高限制的高级功能',
        'unlimited_questions': '无限问题和高级支持',
        'registration_successful': '注册成功！请查看您的电子邮件进行验证。',
        'login_successful': '登录成功！',
        'logout_successful': '退出成功！',
        'password_reset_sent': '密码重置说明已发送到您的电子邮件！',
        'post_created': '帖子创建成功',
        'comment_added': '评论添加成功',
        'subscription_activated': '订阅激活成功',
        'error': '错误',
        'invalid_credentials': '无效的电子邮件或密码',
        'user_exists': '此电子邮件或用户名已存在用户',
        'posting_limit_reached': '达到每日发帖限制',
        'need_friends': '您需要至少 1 个朋友才能在公共空间发帖',
        'payment_window': '付款仅在 IST 时间上午 10:00 至 11:00 之间接受',
        'otp_required': '需要 OTP 验证',
        'invalid_otp': '无效或过期的 OTP'
    },

    // French
    french: {
        'home': 'Accueil',
        'public_space': 'Espace Public',
        'subscription': 'Abonnement',
        'profile': 'Profil',
        'login': 'Connexion',
        'register': 'S\'inscrire',
        'logout': 'Déconnexion',
        'welcome': 'Bienvenue sur StackClone',
        'join_community': 'Rejoindre la Communauté',
        'sign_in': 'Se Connecter',
        'create_account': 'Créer un Compte',
        'username': 'Nom d\'utilisateur',
        'email': 'E-mail',
        'phone_number': 'Numéro de Téléphone',
        'password': 'Mot de Passe',
        'confirm_password': 'Confirmer le Mot de Passe',
        'forgot_password': 'Mot de Passe Oublié ?',
        'reset_password': 'Réinitialiser le Mot de Passe',
        'send_reset_link': 'Envoyer le Lien de Réinitialisation',
        'platform_features': 'Fonctionnalités de la Plateforme',
        'public_posts': 'Publications Publiques',
        'secure_authentication': 'Authentification Sécurisée',
        'flexible_subscriptions': 'Abonnements Flexibles',
        'multi_language': 'Multilingue',
        'share_thoughts': 'Partagez vos pensées, images et vidéos avec la communauté',
        'multi_factor_auth': 'Authentification multi-facteurs avec vérification OTP',
        'multiple_plans': 'Choisissez parmi plusieurs forfaits selon vos besoins',
        'six_languages': 'Prise en charge de 6 langues différentes',
        'create_post': 'Créer une Publication',
        'post_content': 'À quoi pensez-vous ?',
        'add_images': 'Ajouter des Images',
        'add_videos': 'Ajouter des Vidéos',
        'post': 'Publier',
        'like': 'J\'aime',
        'comment': 'Commenter',
        'share': 'Partager',
        'comments': 'Commentaires',
        'add_comment': 'Ajouter un commentaire',
        'post_comment': 'Commenter',
        'subscription_plans': 'Forfaits d\'Abonnement',
        'free_plan': 'Gratuit',
        'bronze_plan': 'Bronze',
        'silver_plan': 'Argent',
        'gold_plan': 'Or',
        'current_plan': 'Forfait Actuel',
        'upgrade': 'Améliorer',
        'monthly': 'mois',
        'questions_per_day': 'questions/jour',
        'unlimited': 'Illimité',
        'basic_access': 'Accès de base avec des questions limitées',
        'enhanced_limit': 'Limite de questions améliorée',
        'premium_features': 'Fonctionnalités premium avec des limites plus élevées',
        'unlimited_questions': 'Questions illimitées et support premium',
        'registration_successful': 'Inscription réussie ! Veuillez vérifier votre e-mail pour la vérification.',
        'login_successful': 'Connexion réussie !',
        'logout_successful': 'Déconnexion réussie !',
        'password_reset_sent': 'Instructions de réinitialisation du mot de passe envoyées à votre e-mail !',
        'post_created': 'Publication créée avec succès',
        'comment_added': 'Commentaire ajouté avec succès',
        'subscription_activated': 'Abonnement activé avec succès',
        'error': 'Erreur',
        'invalid_credentials': 'E-mail ou mot de passe invalide',
        'user_exists': 'Un utilisateur existe déjà avec cet e-mail ou ce nom d\'utilisateur',
        'posting_limit_reached': 'Limite de publication quotidienne atteinte',
        'need_friends': 'Vous avez besoin d\'au moins 1 ami pour publier dans l\'espace public',
        'payment_window': 'Les paiements ne sont acceptés qu\'entre 10h00 et 11h00 IST',
        'otp_required': 'Vérification OTP requise',
        'invalid_otp': 'OTP invalide ou expiré'
    }
};

class LanguageService {
    constructor() {
        this.currentLanguage = 'english';
        this.fallbackLanguage = 'english';
    }

    // Set current language
    setLanguage(language) {
        if (supportedLanguages[language]) {
            this.currentLanguage = language;
            return true;
        }
        return false;
    }

    // Get current language
    getCurrentLanguage() {
        return this.currentLanguage;
    }

    // Get supported languages
    getSupportedLanguages() {
        return supportedLanguages;
    }

    // Translate a key
    translate(key, language = null) {
        const lang = language || this.currentLanguage;
        
        // Check if key exists in the specified language
        if (translationDictionary[lang] && translationDictionary[lang][key]) {
            return translationDictionary[lang][key];
        }
        
        // Fallback to English
        if (translationDictionary[this.fallbackLanguage] && translationDictionary[this.fallbackLanguage][key]) {
            return translationDictionary[this.fallbackLanguage][key];
        }
        
        // Return the key itself if no translation found
        return key;
    }

    // Translate entire object (useful for API responses)
    translateObject(obj, language = null) {
        const lang = language || this.currentLanguage;
        const translatedObj = {};
        
        for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'string') {
                translatedObj[key] = this.translate(value, lang);
            } else {
                translatedObj[key] = value;
            }
        }
        
        return translatedObj;
    }

    // Translate array of strings
    translateArray(keys, language = null) {
        const lang = language || this.currentLanguage;
        return keys.map(key => this.translate(key, lang));
    }

    // Get language information
    getLanguageInfo(languageCode) {
        return supportedLanguages[languageCode] || null;
    }

    // Format number based on language (for future use)
    formatNumber(number, language = null) {
        const lang = language || this.currentLanguage;
        // Basic number formatting - can be enhanced for different locales
        return new Intl.NumberFormat(this.getLocale(lang)).format(number);
    }

    // Format date based on language (for future use)
    formatDate(date, language = null) {
        const lang = language || this.currentLanguage;
        return new Intl.DateTimeFormat(this.getLocale(lang)).format(new Date(date));
    }

    // Get locale for formatting
    getLocale(language) {
        const langInfo = supportedLanguages[language];
        return langInfo ? langInfo.code : 'en';
    }

    // Validate if language is supported
    isLanguageSupported(language) {
        return !!supportedLanguages[language];
    }

    // Get all translation keys for a language (for debugging)
    getLanguageKeys(language) {
        return translationDictionary[language] ? Object.keys(translationDictionary[language]) : [];
    }

    // Add dynamic translation (for runtime additions)
    addTranslation(language, key, translation) {
        if (!translationDictionary[language]) {
            translationDictionary[language] = {};
        }
        translationDictionary[language][key] = translation;
        return true;
    }

    // Remove translation
    removeTranslation(language, key) {
        if (translationDictionary[language] && translationDictionary[language][key]) {
            delete translationDictionary[language][key];
            return true;
        }
        return false;
    }

    // Export translations for a specific language
    exportTranslations(language) {
        return translationDictionary[language] || {};
    }

    // Import translations for a specific language
    importTranslations(language, translations) {
        if (!translationDictionary[language]) {
            translationDictionary[language] = {};
        }
        Object.assign(translationDictionary[language], translations);
        return true;
    }

    // Get translation statistics
    getTranslationStats() {
        const stats = {};
        for (const lang of Object.keys(supportedLanguages)) {
            stats[lang] = {
                name: supportedLanguages[lang].name,
                nativeName: supportedLanguages[lang].nativeName,
                totalKeys: translationDictionary[lang] ? Object.keys(translationDictionary[lang]).length : 0,
                coverage: translationDictionary[lang] ? 
                    (Object.keys(translationDictionary[lang]).length / Object.keys(translationDictionary['english']).length * 100).toFixed(2) + '%' : '0%'
            };
        }
        return stats;
    }

    // Auto-translate using external API (optional - requires API key)
    async autoTranslate(text, targetLanguage, sourceLanguage = 'english') {
        try {
            // This is a placeholder for actual translation API integration
            // You would typically use Google Translate API, DeepL, etc.
            // For now, we'll return the dictionary translation if available
            
            const targetLangCode = supportedLanguages[targetLanguage]?.code;
            const sourceLangCode = supportedLanguages[sourceLanguage]?.code;
            
            if (!targetLangCode || !sourceLangCode) {
                throw new Error('Unsupported language');
            }
            
            // Simple dictionary-based fallback
            for (const [key, value] of Object.entries(translationDictionary[sourceLanguage] || {})) {
                if (value === text && translationDictionary[targetLanguage]?.[key]) {
                    return translationDictionary[targetLanguage][key];
                }
            }
            
            // If no dictionary match, return original text
            return text;
            
        } catch (error) {
            console.error('Auto-translation failed:', error);
            return text; // Return original text on failure
        }
    }

    // Batch translate multiple texts
    async batchTranslate(texts, targetLanguage, sourceLanguage = 'english') {
        const translations = [];
        for (const text of texts) {
            const translation = await this.autoTranslate(text, targetLanguage, sourceLanguage);
            translations.push(translation);
        }
        return translations;
    }

    // Language detection (placeholder for future implementation)
    async detectLanguage(text) {
        // This would typically use a language detection API
        // For now, return a simple detection based on common words
        const commonWords = {
            'english': ['the', 'and', 'is', 'in', 'to'],
            'spanish': ['el', 'la', 'y', 'en', 'que'],
            'french': ['le', 'la', 'et', 'en', 'que'],
            'hindi': ['की', 'के', 'है', 'में', 'को'],
            'chinese': ['的', '是', '在', '和', '了'],
            'portuguese': ['o', 'a', 'e', 'em', 'que']
        };

        let bestMatch = 'english';
        let maxMatches = 0;

        for (const [lang, words] of Object.entries(commonWords)) {
            let matches = 0;
            for (const word of words) {
                if (text.toLowerCase().includes(word)) {
                    matches++;
                }
            }
            if (matches > maxMatches) {
                maxMatches = matches;
                bestMatch = lang;
            }
        }

        return bestMatch;
    }
}

// Create singleton instance
const languageService = new LanguageService();

module.exports = languageService;