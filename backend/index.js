const express = require('express');
const path = require('path');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const axios = require('axios');
const { setupDb } = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = 'kodbank_secret_key_123';
const HF_TOKEN = process.env.HF_TOKEN;

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: function(origin, callback) {
        // Allow requests with no origin (like mobile apps or curl)
        if (!origin) return callback(null, true);
        return callback(null, true); // In development, allow all origins with credentials
    },
    credentials: true
}));

let db;

// Initialize Database
setupDb().then(database => {
    db = database;
    console.log('Database connected and initialized.');
});

// Middleware to verify JWT
const verifyToken = async (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        // Verify against JWT database as requested
        const dbToken = await db.get(
            'SELECT * FROM jwt_tokens WHERE token_value = ? AND customer_id = ? AND expiry > ?',
            [token, decoded.customer_id, new Date().toISOString()]
        );

        if (!dbToken) {
            return res.status(401).json({ message: 'Invalid or expired token in database' });
        }

        req.userId = decoded.customer_id;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
};

// Login Route
app.post('/api/login', async (req, res) => {
    const { customer_id, password } = req.body;

    try {
        const user = await db.get('SELECT * FROM users WHERE customer_id = ?', customer_id);

        if (!user || !(await bcrypt.compare(password, user.customer_password))) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign({ customer_id: user.customer_id }, JWT_SECRET, { expiresIn: '1h' });
        const expiry = new Date(Date.now() + 3600000).toISOString();

        // Store token in JWT database
        await db.run(
            'INSERT INTO jwt_tokens (token_value, customer_id, expiry) VALUES (?, ?, ?)',
            [token, user.customer_id, expiry]
        );

        res.cookie('token', token, {
            httpOnly: true,
            secure: false, // Set to true in production
            sameSite: 'lax',
            maxAge: 3600000
        });

        res.json({ message: 'Login successful', user: { name: user.customer_name, id: user.customer_id } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Secure Balance & History Route
app.post('/api/secure-balance', verifyToken, async (req, res) => {
    const { password } = req.body;

    try {
        const user = await db.get('SELECT * FROM users WHERE customer_id = ?', req.userId);

        if (!(await bcrypt.compare(password, user.customer_password))) {
            return res.status(401).json({ message: 'Invalid password' });
        }

        const history = await db.all(
            'SELECT * FROM transactions WHERE sender_id = ? OR recipient_id = ? ORDER BY timestamp DESC',
            [req.userId, req.userId]
        );

        res.json({
            balance: user.balance,
            customer_name: user.customer_name,
            customer_id: user.customer_id,
            history
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Transfer Money Route
app.post('/api/transfer', verifyToken, async (req, res) => {
    const { recipient_id, amount } = req.body;
    const sender_id = req.userId;
    const transferAmount = parseFloat(amount);

    if (isNaN(transferAmount) || transferAmount <= 0) {
        return res.status(400).json({ message: 'Invalid amount' });
    }

    try {
        const sender = await db.get('SELECT customer_name, balance FROM users WHERE customer_id = ?', sender_id);
        const recipient = await db.get('SELECT customer_name, customer_id FROM users WHERE customer_id = ?', recipient_id);

        if (!recipient) {
            return res.status(404).json({ message: 'Recipient not found' });
        }

        console.log(`Transfer attempt: From ${sender_id} (${sender.balance}) to ${recipient_id} | Amount: ${transferAmount}`);

        if (sender.balance < transferAmount) {
            return res.status(400).json({
                message: `Insufficient balance. Your current balance is $${sender.balance.toFixed(2)}.`
            });
        }

        // Transactional update
        await db.run('BEGIN TRANSACTION');
        await db.run('UPDATE users SET balance = balance - ? WHERE customer_id = ?', [transferAmount, sender_id]);
        await db.run('UPDATE users SET balance = balance + ? WHERE customer_id = ?', [transferAmount, recipient_id]);

        // Log transaction
        await db.run(
            'INSERT INTO transactions (sender_id, sender_name, recipient_id, recipient_name, amount, timestamp) VALUES (?, ?, ?, ?, ?, ?)',
            [sender_id, sender.customer_name, recipient_id, recipient.customer_name, transferAmount, new Date().toISOString()]
        );

        await db.run('COMMIT');
        console.log('Transfer finalized successfully.');

        res.json({ message: 'Transfer successful' });
    } catch (err) {
        if (db) await db.run('ROLLBACK');
        console.error('Transfer Error:', err);
        res.status(500).json({ message: 'Transaction failed' });
    }
});

// Register Route
app.post('/api/register', async (req, res) => {
    const { customer_id, customer_name, email_id, password } = req.body;

    try {
        const existingUser = await db.get('SELECT * FROM users WHERE customer_id = ? OR email_id = ?', [customer_id, email_id]);
        if (existingUser) {
            return res.status(400).json({ message: 'Customer ID or Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await db.run(
            'INSERT INTO users (customer_id, customer_name, customer_password, balance, email_id) VALUES (?, ?, ?, ?, ?)',
            [customer_id, customer_name, hashedPassword, 1000.0, email_id]
        );

        res.json({ message: 'Registration successful. You can now login.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// Logout Route
// AI Proxy Route to bypass CORS with fallback support
app.post('/api/ai-proxy', async (req, res) => {
    const { targetUrl, data } = req.body;

    if (!targetUrl) {
        return res.status(400).json({ message: 'Target URL is required' });
    }

    // Enhanced endpoint support for modern Gradio versions (4+) and older ones
    const endpoints = [
        `${targetUrl}/api/predict`,
        `${targetUrl}/predict`,
        `${targetUrl}/run/predict`,
        `${targetUrl}/gradio_api/call/respond`,
        `${targetUrl}/gradio_api/call/_submit_fn`, // Common Gradio names
        `${targetUrl}/gradio_api/call/chat`
    ];
    let lastError = null;

    for (const endpoint of endpoints) {
        try {
            console.log(`Proxying request to AI Server: ${endpoint}`);
            const response = await axios.post(endpoint, data, {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': HF_TOKEN ? `Bearer ${HF_TOKEN}` : undefined
                },
                timeout: 10000
            });
            // Success from endpoint
            console.log(`Success from ${endpoint}. Response Data:`, JSON.stringify(response.data));
            
            // Gradio 4+ /call endpoints return an event_id, we need to poll for status
            if (response.data && response.data.event_id) {
                const eventId = response.data.event_id;
                console.log(`Polling for Gradio event: ${eventId}`);
                
                // Poll until finished or timeout (max 30 seconds)
                const startTime = Date.now();
                while (Date.now() - startTime < 30000) {
                    try {
                        const statusRes = await axios.get(`${endpoint}/${eventId}`, {
                            headers: {
                                'Authorization': HF_TOKEN ? `Bearer ${HF_TOKEN}` : undefined
                            },
                            responseType: 'stream'
                        });

                        let finished = false;
                        await new Promise((resolve, reject) => {
                            let buffer = '';
                            let resolved = false;

                            statusRes.data.on('data', (chunk) => {
                                buffer += chunk.toString();
                                const lines = buffer.split('\n');
                                buffer = lines.pop(); // Keep partial line in buffer

                                for (const line of lines) {
                                    console.log(`Gradio Stream Line: ${line}`);
                                    if (line.startsWith('data: ')) {
                                        const dataStr = line.replace('data: ', '').trim();
                                        try {
                                            const parsed = JSON.parse(dataStr);
                                            console.log(`Gradio Parsed Obj:`, JSON.stringify(parsed));
                                            
                                            const msgType = parsed.msg || parsed.type;
                                            if (msgType === 'process_completed' || msgType === 'complete' || parsed.output) {
                                                console.log('Gradio process completed.');
                                                resolved = true;
                                                finished = true;
                                                statusRes.data.destroy(); // Stop the stream
                                                res.json(parsed.output || parsed.data || parsed);
                                                resolve();
                                            }
                                            if (msgType === 'process_error' || msgType === 'error') {
                                                console.error('Gradio process error:', parsed.error || parsed);
                                                resolved = true;
                                                finished = true;
                                                statusRes.data.destroy(); // Stop the stream
                                                res.status(500).json({ message: 'AI processing error', error: parsed.error });
                                                resolve();
                                            }
                                        } catch (e) { /* ignore partial JSON */ }
                                    }
                                }
                            });

                            statusRes.data.on('end', () => {
                                if (!resolved) {
                                    console.log('Gradio stream ended without completion.');
                                    resolve();
                                }
                            });

                            statusRes.data.on('error', (err) => {
                                console.error('Gradio stream error:', err.message);
                                reject(err);
                            });

                            // Timeout after 30 seconds
                            setTimeout(() => {
                                if (!resolved) {
                                    console.log('Gradio stream timed out.');
                                    resolve();
                                }
                            }, 30000);
                        });

                        // If we reached a terminal state, exit the while loop
                        if (finished) return;
                    } catch (pollErr) {
                        console.warn(`Polling error for ${eventId}: ${pollErr.message}`);
                    }
                    if (Date.now() - startTime > 30000) break;
                    await new Promise(r => setTimeout(r, 1000)); // Wait 1s between polls
                }
                if (!res.headersSent) {
                    return res.status(504).json({ message: 'AI processing timeout' });
                }
                return;
            }

            return res.json(response.data);
        } catch (err) {
            console.warn(`Failed to connect to ${endpoint}: ${err.message || 'Unknown Error'}`);
            lastError = err;
        }
    }

    // Mock Fallback if real server is down
    console.log('AI Server unreachable. Providing mock response for resilience.');
    res.json({
        data: ["I'm currently in high-load/maintenance mode, but I can still help with Kodbank basics! What can I do for you today?"],
        is_mock: true
    });
});

app.post('/api/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ message: 'Logged out successfully' });
});

// Serve Static Assets from Frontend
app.use(express.static(path.join(__dirname, '../frontend/dist')));

app.get(/^(?!\/api).+/, (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/dist', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Prevent server from crashing on unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});
