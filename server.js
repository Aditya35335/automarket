const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const session = require("express-session");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;

const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(__dirname));
app.use("/uploads", express.static(uploadsDir));

app.use(session({
    secret: process.env.SESSION_SECRET || "automarket_dev_secret_change_in_prod",
    resave: false,
    saveUninitialized: false
}));

// Graceful MySQL connection with standalone in-memory fallback
let mysqlReady = false;
const memoryStore = {
    users: [],
    vehicles: [],
    wishlist: [],
    messages: []
};

const db = mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "automarket"
});

db.connect(err => {
    if (err) {
        console.warn("MySQL not connected (" + err.code + "). Running in Standalone Demo Mode (localStorage + in-memory API).");
        mysqlReady = false;
    } else {
        console.log("MySQL Connected");
        mysqlReady = true;
    }
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

app.get("/health", (req, res) => {
    res.json({ status: "ok", mode: mysqlReady ? "mysql" : "standalone" });
});

app.post("/signup", async (req, res) => {
    try {
        const { name, email, password } = req.body;
        if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
        const hash = await bcrypt.hash(password, 10);

        if (mysqlReady) {
            db.query(
                "INSERT INTO users(name,email,password) VALUES(?,?,?)",
                [name || email.split("@")[0], email, hash],
                (err) => {
                    if (err) return res.status(500).json({ error: err.message });
                    res.redirect("/login.html");
                }
            );
        } else {
            memoryStore.users.push({ id: Date.now(), name: name || email.split("@")[0], email, password: hash });
            res.redirect("/login.html");
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post("/login", (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).send("Email and password are required");

    if (mysqlReady) {
        db.query("SELECT * FROM users WHERE email=?", [email], async (err, result) => {
            if (err) return res.status(500).send("Database error");
            if (!result || result.length === 0) return res.status(404).send("User not found");
            const user = result[0];
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                req.session.user = user.id;
                res.redirect("/dashboard.html");
            } else {
                res.status(401).send("Wrong password");
            }
        });
    } else {
        const user = memoryStore.users.find(u => u.email === email);
        if (!user) return res.status(404).send("User not found");
        bcrypt.compare(password, user.password).then(match => {
            if (match) {
                req.session.user = user.id;
                res.redirect("/dashboard.html");
            } else {
                res.status(401).send("Wrong password");
            }
        });
    }
});

app.post("/sell", upload.single("image"), (req, res) => {
    const { name, price, type, description, address, phone } = req.body;
    const image = req.file ? req.file.filename : "default.jpg";

    if (mysqlReady) {
        db.query(
            "INSERT INTO vehicles(name,price,type,description,address,phone,image) VALUES(?,?,?,?,?,?,?)",
            [name, price, type, description, address, phone, image],
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.redirect("/");
            }
        );
    } else {
        memoryStore.vehicles.push({ id: Date.now(), name, price, type, description, address, phone, image, rating: 0 });
        res.redirect("/");
    }
});

app.get("/vehicles", (req, res) => {
    if (mysqlReady) {
        db.query("SELECT * FROM vehicles", (err, result) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json(result);
        });
    } else {
        res.json(memoryStore.vehicles);
    }
});

app.post("/wishlist", (req, res) => {
    const { user, vehicle } = req.body;
    if (mysqlReady) {
        db.query("INSERT INTO wishlist(user_id,vehicle_id) VALUES(?,?)", [user, vehicle], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.send("Added to wishlist");
        });
    } else {
        memoryStore.wishlist.push({ id: Date.now(), user_id: user, vehicle_id: vehicle });
        res.send("Added to wishlist");
    }
});

app.post("/rate", (req, res) => {
    const { vehicle, rating } = req.body;
    if (mysqlReady) {
        db.query("UPDATE vehicles SET rating=? WHERE id=?", [rating, vehicle], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.send("Rating saved");
        });
    } else {
        const item = memoryStore.vehicles.find(v => String(v.id) === String(vehicle));
        if (item) item.rating = rating;
        res.send("Rating saved");
    }
});

app.post("/chat", (req, res) => {
    const { vehicle, sender, message } = req.body;
    if (mysqlReady) {
        db.query("INSERT INTO messages(vehicle_id,sender,message) VALUES(?,?,?)", [vehicle, sender, message], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.send("Message sent");
        });
    } else {
        memoryStore.messages.push({ id: Date.now(), vehicle_id: vehicle, sender, message });
        res.send("Message sent");
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
