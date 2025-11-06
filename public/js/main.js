// Global variables
let currentUser = null;
let currentLanguage = 'english';
let translations = {};

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    checkAuthentication();
    loadTranslations();
});

// Initialize application
function initializeApp() {
    const savedLanguage = localStorage.getItem('preferredLanguage') || 'english';
    document.getElementById('languageSelect').value = savedLanguage;
    currentLanguage = savedLanguage;
    
    document.getElementById('loginBtn').addEventListener('click', () => showAuthModal('login'));
    document.getElementById('registerBtn').addEventListener('click', () => showAuthModal('register'));
    
    checkAuthentication();
    applyTranslations();
}

// Load translations for current language
async function loadTranslations(language = null) {
    const lang = language || currentLanguage;
    
    try {
        const response = await fetch(`/auth/translations?lang=${lang}`);
        const data = await response.json();
        
        if (data.success) {
            translations = data.translations;
            applyTranslations();
        }
    } catch (error) {
        console.error('Failed to load translations:', error);
    }
}

// Apply translations to the page
function applyTranslations() {
    // Translate all elements with data-i18n attribute
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(element => {
        const key = element.getAttribute('data-i18n');
        const translation = translations[key] || key;
        
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            element.placeholder = translation;
        } else {
            element.textContent = translation;
        }
    });
    
    // Translate page title
    const titleElement = document.querySelector('title');
    if (titleElement && translations['page_title']) {
        titleElement.textContent = translations['page_title'];
    }
}

// Get translation for a key
function t(key) {
    return translations[key] || key;
}

// Check user authentication status
async function checkAuthentication() {
    try {
        const response = await fetch('/auth/check', {
            method: 'GET',
            credentials: 'include'
        });
        
        if (response.ok) {
            const data = await response.json();
            if (data.success && data.authenticated) {
                currentUser = data.user;
                currentLanguage = data.user.language || 'english';
                document.getElementById('languageSelect').value = currentLanguage;
                updateUIForAuthenticatedUser();
                loadTranslations(currentLanguage);
            } else {
                currentUser = null;
                updateUIForGuest();
            }
        } else {
            currentUser = null;
            updateUIForGuest();
        }
    } catch (error) {
        console.error('Authentication check failed:', error);
        currentUser = null;
        updateUIForGuest();
    }
}

// Update UI for authenticated user
function updateUIForAuthenticatedUser() {
    const navAuth = document.querySelector('.nav-auth');
    if (navAuth && currentUser) {
        navAuth.innerHTML = `
            <span class="user-greeting" data-i18n="welcome_user">Hello, ${currentUser.username}</span>
            <button class="btn btn-outline" onclick="handleLogout()" data-i18n="logout">Logout</button>
        `;
        applyTranslations();
    }
    
    // Show authenticated features
    const publicSpaceLink = document.querySelector('a[href="/public-space"]');
    if (publicSpaceLink) {
        publicSpaceLink.style.display = 'block';
    }
}

// Update UI for guest user
function updateUIForGuest() {
    const navAuth = document.querySelector('.nav-auth');
    if (navAuth) {
        navAuth.innerHTML = `
            <button id="loginBtn" class="btn btn-outline" data-i18n="login">Login</button>
            <button id="registerBtn" class="btn btn-primary" data-i18n="register">Register</button>
        `;
        applyTranslations();
        
        // Re-add event listeners
        document.getElementById('loginBtn').addEventListener('click', () => showAuthModal('login'));
        document.getElementById('registerBtn').addEventListener('click', () => showAuthModal('register'));
    }
}

// Authentication Modal Functions
function showAuthModal(type) {
    const modal = document.getElementById('authModal');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (type === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }
    
    modal.style.display = 'block';
    applyTranslations();
}

function closeAuthModal() {
    document.getElementById('authModal').style.display = 'none';
    clearAuthForms();
}

function showForgotPasswordModal() {
    closeAuthModal();
    document.getElementById('forgotPasswordModal').style.display = 'block';
    applyTranslations();
}

function closeForgotPasswordModal() {
    document.getElementById('forgotPasswordModal').style.display = 'none';
}

function showOTPModal(message) {
    const modal = document.getElementById('otpModal');
    const messageElement = document.getElementById('otpMessage');
    
    if (message) {
        messageElement.textContent = message;
    }
    
    modal.style.display = 'block';
    applyTranslations();
}

function closeOTPModal() {
    document.getElementById('otpModal').style.display = 'none';
    document.getElementById('otpCode').value = '';
}

// Clear authentication forms
function clearAuthForms() {
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
    document.getElementById('registerUsername').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPhone').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('forgotPasswordEmail').value = '';
}

// // Handle user registration
// async function handleRegister(event) {
//     event.preventDefault();
    
//     const formData = {
//         username: document.getElementById('registerUsername').value,
//         email: document.getElementById('registerEmail').value,
//         phone: document.getElementById('registerPhone').value,
//         password: document.getElementById('registerPassword').value,
//         confirmPassword: document.getElementById('registerConfirmPassword').value
//     };

//     // Basic validation
//     if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
//         alert('Please fill in all required fields');
//         return;
//     }

//     if (formData.password !== formData.confirmPassword) {
//         alert('Passwords do not match');
//         return;
//     }

//     if (formData.password.length < 6) {
//         alert('Password must be at least 6 characters long');
//         return;
//     }

    
//     try {
//         showLoading(t('registering'));
        
//         const response = await fetch('/auth/register', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json'
//             },
//             body: JSON.stringify(formData)
//         });
        
//         const data = await response.json();
        
//         if (data.success) {
//             showAlert(data.message || t('registration_successful'), 'success');
//             closeAuthModal();
//         } else {
//             showAlert(data.error || t('registration_failed'), 'error');
//         }
//     } catch (error) {
//         console.error('Registration error:', error);
//         showAlert(t('registration_failed'), 'error');
//     } finally {
//         hideLoading();
//     }
// }

// Handle user registration
async function handleRegister(event) {
    event.preventDefault();
    
    console.log('🔍 handleRegister function called'); // Debug log
    
    const formData = {
        username: document.getElementById('registerUsername').value,
        email: document.getElementById('registerEmail').value,
        phone: document.getElementById('registerPhone').value,
        password: document.getElementById('registerPassword').value,
        confirmPassword: document.getElementById('registerConfirmPassword').value
    };

    console.log('📝 Form data:', formData); // Debug log

    // Basic validation
    if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
        alert('Please fill in all required fields');
        return;
    }

    if (formData.password !== formData.confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    if (formData.password.length < 6) {
        alert('Password must be at least 6 characters long');
        return;
    }

    try {
        showLoading(t('registering'));
        
        // DEBUG: Log the exact URL being used
        const url = '/auth/register';
        console.log('🌐 Making request to:', url); // Debug log
        
        const response = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        console.log('📨 Response status:', response.status); // Debug log
        
        const data = await response.json();
        console.log('📄 Response data:', data); // Debug log
        
        if (data.success) {
            showAlert(data.message || t('registration_successful'), 'success');
            closeAuthModal();
        } else {
            showAlert(data.error || t('registration_failed'), 'error');
        }
    } catch (error) {
        console.error('Registration error:', error);
        showAlert(t('registration_failed'), 'error');
    } finally {
        hideLoading();
    }
}
// // Handle user registration with confirm password
// async function handleRegister(event) {
//     event.preventDefault();
    
//     const formData = {
//         username: document.getElementById('registerUsername').value,
//         email: document.getElementById('registerEmail').value,
//         password: document.getElementById('registerPassword').value,
//         confirmPassword: document.getElementById('registerConfirmPassword').value
//     };

//     // Basic validation
//     if (!formData.username || !formData.email || !formData.password || !formData.confirmPassword) {
//         alert('Please fill in all required fields');
//         return;
//     }

//     if (formData.password !== formData.confirmPassword) {
//         alert('Passwords do not match');
//         return;
//     }

//     if (formData.password.length < 6) {
//         alert('Password must be at least 6 characters long');
//         return;
//     }

//     try {
//         const response = await fetch('/auth/register', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify(formData)
//         });

//         const data = await response.json();
        
//         if (response.ok) {
//             alert('Registration successful!');
//             closeAuthModal();
//             window.location.reload();
//         } else {
//             alert('Error: ' + (data.error || 'Registration failed'));
//         }
//     } catch (error) {
//         console.error('Registration error:', error);
//         alert('Network error. Please try again.');
//     }
// }

// Handle user login
async function handleLogin(event) {
    event.preventDefault();
    
    const formData = {
        email: document.getElementById('loginEmail').value,
        password: document.getElementById('loginPassword').value
    };
    
    try {
        showLoading(t('signing_in'));
        
        const response = await fetch('/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData),
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            currentLanguage = data.user.language || 'english';
            showAlert(data.message || t('login_successful'), 'success');
            closeAuthModal();
            updateUIForAuthenticatedUser();
            loadTranslations(currentLanguage);
            
            if (navigator.userAgent.includes('Chrome')) {
                await requestOTP('browser_verification');
                showOTPModal(t('otp_sent_browser_verification'));
            }
        } else {
            showAlert(data.error || t('login_failed'), 'error');
        }
    } catch (error) {
        console.error('Login error:', error);
        showAlert(t('login_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Handle forgot password
async function handleForgotPassword(event) {
    event.preventDefault();
    
    const email = document.getElementById('forgotPasswordEmail').value;
    
    try {
        showLoading(t('sending_reset_instructions'));
        
        const response = await fetch('/auth/forgot-password', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(data.message || t('password_reset_sent'), 'success');
            closeForgotPasswordModal();
        } else {
            showAlert(data.error || t('password_reset_failed'), 'error');
        }
    } catch (error) {
        console.error('Forgot password error:', error);
        showAlert(t('password_reset_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Handle language change
async function handleLanguageChange(language) {
    if (!currentUser) {
        // For guest users, switch directly
        await switchLanguage(language);
    } else {
        // For authenticated users, require OTP verification
        await handleLanguageChangeWithAuth(language);
    }
}

// Handle language change for authenticated users (with OTP)
async function handleLanguageChangeWithAuth(language) {
    try {
        showLoading(t('requesting_otp'));
        
        const response = await fetch('/auth/request-language-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ language })
        });
        
        const data = await response.json();
        
        if (data.success) {
            window.pendingLanguageChange = language;
            
            if (language === 'french') {
                showOTPModal(t('otp_sent_email_french'));
            } else {
                showOTPModal(t('otp_sent_mobile'));
            }
        } else {
            showAlert(data.error || t('otp_send_failed'), 'error');
        }
    } catch (error) {
        console.error('Language change OTP request error:', error);
        showAlert(t('otp_send_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Switch language directly (for guests)
async function switchLanguage(language) {
    try {
        showLoading(t('switching_language'));
        
        // Update local storage
        localStorage.setItem('preferredLanguage', language);
        currentLanguage = language;
        
        // Reload translations
        await loadTranslations(language);
        
        showAlert(t('language_changed_success'), 'success');
        
    } catch (error) {
        console.error('Language switch error:', error);
        showAlert(t('language_change_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Verify OTP
async function verifyOTP(event) {
    if (event) event.preventDefault();
    
    const otpCode = document.getElementById('otpCode').value;
    
    if (!otpCode || otpCode.length !== 6) {
        showAlert(t('invalid_otp_format'), 'error');
        return;
    }
    
    try {
        showLoading(t('verifying_otp'));
        
        let endpoint, body;
        
        if (window.pendingLanguageChange) {
            endpoint = '/auth/change-language';
            body = { 
                language: window.pendingLanguageChange,
                otp: otpCode
            };
        } else {
            endpoint = '/auth/verify-otp';
            body = { otp: otpCode };
        }
        
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showAlert(data.message || t('otp_verified'), 'success');
            closeOTPModal();
            
            if (window.pendingLanguageChange) {
                currentLanguage = window.pendingLanguageChange;
                localStorage.setItem('preferredLanguage', currentLanguage);
                await loadTranslations(currentLanguage);
                delete window.pendingLanguageChange;
                
                // Update user data if logged in
                if (currentUser) {
                    currentUser.language = currentLanguage;
                }
            } else {
                // For general OTP verification
                req.session.otpVerified = true;
            }
        } else {
            showAlert(data.error || t('otp_verification_failed'), 'error');
        }
    } catch (error) {
        console.error('OTP verification error:', error);
        showAlert(t('otp_verification_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Request OTP
async function requestOTP(purpose) {
    try {
        const response = await fetch('/auth/request-otp', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ purpose })
        });
        
        return await response.json();
    } catch (error) {
        console.error('OTP request error:', error);
        return { success: false, error: t('otp_request_failed') };
    }
}

// Resend OTP
async function resendOTP() {
    try {
        showLoading(t('resending_otp'));
        
        let purpose = 'general';
        if (window.pendingLanguageChange) {
            purpose = 'language_change';
        }
        
        const data = await requestOTP(purpose);
        
        if (data.success) {
            showAlert(t('otp_resent'), 'success');
        } else {
            showAlert(data.error || t('otp_resend_failed'), 'error');
        }
    } catch (error) {
        console.error('Resend OTP error:', error);
        showAlert(t('otp_resend_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Handle user logout
async function handleLogout() {
    try {
        showLoading(t('logging_out'));
        
        const response = await fetch('/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = null;
            showAlert(data.message || t('logout_successful'), 'success');
            updateUIForGuest();
            // Reset to default language after logout
            const defaultLanguage = localStorage.getItem('preferredLanguage') || 'english';
            await loadTranslations(defaultLanguage);
        } else {
            showAlert(data.error || t('logout_failed'), 'error');
        }
    } catch (error) {
        console.error('Logout error:', error);
        showAlert(t('logout_failed'), 'error');
    } finally {
        hideLoading();
    }
}

// Utility Functions
function getLanguageName(code) {
    const languages = {
        english: 'English',
        spanish: 'Spanish',
        hindi: 'Hindi',
        portuguese: 'Portuguese',
        chinese: 'Chinese',
        french: 'French'
    };
    return languages[code] || code;
}

function showAlert(message, type = 'info') {
    const existingAlerts = document.querySelectorAll('.alert');
    existingAlerts.forEach(alert => alert.remove());
    
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;
    
    document.body.insertBefore(alert, document.body.firstChild);
    
    setTimeout(() => {
        if (alert.parentNode) {
            alert.parentNode.removeChild(alert);
        }
    }, 5000);
}

function showLoading(message = 'Loading...') {
    let loadingOverlay = document.getElementById('loadingOverlay');
    
    if (!loadingOverlay) {
        loadingOverlay = document.createElement('div');
        loadingOverlay.id = 'loadingOverlay';
        loadingOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.7);
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            z-index: 3000;
            color: white;
        `;
        
        const spinner = document.createElement('div');
        spinner.className = 'spinner';
        
        const text = document.createElement('p');
        text.id = 'loadingText';
        text.style.marginTop = '1rem';
        text.textContent = message;
        
        loadingOverlay.appendChild(spinner);
        loadingOverlay.appendChild(text);
        document.body.appendChild(loadingOverlay);
    } else {
        loadingOverlay.style.display = 'flex';
        document.getElementById('loadingText').textContent = message;
    }
}

function hideLoading() {
    const loadingOverlay = document.getElementById('loadingOverlay');
    if (loadingOverlay) {
        loadingOverlay.style.display = 'none';
    }
}

// Close modals when clicking outside
window.addEventListener('click', function(event) {
    const authModal = document.getElementById('authModal');
    const forgotPasswordModal = document.getElementById('forgotPasswordModal');
    const otpModal = document.getElementById('otpModal');
    
    if (event.target === authModal) {
        closeAuthModal();
    }
    if (event.target === forgotPasswordModal) {
        closeForgotPasswordModal();
    }
    if (event.target === otpModal) {
        closeOTPModal();
    }
});

// Handle browser back button for modals
window.addEventListener('popstate', function() {
    closeAuthModal();
    closeForgotPasswordModal();
    closeOTPModal();
});

// Export for use in other scripts
window.languageUtils = {
    t,
    switchLanguage,
    getCurrentLanguage: () => currentLanguage
};