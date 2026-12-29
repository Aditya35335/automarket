// js/cars.js — Inventory Seed, Showroom Cards, Specs Modal, Cart, Wishlist & Dashboard

const ADMIN_EMAIL = "admin@automarket.demo";

function getInitialCars() {
    const carBrands = ["Nova", "Aero", "Quantum", "Apex", "Vanguard", "Stellar", "Zephyr"];
    const carModels = ["X-1", "Viper", "Phantom", "Horizon", "Mach-9", "Wraith", "Spectre"];
    const engines = ["4.0L Twin-Turbo V8", "6.5L Naturally Aspirated V12", "Tri-Motor All-Electric", "3.8L Flat-6 Twin-Turbo"];
    const drivetrains = ["All-Wheel Drive (AWD)", "Rear-Wheel Drive (RWD)"];
    const cities = ["Mumbai", "Bengaluru", "Delhi NCR", "Hyderabad", "Pune", "Chennai"];

    const list = [];
    for (let i = 1; i <= 20; i++) {
        const brand = carBrands[(i - 1) % carBrands.length];
        const model = carModels[(i * 2 - 1) % carModels.length];
        const isElectric = i % 3 === 0;
        const ext = i === 15 ? "jpeg" : "jpg";

        list.push({
            id: i,
            name: `${brand} ${model}`,
            brand,
            price: Math.round(32000000 + ((i * 2370000) % 48000000)),
            hp: 620 + ((i * 37) % 380),
            speed: 205 + ((i * 7) % 55),
            engine: isElectric ? "Tri-Motor All-Electric" : engines[i % engines.length],
            drivetrain: drivetrains[i % drivetrains.length],
            zeroToSixty: (1.9 + ((i % 7) * 0.2)).toFixed(1) + " sec",
            transmission: isElectric ? "Single-Speed Direct Drive" : "8-Speed Dual-Clutch Auto",
            fuel: isElectric ? "105 kWh Solid-State" : "75 L High-Octane",
            city: cities[i % cities.length],
            desc: `Certified ${brand} ${model} hypercar engineered with active aero and precision telemetry.`,
            img: `images/cars/car${i}.${ext}`,
            ownerEmail: "AutoMarket Official"
        });
    }
    return list;
}

function loadCars() {
    let stored = JSON.parse(localStorage.getItem('autoMarketCars'));
    if (!stored || !Array.isArray(stored) || stored.length === 0) {
        stored = getInitialCars();
        localStorage.setItem('autoMarketCars', JSON.stringify(stored));
    }
    return stored;
}

let cars = loadCars();

function formatPrice(price) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price || 0);
}

function renderCars() {
    const carsContainer = document.getElementById('cars');
    if (!carsContainer) return;

    cars = loadCars();
    const activeSession = localStorage.getItem("currentUser");
    const currentUser = activeSession ? JSON.parse(activeSession) : null;

    let htmlContent = '';
    cars.forEach(car => {
        const isAdmin = currentUser && currentUser.email === ADMIN_EMAIL;
        const isOwner = currentUser && currentUser.email === car.ownerEmail;

        htmlContent += `
            <div class="card" style="position: relative;">
                ${isAdmin ? '<span style="position:absolute; top:10px; right:10px; background:#ff0055; color:#fff; font-size:0.7rem; padding:2px 6px; border-radius:5px; z-index:2;">Admin</span>' : ''}
                <img src="${car.img}" alt="${car.name}" onerror="this.src='https://via.placeholder.com/600x400/1f2833/00f7ff?text=AutoMarket'">
                <h3>${car.name}</h3>
                <p><strong>Brand:</strong> ${car.brand || 'Exotic'} &bull; ${car.city || 'India'}</p>
                <div style="display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 0.85rem; color: var(--text-muted);">
                    <span>🏎️ ${car.hp || 650} HP</span>
                    <span>⚡ ${car.speed || 210} MPH</span>
                </div>
                <h4 class="gradient-text" style="font-size: 1.2rem; margin-bottom: 10px;">${formatPrice(car.price)}</h4>
                <button onclick="showDetails(${car.id})" class="main-btn" style="width: 100%; padding: 10px;">View Specifications</button>
                ${(isAdmin || isOwner) ? `<button onclick="deleteCar(${car.id})" style="width: 100%; margin-top: 10px; padding: 8px; background: rgba(255, 0, 85, 0.2); border: 1px solid #ff0055; color: #ff0055; border-radius: 6px; cursor: pointer;">Delete Vehicle</button>` : ''}
            </div>
        `;
    });

    carsContainer.innerHTML = htmlContent;
}

window.showDetails = function(carId) {
    cars = loadCars();
    const car = cars.find(c => c.id === carId);
    if (!car) return;

    const activeSession = localStorage.getItem("currentUser");
    const currentUser = activeSession ? JSON.parse(activeSession) : null;
    let actionButtons = '';

    if (currentUser && (currentUser.role === "Buyer" || currentUser.role === "Admin")) {
        actionButtons = `
            <button onclick="addToCart(${car.id})" class="main-btn" style="flex: 2; padding: 15px; font-size: 1.05rem;">Add to Cart 🛒</button>
            <button onclick="addToWishlist(${car.id})" class="main-btn" style="flex: 1; padding: 15px; border-color: #ff0055; color: #ff0055; box-shadow: none;">❤️ Save</button>
        `;
    } else if (!currentUser) {
        actionButtons = `<button onclick="window.location='login.html'" class="main-btn" style="width: 100%;">Login to Purchase</button>`;
    } else {
        actionButtons = `<button onclick="switchRole('Buyer')" class="main-btn" style="width: 100%;">Switch to Buyer Mode to Purchase</button>`;
    }

    closeModal();
    const modal = document.createElement('div');
    modal.className = 'modal';
    modal.id = 'carModal';
    modal.style.cssText = 'z-index:9999;display:flex;align-items:center;justify-content:center;position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,0.82);backdrop-filter:blur(10px);';

    modal.innerHTML = `
        <div class="modal-content" style="background: rgba(10, 14, 23, 0.96); border: 1px solid var(--primary); border-radius: 20px; box-shadow: 0 25px 50px rgba(0,0,0,0.8); max-width: 800px; width: 95%; max-height: 92vh; overflow-y: auto; position: relative;">
            <style>
                .spec-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 18px 0; }
                .spec-box { background: rgba(255,255,255,0.05); padding: 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.06); text-align: center; }
                .spec-box span { color: var(--primary); font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 5px; }
                .spec-box strong { font-size: 1rem; color: #fff; }
            </style>
            <span onclick="closeModal()" style="position: absolute; top: 15px; right: 20px; font-size: 32px; cursor: pointer; color: #fff; text-shadow: 0 0 10px #000; z-index: 10;">&times;</span>
            <div style="position: relative; height: 280px; width: 100%;">
                <img src="${car.img}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.src='https://via.placeholder.com/800x400/1f2833/00f7ff?text=Vehicle+Image'">
                <div style="position: absolute; bottom: 0; left: 0; width: 100%; height: 90px; background: linear-gradient(transparent, rgba(10,14,23,1));"></div>
            </div>
            <div style="padding: 28px;">
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 18px; flex-wrap: wrap; gap: 10px;">
                    <div>
                        <p style="color: var(--primary); margin-bottom: 5px; font-weight: bold; letter-spacing: 2px; text-transform: uppercase;">${car.brand || 'AutoMarket'}</p>
                        <h2 style="font-size: 2.2rem; line-height: 1.05; margin: 0;">${car.name}</h2>
                    </div>
                    <h3 class="gradient-text" style="font-size: 1.9rem; margin: 0;">${formatPrice(car.price)}</h3>
                </div>
                <div class="spec-grid">
                    <div class="spec-box"><span>Engine / Powertrain</span><strong>${car.engine || 'Twin-Turbo V8'}</strong></div>
                    <div class="spec-box"><span>Power Output</span><strong>${car.hp || 650} HP</strong></div>
                    <div class="spec-box"><span>Top Speed</span><strong>${car.speed || 210} MPH</strong></div>
                    <div class="spec-box"><span>0 - 60 MPH</span><strong>${car.zeroToSixty || '2.6 sec'}</strong></div>
                    <div class="spec-box"><span>Transmission</span><strong>${car.transmission || '8-Speed DCT'}</strong></div>
                    <div class="spec-box"><span>Drivetrain</span><strong>${car.drivetrain || 'AWD'}</strong></div>
                </div>
                <div style="margin-bottom: 24px; padding: 14px; background: rgba(0, 247, 255, 0.05); border-left: 3px solid var(--primary); border-radius: 5px;">
                    <p style="color: var(--text-muted); font-size: 0.9rem;"><strong>Listed by:</strong> ${car.ownerEmail || 'AutoMarket Official'} &bull; <strong>Location:</strong> ${car.city || 'India'}</p>
                    <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 6px;">${car.desc || 'Vehicle is certified and verified by AutoMarket Authenticity Guarantee.'}</p>
                </div>
                <div style="display: flex; gap: 15px; width: 100%;">
                    ${actionButtons}
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
};

window.closeModal = function() {
    const modal = document.getElementById('carModal');
    if (modal) modal.remove();
};

window.deleteCar = function(carId) {
    if (confirm("Permanently delete this vehicle listing?")) {
        cars = loadCars().filter(c => c.id !== carId);
        localStorage.setItem('autoMarketCars', JSON.stringify(cars));
        renderCars();
        if (typeof showToast === 'function') showToast("Vehicle removed.", "success");
    }
};

window.addToCart = function(carId) {
    const cart = JSON.parse(localStorage.getItem('autoCart')) || [];
    if (!cart.includes(carId)) {
        cart.push(carId);
        localStorage.setItem('autoCart', JSON.stringify(cart));
        if (typeof showToast === 'function') showToast("Vehicle secured in Cart! 🛒", "success");
    } else {
        if (typeof showToast === 'function') showToast("Vehicle is already in your Cart.", "error");
    }
    closeModal();
};

window.addToWishlist = function(carId) {
    const wishlist = JSON.parse(localStorage.getItem('autoWishlist')) || [];
    if (!wishlist.includes(carId)) {
        wishlist.push(carId);
        localStorage.setItem('autoWishlist', JSON.stringify(wishlist));
        if (typeof showToast === 'function') showToast("Added to Wishlist! ❤️", "success");
    } else {
        if (typeof showToast === 'function') showToast("Already in your Wishlist.", "error");
    }
};

window.removeFromCart = function(carId) {
    const cart = (JSON.parse(localStorage.getItem('autoCart')) || []).filter(id => id !== carId);
    localStorage.setItem('autoCart', JSON.stringify(cart));
    renderCart();
    if (typeof showToast === 'function') showToast("Removed from Cart.", "success");
};

window.checkoutCart = function() {
    const cart = JSON.parse(localStorage.getItem('autoCart')) || [];
    if (cart.length === 0) {
        if (typeof showToast === 'function') showToast("Your cart is empty.", "error");
        return;
    }
    localStorage.setItem('autoCart', JSON.stringify([]));
    renderCart();
    if (typeof showToast === 'function') showToast("Order reservation confirmed! Dealer will contact you.", "success");
};

function renderCart() {
    const cartContainer = document.getElementById('cart');
    if (!cartContainer) return;

    const allCars = loadCars();
    const cartIds = JSON.parse(localStorage.getItem('autoCart')) || [];
    const items = allCars.filter(c => cartIds.includes(c.id));

    let subtotal = 0;
    if (items.length === 0) {
        cartContainer.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 50px; border: 1px dashed rgba(255,255,255,0.2); border-radius: 15px;">Your garage cart is currently empty. <a href="showroom.html" style="color: var(--primary);">Explore Showroom &rarr;</a></p>`;
    } else {
        cartContainer.innerHTML = items.map(car => {
            subtotal += Number(car.price) || 0;
            return `
                <div class="card" style="width: 100%; flex-direction: row; align-items: center; gap: 20px; flex-wrap: wrap;">
                    <img src="${car.img}" alt="${car.name}" style="width: 180px; height: 120px; margin-bottom: 0;" onerror="this.src='https://via.placeholder.com/600x400/1f2833/00f7ff?text=AutoMarket'">
                    <div style="flex: 1; min-width: 200px;">
                        <h3 style="margin-bottom: 4px;">${car.name}</h3>
                        <p style="margin-bottom: 6px;">${car.brand || 'Exotic'} &bull; ${car.hp || 650} HP &bull; ${car.city || 'India'}</p>
                        <h4 class="gradient-text" style="font-size: 1.25rem;">${formatPrice(car.price)}</h4>
                    </div>
                    <button onclick="removeFromCart(${car.id})" style="margin-top: 0; background: rgba(255,0,85,0.18); border: 1px solid #ff0055; color: #ff0055; padding: 10px 18px;">Remove</button>
                </div>
            `;
        }).join('');
    }

    const fee = Math.round(subtotal * 0.005);
    const total = subtotal + fee;
    const subEl = document.getElementById('cart-subtotal');
    const feeEl = document.getElementById('cart-fee');
    const totEl = document.getElementById('cart-total');
    if (subEl) subEl.textContent = formatPrice(subtotal);
    if (feeEl) feeEl.textContent = formatPrice(fee);
    if (totEl) totEl.textContent = formatPrice(total);
}

window.removeFromWishlist = function(carId) {
    const wishlist = (JSON.parse(localStorage.getItem('autoWishlist')) || []).filter(id => id !== carId);
    localStorage.setItem('autoWishlist', JSON.stringify(wishlist));
    renderWishlist();
    if (typeof showToast === 'function') showToast("Removed from Wishlist.", "success");
};

window.moveWishlistToCart = function(carId) {
    addToCart(carId);
    removeFromWishlist(carId);
};

function renderWishlist() {
    const wlContainer = document.getElementById('wishlist');
    if (!wlContainer) return;

    const allCars = loadCars();
    const wlIds = JSON.parse(localStorage.getItem('autoWishlist')) || [];
    const items = allCars.filter(c => wlIds.includes(c.id));

    if (items.length === 0) {
        wlContainer.innerHTML = `<p style="color: var(--text-muted); text-align: center; width: 100%; padding: 50px;">Your wishlist is currently empty. Head to the <a href="showroom.html" style="color: var(--primary);">Showroom</a> to find your dream car!</p>`;
        return;
    }

    wlContainer.innerHTML = items.map(car => `
        <div class="card">
            <img src="${car.img}" alt="${car.name}" onerror="this.src='https://via.placeholder.com/600x400/1f2833/00f7ff?text=AutoMarket'">
            <h3>${car.name}</h3>
            <p><strong>Brand:</strong> ${car.brand || 'Exotic'} &bull; ${car.hp || 650} HP</p>
            <h4 class="gradient-text" style="font-size: 1.2rem; margin-bottom: 12px;">${formatPrice(car.price)}</h4>
            <div style="display: flex; gap: 10px; margin-top: auto;">
                <button onclick="moveWishlistToCart(${car.id})" style="flex: 1;">Move to Cart</button>
                <button onclick="removeFromWishlist(${car.id})" style="background: rgba(255,0,85,0.2); border: 1px solid #ff0055; color: #ff0055;">Remove</button>
            </div>
        </div>
    `).join('');
}

function renderDashboard() {
    const listingsEl = document.getElementById('stat-listings');
    const volumeEl = document.getElementById('stat-volume');
    const avgHpEl = document.getElementById('stat-avghp');
    if (!listingsEl && !volumeEl && !avgHpEl) return;

    const allCars = loadCars();
    const totalValueCr = (allCars.reduce((acc, c) => acc + (Number(c.price) || 0), 0) / 10000000).toFixed(1);
    const avgHp = allCars.length ? Math.round(allCars.reduce((acc, c) => acc + (Number(c.hp) || 0), 0) / allCars.length) : 0;

    if (listingsEl) listingsEl.textContent = String(allCars.length);
    if (volumeEl) volumeEl.textContent = `₹${totalValueCr} Cr`;
    if (avgHpEl) avgHpEl.textContent = `${avgHp} HP`;

    const analyticsBody = document.getElementById('analytics-table-body');
    if (analyticsBody) {
        analyticsBody.innerHTML = allCars.slice(0, 8).map(c => `
            <tr style="border-bottom: 1px solid rgba(255,255,255,0.06);">
                <td style="padding: 10px 12px;">${c.name}</td>
                <td style="padding: 10px 12px; color: var(--text-muted);">${c.brand}</td>
                <td style="padding: 10px 12px;">${c.hp} HP</td>
                <td style="padding: 10px 12px;">${c.speed} MPH</td>
                <td style="padding: 10px 12px; color: var(--primary); font-weight: 600;">${formatPrice(c.price)}</td>
            </tr>
        `).join('');
    }
}

window.toggleAnalytics = function() {
    const panel = document.getElementById('analytics-panel');
    if (panel) {
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }
};

document.addEventListener('DOMContentLoaded', () => {
    renderCars();
    renderCart();
    renderWishlist();
    renderDashboard();
});
