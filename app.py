"""
Main Flask application for the Login Page project.
Implements secure authentication with session management.
"""
from flask import Flask, render_template, request, redirect, url_for, flash, session
from werkzeug.security import generate_password_hash, check_password_hash
from functools import wraps
import os
import time

from config import config

# Initialize Flask app
app = Flask(__name__)
app.config.from_object(config)

# In-memory storage for demo purposes
# In production, use a proper database
users_db = {
    'admin': {
        'username': 'admin',
        'password_hash': generate_password_hash('admin123'),
        'role': 'admin'
    },
    'user': {
        'username': 'user',
        'password_hash': generate_password_hash('user123'),
        'role': 'user'
    }
}

# Track login attempts (in-memory for demo)
login_attempts = {}


def login_required(f):
    """Decorator to protect routes that require authentication."""
    @wraps(f)
    def decorated_function(*args, **kwargs):
        if 'logged_in' not in session:
            flash('Please log in to access this page.', 'warning')
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return decorated_function


def check_login_attempts(username):
    """Check if user has exceeded maximum login attempts."""
    if username in login_attempts:
        attempts, timestamp = login_attempts[username]
        # Reset attempts if timeout has passed
        if time.time() - timestamp > config.LOGIN_ATTEMPT_TIMEOUT:
            del login_attempts[username]
            return False
        return attempts >= config.MAX_LOGIN_ATTEMPTS
    return False


def record_login_attempt(username, success):
    """Record login attempt for rate limiting."""
    current_time = time.time()
    
    if username in login_attempts:
        attempts, timestamp = login_attempts[username]
        # Reset if timeout has passed
        if current_time - timestamp > config.LOGIN_ATTEMPT_TIMEOUT:
            login_attempts[username] = (1 if not success else 0, current_time)
        else:
            login_attempts[username] = (attempts + (1 if not success else 0), timestamp)
    else:
        login_attempts[username] = (1 if not success else 0, current_time)


@app.route('/')
def index():
    """Redirect to login page."""
    return redirect(url_for('login'))


@app.route('/login', methods=['GET', 'POST'])
def login():
    """Handle login page and authentication."""
    # If already logged in, redirect to dashboard
    if 'logged_in' in session:
        return redirect(url_for('dashboard'))
    
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '')
        
        # Check for excessive login attempts
        if check_login_attempts(username):
            flash(f'Too many failed login attempts. Please try again after {config.LOGIN_ATTEMPT_TIMEOUT // 60} minutes.', 'error')
            return render_template('index.html', username=username)
        
        # Validate input
        if not username or not password:
            flash('Please enter both username and password.', 'error')
            return render_template('index.html', username=username)
        
        # Check if user exists
        user = users_db.get(username)
        
        if user and check_password_hash(user['password_hash'], password):
            # Successful login
            login_attempts.pop(username, None)  # Clear failed attempts
            session.clear()
            session['logged_in'] = True
            session['username'] = username
            session['role'] = user['role']
            session.permanent = True
            
            flash('Login successful! Welcome back.', 'success')
            return redirect(url_for('dashboard'))
        else:
            # Failed login
            record_login_attempt(username, False)
            attempts = login_attempts.get(username, (0, 0))[0]
            remaining = config.MAX_LOGIN_ATTEMPTS - attempts
            
            if remaining > 0:
                flash(f'Invalid username or password. {remaining} attempt(s) remaining.', 'error')
            else:
                flash(f'Account temporarily locked. Please try again after {config.LOGIN_ATTEMPT_TIMEOUT // 60} minutes.', 'error')
            
            return render_template('index.html', username=username)
    
    return render_template('index.html', username='')


@app.route('/dashboard')
@login_required
def dashboard():
    """Protected dashboard page."""
    return render_template('dashboard.html', username=session.get('username'), role=session.get('role'))


@app.route('/logout')
def logout():
    """Handle user logout."""
    session.clear()
    flash('You have been logged out successfully.', 'info')
    return redirect(url_for('login'))


@app.errorhandler(404)
def page_not_found(e):
    """Handle 404 errors."""
    return render_template('404.html'), 404


@app.errorhandler(500)
def internal_server_error(e):
    """Handle 500 errors."""
    return render_template('500.html'), 500


if __name__ == '__main__':
    print("=" * 50)
    print("Login Page Application")
    print("=" * 50)
    print(f"Environment: {config}")
    print(f"Debug Mode: {app.debug}")
    print("=" * 50)
    print("Test Credentials:")
    print("  Username: admin | Password: admin123")
    print("  Username: user   | Password: user123")
    print("=" * 50)
    
    app.run(host='0.0.0.0', port=5000, debug=True)
