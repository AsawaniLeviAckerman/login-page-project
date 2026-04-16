/**
 * Client-side form validation for login page
 * Provides real-time feedback and prevents form submission with invalid data
 */

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    
    // Validation patterns
    const validation = {
        username: {
            required: true,
            minLength: 3,
            maxLength: 50,
            pattern: /^[a-zA-Z0-9_]+$/,
            message: 'Username must be 3-50 characters and contain only letters, numbers, or underscores'
        },
        password: {
            required: true,
            minLength: 6,
            maxLength: 100,
            message: 'Password must be at least 6 characters'
        }
    };
    
    /**
     * Validate username field
     * @returns {boolean} - True if valid, false otherwise
     */
    function validateUsername() {
        const value = usernameInput.value.trim();
        const errorElement = document.getElementById('usernameError');
        let isValid = true;
        let errorMessage = '';
        
        if (!value) {
            isValid = false;
            errorMessage = 'Username is required';
        } else if (value.length < validation.username.minLength) {
            isValid = false;
            errorMessage = `Username must be at least ${validation.username.minLength} characters`;
        } else if (value.length > validation.username.maxLength) {
            isValid = false;
            errorMessage = `Username must not exceed ${validation.username.maxLength} characters`;
        } else if (!validation.username.pattern.test(value)) {
            isValid = false;
            errorMessage = validation.username.message;
        }
        
        if (!isValid) {
            usernameInput.classList.add('error');
            errorElement.textContent = errorMessage;
        } else {
            usernameInput.classList.remove('error');
            errorElement.textContent = '';
        }
        
        return isValid;
    }
    
    /**
     * Validate password field
     * @returns {boolean} - True if valid, false otherwise
     */
    function validatePassword() {
        const value = passwordInput.value;
        const errorElement = document.getElementById('passwordError');
        let isValid = true;
        let errorMessage = '';
        
        if (!value) {
            isValid = false;
            errorMessage = 'Password is required';
        } else if (value.length < validation.password.minLength) {
            isValid = false;
            errorMessage = `Password must be at least ${validation.password.minLength} characters`;
        } else if (value.length > validation.password.maxLength) {
            isValid = false;
            errorMessage = `Password must not exceed ${validation.password.maxLength} characters`;
        }
        
        if (!isValid) {
            passwordInput.classList.add('error');
            errorElement.textContent = errorMessage;
        } else {
            passwordInput.classList.remove('error');
            errorElement.textContent = '';
        }
        
        return isValid;
    }
    
    /**
     * Validate entire form
     * @returns {boolean} - True if all fields are valid
     */
    function validateForm() {
        const isUsernameValid = validateUsername();
        const isPasswordValid = validatePassword();
        
        return isUsernameValid && isPasswordValid;
    }
    
    /**
     * Sanitize input to prevent XSS attacks
     * @param {string} input - Raw input string
     * @returns {string} - Sanitized string
     */
    function sanitizeInput(input) {
        const div = document.createElement('div');
        div.textContent = input;
        return div.innerHTML;
    }
    
    // Event listeners for real-time validation
    if (usernameInput) {
        usernameInput.addEventListener('blur', validateUsername);
        usernameInput.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateUsername();
            }
        });
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('blur', validatePassword);
        passwordInput.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validatePassword();
            }
        });
    }
    
    // Form submission
    if (loginForm) {
        loginForm.addEventListener('submit', function(event) {
            // Run validation
            if (!validateForm()) {
                event.preventDefault();
                
                // Show error notification
                showError('Please fix the errors before submitting');
                return false;
            }
            
            // Sanitize inputs before submission
            if (usernameInput) {
                usernameInput.value = sanitizeInput(usernameInput.value);
            }
            
            // Form is valid, allow submission
            return true;
        });
    }
    
    /**
     * Display error notification
     * @param {string} message - Error message to display
     */
    function showError(message) {
        // Create error element if it doesn't exist
        let errorElement = document.querySelector('.alert-error');
        
        if (!errorElement) {
            errorElement = document.createElement('div');
            errorElement.className = 'alert alert-error';
            
            const loginBox = document.querySelector('.login-box');
            const form = document.getElementById('loginForm');
            
            if (loginBox && form) {
                loginBox.insertBefore(errorElement, form);
            }
        }
        
        errorElement.textContent = message;
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorElement && errorElement.parentNode) {
                errorElement.parentNode.removeChild(errorElement);
            }
        }, 5000);
    }
    
    /**
     * Password strength indicator (optional enhancement)
     */
    function checkPasswordStrength(password) {
        let strength = 0;
        const requirements = [
            { regex: /.{8,}/, message: 'At least 8 characters' },
            { regex: /[0-9]/, message: 'Contains numbers' },
            { regex: /[a-z]/, message: 'Contains lowercase letters' },
            { regex: /[A-Z]/, message: 'Contains uppercase letters' },
            { regex: /[^a-zA-Z0-9]/, message: 'Contains special characters' }
        ];
        
        requirements.forEach(req => {
            if (req.regex.test(password)) strength++;
        });
        
        return {
            score: strength,
            total: requirements.length,
            isStrong: strength >= 4
        };
    }
    
    console.log('Login form validation initialized');
});
