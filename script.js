document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('authForm');

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Validate email
    function validateEmail(email) {
        return emailRegex.test(email);
    }

    // Validate password
    function validatePassword(password) {
        return password.length >= 6;
    }

    if (!loginForm) {
        return;
    }

    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const emailInput = loginForm.querySelector('input[type="email"]');
        const passwordInput = loginForm.querySelector('input[type="password"]');
        const emailError = loginForm.querySelector('.error:first-of-type');
        const passwordError = loginForm.querySelectorAll('.error')[1];
        const successMessage = document.getElementById('authSuccessMessage');

        let isValid = true;

        const email = emailInput.value.trim();
        if (!email) {
            emailError.textContent = 'Email is required';
            emailInput.classList.add('error');
            isValid = false;
        } else if (!validateEmail(email)) {
            emailError.textContent = 'Please enter a valid email address';
            emailInput.classList.add('error');
            isValid = false;
        } else {
            emailError.textContent = '';
            emailInput.classList.remove('error');
        }

        const password = passwordInput.value;
        if (!password) {
            passwordError.textContent = 'Password is required';
            passwordInput.classList.add('error');
            isValid = false;
        } else if (!validatePassword(password)) {
            passwordError.textContent = 'Password must be at least 6 characters';
            passwordInput.classList.add('error');
            isValid = false;
        } else {
            passwordError.textContent = '';
            passwordInput.classList.remove('error');
        }

        if (isValid) {
            const rememberMe = loginForm.querySelector('input[name="remember"]').checked;
            // Send login request to backend
            fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            })
            .then(async (response) => {
                const data = await response.json();
                if (!response.ok) {
                    // Show backend error
                    successMessage.textContent = '';
                    emailError.textContent = '';
                    passwordError.textContent = '';
                    if (data.error && data.error.toLowerCase().includes('email')) {
                        emailError.textContent = data.error;
                    } else if (data.error && data.error.toLowerCase().includes('password')) {
                        passwordError.textContent = data.error;
                    } else {
                        successMessage.textContent = data.error || 'Login failed';
                        successMessage.classList.add('show');
                    }
                    return;
                }
                // Store JWT and user info
                localStorage.setItem('jwtToken', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                successMessage.textContent = `Welcome, ${data.user.name || email}! Redirecting...`;
                successMessage.classList.add('show');
                setTimeout(() => {
                    window.location.href = 'index1.html';
                }, 1200);
            })
            .catch((err) => {
                successMessage.textContent = 'Network error. Please try again.';
                successMessage.classList.add('show');
            });
        }
    });

    const inputs = loginForm.querySelectorAll('input[type="email"], input[type="password"]');
    inputs.forEach(input => {
        input.addEventListener('input', () => {
            const errorSpan = input.parentElement.querySelector('.error');
            if (errorSpan) {
                errorSpan.textContent = '';
                input.classList.remove('error');
            }
        });
    });
});
