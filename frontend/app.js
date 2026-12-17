// Bank Simulation Frontend
class BankApp {
    constructor() {
        this.currentPage = 'register';
        this.init();
    }

    init() {
        this.render();
    }

    render() {
        const app = document.getElementById('app');
        
        if (this.currentPage === 'register') {
            app.innerHTML = `
                <h1>Create Account</h1>
                <form id="registerForm">
                    <div class="form-group">
                        <label for="username">Username:</label>
                        <input type="text" id="username" name="username" required>
                    </div>
                    <div class="form-group">
                        <label for="email">Email:</label>
                        <input type="email" id="email" name="email" required>
                    </div>
                    <div class="form-group">
                        <label for="phone">Phone:</label>
                        <input type="tel" id="phone" name="phone">
                    </div>
                    <div class="form-group">
                        <label for="password">Password:</label>
                        <input type="password" id="password" name="password" required>
                    </div>
                    <button type="submit">Register</button>
                    <div id="message"></div>
                </form>
                <p style="margin-top: 1rem;">
                    Already have an account? 
                    <a href="#" onclick="app.showLogin()" style="color: #667eea;">Login here</a>
                </p>
            `;
            this.attachRegisterListener();
        } else if (this.currentPage === 'login') {
            app.innerHTML = `
                <h1>Login</h1>
                <form id="loginForm">
                    <div class="form-group">
                        <label for="username">Username:</label>
                        <input type="text" id="username" name="username" required>
                    </div>
                    <div class="form-group">
                        <label for="password">Password:</label>
                        <input type="password" id="password" name="password" required>
                    </div>
                    <button type="submit">Login</button>
                    <div id="message"></div>
                </form>
                <p style="margin-top: 1rem;">
                    Don't have an account? 
                    <a href="#" onclick="app.showRegister()" style="color: #667eea;">Register here</a>
                </p>
            `;
            this.attachLoginListener();
        } else if (this.currentPage === 'dashboard') {
            app.innerHTML = `
                <h1>User Dashboard</h1>
                <div style="margin: 2rem 0;">
                    <button id="checkBalanceBtn" onclick="app.checkBalance()">Check Balance</button>
                    <button id="logoutBtn" onclick="app.logout()" style="background: #e53e3e; margin-left: 1rem;">Logout</button>
                </div>
                <div id="balanceResult"></div>
                <div id="partyAnimation"></div>
            `;
        }
    }

    attachRegisterListener() {
        const form = document.getElementById('registerForm');
        const messageDiv = document.getElementById('message');
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            try {
                const response = await fetch('http://localhost:5000/register', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    messageDiv.innerHTML = `<div class="success">${result.message}</div>`;
                    setTimeout(() => this.showLogin(), 2000);
                } else {
                    messageDiv.innerHTML = `<div class="error">${result.error}</div>`;
                }
            } catch (error) {
                messageDiv.innerHTML = `<div class="error">Network error. Please try again.</div>`;
            }
        });
    }

    attachLoginListener() {
        const form = document.getElementById('loginForm');
        const messageDiv = document.getElementById('message');
        
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const formData = new FormData(form);
            const data = Object.fromEntries(formData);
            
            try {
                const response = await fetch('http://localhost:5000/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    credentials: 'include',
                    body: JSON.stringify(data)
                });
                
                const result = await response.json();
                
                if (response.ok) {
                    messageDiv.innerHTML = `<div class="success">${result.message}</div>`;
                    setTimeout(() => this.showDashboard(), 1500);
                } else {
                    messageDiv.innerHTML = `<div class="error">${result.error}</div>`;
                }
            } catch (error) {
                messageDiv.innerHTML = `<div class="error">Network error. Please try again.</div>`;
            }
        });
    }

    showRegister() {
        this.currentPage = 'register';
        this.render();
    }

    showLogin() {
        this.currentPage = 'login';
        this.render();
    }

    showDashboard() {
        this.currentPage = 'dashboard';
        this.render();
    }

    async checkBalance() {
        const balanceResult = document.getElementById('balanceResult');
        const partyAnimation = document.getElementById('partyAnimation');
        const checkBalanceBtn = document.getElementById('checkBalanceBtn');
        
        // Show loading state
        checkBalanceBtn.innerHTML = '<span class="loading"></span> Checking...';
        checkBalanceBtn.disabled = true;
        
        try {
            const response = await fetch('http://localhost:5000/balance', {
                method: 'GET',
                credentials: 'include'
            });
            
            const result = await response.json();
            
            if (response.ok) {
                balanceResult.innerHTML = `
                    <div class="success" style="background: #38a169; color: white; padding: 1rem; border-radius: 5px; margin-top: 1rem;">
                        <h3>Your balance is: $${parseFloat(result.balance).toLocaleString()}</h3>
                    </div>
                `;
                this.showPartyAnimation();
            } else {
                balanceResult.innerHTML = `<div class="error">${result.error}</div>`;
            }
        } catch (error) {
            balanceResult.innerHTML = `<div class="error">Network error. Please try again.</div>`;
        } finally {
            // Reset button state
            checkBalanceBtn.innerHTML = 'Check Balance';
            checkBalanceBtn.disabled = false;
        }
    }

    showPartyAnimation() {
        const partyAnimation = document.getElementById('partyAnimation');
        partyAnimation.innerHTML = `
            <div class="confetti-container">
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
                <div class="confetti"></div>
            </div>
        `;
        
        // Remove animation after 3 seconds
        setTimeout(() => {
            partyAnimation.innerHTML = '';
        }, 3000);
    }

    async logout() {
        try {
            const response = await fetch('http://localhost:5000/logout', {
                method: 'POST',
                credentials: 'include'
            });
            
            if (response.ok) {
                this.showLogin();
            }
        } catch (error) {
            console.error('Logout error:', error);
            this.showLogin();
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new BankApp();
});
