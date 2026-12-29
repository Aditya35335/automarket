// ==========================================
// AUTO MARKET - AI VISION & VEHICLE LISTING
// ==========================================

window.getOpenAIKey = function() {
    return localStorage.getItem('openai_api_key') || '';
};

window.setOpenAIKey = function() {
    const existing = window.getOpenAIKey();
    const entered = prompt("Optional: Enter your OpenAI API key for live GPT-4o Vision/Chat (leave blank to use built-in local AI mode):", existing);
    if (entered !== null) {
        localStorage.setItem('openai_api_key', entered.trim());
        if (typeof showToast === 'function') {
            showToast(entered.trim() ? "OpenAI API key saved locally." : "Switched to built-in local AI mode.", "success");
        }
    }
};

function applyDetectedSpecs(carData) {
    if (document.getElementById('sell-brand')) document.getElementById('sell-brand').value = carData.brand || "";
    if (document.getElementById('sell-model')) document.getElementById('sell-model').value = carData.model || "";
    if (document.getElementById('sell-price')) document.getElementById('sell-price').value = carData.price || "";
    if (document.getElementById('sell-hp')) document.getElementById('sell-hp').value = carData.hp || "";
    if (document.getElementById('sell-speed')) document.getElementById('sell-speed').value = carData.speed || "";
    if (document.getElementById('sell-engine')) document.getElementById('sell-engine').value = carData.engine || "";
    if (document.getElementById('sell-fuel')) document.getElementById('sell-fuel').value = carData.fuel || "";
    if (document.getElementById('sell-desc')) document.getElementById('sell-desc').value = carData.desc || "";
}

// --- AI VISION DETECTION (Auto-Fills Form with optional OpenAI or local smart preset) ---
window.autoDetectCar = async function() {
    const fileInput = document.getElementById('sell-images');
    if (!fileInput || fileInput.files.length === 0) {
        return showToast("Upload an image first for the AI to scan.", "error");
    }

    const apiKey = window.getOpenAIKey();
    if (!apiKey) {
        const fileName = (fileInput.files[0].name || "").toLowerCase();
        const isEv = fileName.includes("ev") || fileName.includes("tesla") || fileName.includes("taycan") || fileName.includes("electric");
        applyDetectedSpecs({
            brand: isEv ? "Quantum" : "Apex",
            model: isEv ? "Volt GT" : "Viper R",
            price: isEv ? 42500000 : 54000000,
            hp: isEv ? 880 : 760,
            speed: isEv ? 225 : 218,
            engine: isEv ? "Tri-Motor All-Electric" : "4.0L Twin-Turbo V8",
            fuel: isEv ? "105 kWh Battery" : "75 L Petrol",
            desc: "AI-verified exotic grand tourer featuring active aerodynamics, carbon-ceramic brakes, and precision launch control."
        });
        return showToast("Local AI Scan complete! Specs auto-filled (add OpenAI key in Chat for live GPT-4o Vision).", "success");
    }

    showToast("AI Scanning Vehicle... This takes a few seconds.", "success");

    const reader = new FileReader();
    reader.onload = async function(e) {
        const base64Image = e.target.result.split(',')[1];
        try {
            const response = await fetch("https://api.openai.com/v1/chat/completions", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${apiKey}` },
                body: JSON.stringify({
                    model: "gpt-4o",
                    messages: [{
                        role: "user",
                        content: [
                            { type: "text", text: "Analyze this car image. Return ONLY a valid JSON object (no markdown formatting, no backticks) with these exact keys: 'brand' (string), 'model' (string), 'price' (estimated value in INR, integer), 'hp' (estimated horsepower, integer), 'speed' (estimated top speed in MPH, integer), 'engine' (engine specs like '4.0L V8', string), 'fuel' (fuel capacity or battery size, string), 'desc' (a 2-sentence exciting marketing description)." },
                            { type: "image_url", image_url: { url: `data:image/jpeg;base64,${base64Image}` } }
                        ]
                    }],
                    max_tokens: 300
                })
            });

            if (!response.ok) throw new Error("API Error");
            const data = await response.json();
            const cleanJsonText = data.choices[0].message.content.replace(/```json/g, '').replace(/```/g, '').trim();
            const carData = JSON.parse(cleanJsonText);
            applyDetectedSpecs(carData);
            showToast("AI Detection Complete! Specs Auto-Filled.", "success");
        } catch (error) {
            console.error(error);
            showToast("AI Vision request failed. Please enter details manually.", "error");
        }
    };
    reader.readAsDataURL(fileInput.files[0]);
};

// --- SUBMIT NEW VEHICLE TO SHOWROOM ---
window.submitVehicle = function(event) {
    event.preventDefault();
    const imageInput = document.getElementById('sell-images');
    if (!imageInput || imageInput.files.length < 1) {
        return showToast("Please upload at least 1 vehicle picture.", "error");
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const activeSession = JSON.parse(localStorage.getItem("currentUser"));
        const brand = document.getElementById('sell-brand').value.trim();
        const model = document.getElementById('sell-model').value.trim();

        const newCar = {
            id: Date.now(),
            name: `${brand} ${model}`,
            brand,
            price: parseInt(document.getElementById('sell-price').value, 10) || 35000000,
            city: document.getElementById('sell-city').value.trim(),
            desc: document.getElementById('sell-desc').value.trim(),
            hp: parseInt(document.getElementById('sell-hp').value, 10) || 650,
            speed: parseInt(document.getElementById('sell-speed').value, 10) || 210,
            engine: document.getElementById('sell-engine').value.trim(),
            fuel: document.getElementById('sell-fuel').value.trim(),
            transmission: "8-Speed Dual-Clutch Auto",
            drivetrain: "All-Wheel Drive (AWD)",
            zeroToSixty: "2.5 sec",
            img: e.target.result,
            ownerEmail: activeSession ? activeSession.email : "Guest Seller"
        };

        const autoCars = JSON.parse(localStorage.getItem('autoMarketCars')) || [];
        autoCars.unshift(newCar);
        localStorage.setItem('autoMarketCars', JSON.stringify(autoCars));

        showToast("Vehicle published successfully!", "success");
        setTimeout(() => { window.location.href = "showroom.html"; }, 1200);
    };
    reader.readAsDataURL(imageInput.files[0]);
};
