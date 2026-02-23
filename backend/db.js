const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const bcrypt = require('bcryptjs');

async function setupDb() {
    const db = await open({
        filename: './kodbank.db',
        driver: sqlite3.Database
    });

    // Bank user database
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            customer_id TEXT PRIMARY KEY,
            customer_name TEXT NOT NULL,
            customer_password TEXT NOT NULL,
            balance REAL DEFAULT 0,
            email_id TEXT UNIQUE NOT NULL
        )
    `);

    // Bank user JWT database
    await db.exec(`
        CREATE TABLE IF NOT EXISTS jwt_tokens (
            token_id INTEGER PRIMARY KEY AUTOINCREMENT,
            token_value TEXT NOT NULL,
            customer_id TEXT NOT NULL,
            expiry TEXT NOT NULL,
            FOREIGN KEY (customer_id) REFERENCES users(customer_id)
        )
    `);

    // Transaction history database
    await db.exec(`
        CREATE TABLE IF NOT EXISTS transactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            sender_id TEXT NOT NULL,
            sender_name TEXT NOT NULL,
            recipient_id TEXT NOT NULL,
            recipient_name TEXT NOT NULL,
            amount REAL NOT NULL,
            timestamp TEXT NOT NULL,
            FOREIGN KEY (sender_id) REFERENCES users(customer_id),
            FOREIGN KEY (recipient_id) REFERENCES users(customer_id)
        )
    `);

    // Add test users if not exists
    const users = [
        { id: 'admin123', name: 'Admin User', password: 'password123', email: 'admin@kodbank.com', balance: 1000.0 },
        { id: 'user456', name: 'Test User', password: 'password456', email: 'test@kodbank.com', balance: 500.0 }
    ];

    for (const u of users) {
        const existing = await db.get('SELECT * FROM users WHERE customer_id = ?', u.id);
        if (!existing) {
            const hashedPassword = await bcrypt.hash(u.password, 10);
            await db.run(
                'INSERT INTO users (customer_id, customer_name, customer_password, balance, email_id) VALUES (?, ?, ?, ?, ?)',
                [u.id, u.name, hashedPassword, u.balance, u.email]
            );
        }
    }

    return db;
}

module.exports = { setupDb };
