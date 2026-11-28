const express = require('express');
const app = express();
const path = require('path');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Yeh hamara temporary database hai (Keys yahan save hongi)
// Note: Server restart hone par yeh khali ho jayega. Permanent ke liye MongoDB use karna padta hai.
let validKeys = []; 
const ADMIN_PASSWORD = "mera_secret_password_123"; // Ise apne hisaab se change kar lena!

// 1. Admin ke liye Key Generate karne ka route
app.post('/api/generate', (req, res) => {
    const { password } = req.body;
    if (password !== ADMIN_PASSWORD) {
        return res.status(403).json({ error: "Galat Password!" });
    }
    // Random key banana (e.g., KEY-XYZ123)
    const newKey = 'KEY-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    validKeys.push({ key: newKey, status: 'active', date: new Date() });
    
    res.json({ success: true, message: "Key ban gayi!", key: newKey });
});

// 2. APK ke liye Key Check karne ka route
app.post('/api/verify', (req, res) => {
    const { key } = req.body;
    const foundKey = validKeys.find(k => k.key === key && k.status === 'active');
    
    if (foundKey) {
        res.json({ valid: true, message: "Key Sahi Hai, APK chalega." });
    } else {
        res.json({ valid: false, message: "Key galat hai ya delete ho chuki hai." });
    }
});

// 3. Admin ke liye Key Delete/Reset karne ka route
app.delete('/api/delete', (req, res) => {
    const { password, keyToDelete } = req.body;
    if (password !== ADMIN_PASSWORD) {
        return res.status(403).json({ error: "Galat Password!" });
    }
    validKeys = validKeys.filter(k => k.key !== keyToDelete);
    res.json({ success: true, message: `Key ${keyToDelete} delete ho gayi!` });
});

// Admin panel dikhane ke liye
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server chal raha hai port ${PORT} par`);
});
