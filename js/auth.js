// js/auth.js — Session, Demo Auth, Role Switcher, and Toast Notifications

const toastStyles = document.createElement('style');
toastStyles.innerHTML = `
    .toast-container { position: fixed; top: 30px; right: 30px; z-index: 99999; display: flex; flex-direction: column; gap: 10px; }
    .toast { padding: 15px 25px; background: rgba(10, 14, 23, 0.92); backdrop-filter: blur(10px); border-radius: 10px; color: #fff; font-family: 'Poppins', sans-serif; box-shadow: 0 10px 30px rgba(0,0,0,0.5); transform: translateX(120%); transition: transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275); display: flex; align-items: center; gap: 12px; border: 1px solid rgba(255,255,255,0.1); }
    .toast.show { transform: translateX(0); }
    .toast.success { border-left: 4px solid #00f7ff; box-shadow: 0 5px 20px rgba(0,247,255,0.2); }
    .toast.error { border-left: 4px solid #ff0055; box-shadow: 0 5px 20px rgba(255,0,85,0.2); }
`;
document.head.appendChild(toastStyles);

function getToastContainer() {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    return container;
}

window.showToast = function(message, type = 'success') {
    const toastContainer = getToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? '✅' : '⚠️';
    toast.innerHTML = `<span style="font-size: 1.2rem;">${icon}</span> <strong>${message}</strong>`;

    toastContainer.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 50);
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 400);
    }, 3000);
};

const AUTH_ADMIN = "admin@automarket.demo";

// Seed ready-to-test demo accounts if absent
(function seedDemoAccounts() {
    const defaults = [
        { email: "buyer@automarket.demo", pass: "Buyer@123", role: "Buyer" },
        { email: "seller@automarket.demo", pass: "Seller@123", role: "Seller" },
        { email: "admin@automarket.demo", pass: "Admin@123", role: "Admin" }
    ];
    defaults.forEach(acc => {
        if (!localStorage.getItem(acc.email)) {
            localStorage.setItem(acc.email, JSON.stringify(acc));
        }
    });
})();

window.signup = function(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const pass = document.getElementById("password").value;
    const role = document.getElementById("role").value;

    if (!role) return showToast("Please select if you are a Buyer or Seller.", "error");

    const userData = { email, pass, role };
    localStorage.setItem(email, JSON.stringify(userData));

    showToast(`Profile created as ${role}!`, 'success');
    setTimeout(() => { window.location.href = "login.html"; }, 1200);
};

window.login = function(event) {
    event.preventDefault();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const pass = document.getElementById("password").value;
    const savedData = localStorage.getItem(email);

    if (savedData) {
        const user = JSON.parse(savedData);
        if (user.pass === pass) {
            if (email === AUTH_ADMIN) user.role = "Admin";
            localStorage.setItem("currentUser", JSON.stringify(user));
            showToast("Access Granted. Welcome back!", 'success');
            setTimeout(() => { window.location.href = "index.html"; }, 900);
        } else {
            showToast("Access Denied: Incorrect password.", "error");
        }
    } else {
        showToast("Account not found. Please register or use a demo login.", "error");
    }
};

window.fillDemoLogin = function(email, pass) {
    const emailEl = document.getElementById("email");
    const passEl = document.getElementById("password");
    if (emailEl && passEl) {
        emailEl.value = email;
        passEl.value = pass;
        showToast(`Loaded demo credentials for ${email}`, 'success');
    }
};

window.logout = function() {
    localStorage.removeItem("currentUser");
    showToast("Signed out successfully.", "success");
    setTimeout(() => { window.location.href = "index.html"; }, 700);
};

window.switchRole = function(newRole) {
    const activeSession = JSON.parse(localStorage.getItem("currentUser"));
    if (activeSession) {
        activeSession.role = newRole;
        localStorage.setItem("currentUser", JSON.stringify(activeSession));

        const permanentRecord = JSON.parse(localStorage.getItem(activeSession.email));
        if (permanentRecord) {
            permanentRecord.role = newRole;
            localStorage.setItem(activeSession.email, JSON.stringify(permanentRecord));
        }

        showToast(`Switched to ${newRole} Mode!`, 'success');
        setTimeout(() => { window.location.reload(); }, 800);
    }
};

function checkAuthAndUpdateNav() {
    const activeSession = localStorage.getItem("currentUser");
    if (activeSession && (window.location.pathname.includes('login.html') || window.location.pathname.includes('signup.html'))) {
        window.location.href = "index.html";
        return;
    }

    const nav = document.querySelector("nav");
    const loginLink = document.querySelector('nav a[href="login.html"]');

    if (activeSession && nav && loginLink) {
        const user = JSON.parse(activeSession);

        if ((user.role === "Buyer" || user.role === "Admin") && !document.querySelector('nav a[href="cart.html"]')) {
            nav.insertAdjacentHTML('afterbegin', `<a href="cart.html" class="nav-link">🛒 Cart</a>`);
            nav.insertAdjacentHTML('afterbegin', `<a href="wishlist.html" class="nav-link">❤️ Wishlist</a>`);
        }
        if ((user.role === "Seller" || user.role === "Admin") && !document.querySelector('nav a[href="sell.html"]')) {
            nav.insertAdjacentHTML('afterbegin', `<a href="sell.html" class="nav-link">➕ Sell Vehicle</a>`);
        }

        const initial = user.email.charAt(0).toUpperCase();
        const username = user.email.split('@')[0];

        const roleSpecificLinks = user.role === "Seller" || user.role === "Admin" ?
            `<div style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); text-align: left; cursor: pointer;" onclick="window.location='dashboard.html'">📊 Seller Dashboard</div>` :
            `<div style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); text-align: left; cursor: pointer;" onclick="window.location='cart.html'">📦 My Orders</div>
               <div style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); text-align: left; cursor: pointer;" onclick="window.location='wishlist.html'">❤️ Saved Cars</div>`;

        const roleToggle = user.role === "Buyer" ?
            `<div onclick="switchRole('Seller')" style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); text-align: left; cursor: pointer; color: var(--primary);">🔄 Switch to Seller Mode</div>` :
            `<div onclick="switchRole('Buyer')" style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05); text-align: left; cursor: pointer; color: var(--primary);">🔄 Switch to Buyer Mode</div>`;

        const profileDiv = document.createElement("div");
        profileDiv.style.position = "relative";
        profileDiv.style.display = "inline-block";
        profileDiv.style.marginLeft = "15px";

        profileDiv.innerHTML = `
            <div class="profile-avatar" style="width: 40px; height: 40px; border-radius: 50%; background: linear-gradient(45deg, var(--primary), var(--secondary)); display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; cursor: pointer; border: 2px solid #fff;">
                ${initial}
            </div>
            <div class="profile-dropdown" style="position: absolute; right: 0; top: 50px; background: rgba(10,14,23,0.96); width: 220px; border: 1px solid var(--glass-border); border-top: 2px solid var(--primary); border-radius: 12px; backdrop-filter: blur(15px); display: none; z-index: 1000; overflow: hidden;">
                <div style="text-align: center; padding: 18px 18px 10px; background: rgba(255,255,255,0.02);">
                    <strong style="color: #fff; display: block;">@${username}</strong>
                    <span style="font-size: 0.75rem; color: #000; background: var(--primary); padding: 3px 8px; border-radius: 12px; font-weight: bold; margin-top: 5px; display: inline-block;">${user.role}</span>
                </div>
                <div style="font-size: 0.9rem; color: var(--text-muted);">
                    ${roleSpecificLinks}
                    ${user.role !== "Admin" ? roleToggle : ''}
                </div>
                <div style="padding: 15px;">
                    <button onclick="logout()" style="padding: 10px 15px; border-radius: 8px; background: rgba(255, 0, 85, 0.1); color: #ff0055; width: 100%; cursor: pointer; font-weight: bold; transition: 0.3s; border: 1px solid rgba(255,0,85,0.3);">Sign Out</button>
                </div>
            </div>
        `;

        const dropdown = profileDiv.querySelector('.profile-dropdown');
        profileDiv.addEventListener('mouseenter', () => dropdown.style.display = 'block');
        profileDiv.addEventListener('mouseleave', () => dropdown.style.display = 'none');
        profileDiv.querySelector('.profile-avatar').addEventListener('click', () => {
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });

        nav.replaceChild(profileDiv, loginLink);
    }
}

document.addEventListener('DOMContentLoaded', checkAuthAndUpdateNav);
