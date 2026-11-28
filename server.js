const express = require('express');
const app = express();
const path = require('path');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let validKeys = []; 
const ADMIN_PASSWORD = "mera_password_123"; // Yahan apna password likhein, ye aapka admin password hoga

app.post('/api/generate', (req, res) => {
    const { password } = req.body;
    if (password !== ADMIN_PASSWORD) {
        return res.status(403).json({ error: "Galat Password!" });
    }
    const newKey = 'KEY-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    validKeys.push({ key: newKey, status: 'active', date: new Date() });
    res.json({ success: true, message: "Key ban gayi!", key: newKey });
});

app.post('/api/verify', (req, res) => {
    const { key } = req.body;
    const foundKey = validKeys.find(k => k.key === key && k.status === 'active');
    if (foundKey) {
        res.json({ valid: true, message: "Key Sahi Hai." });
    } else {
        res.json({ valid: false, message: "Key galat hai ya delete ho chuki hai." });
    }
});

app.delete('/api/delete', (req, res) => {
    const { password, keyToDelete } = req.body;
    if (password !== ADMIN_PASSWORD) {
        return res.status(403).json({ error: "Galat Password!" });
    }
    validKeys = validKeys.filter(k => k.key !== keyToDelete);
    res.json({ success: true, message: `Key ${keyToDelete} delete ho gayi!` });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server chal raha hai port ${PORT} par`);
});
