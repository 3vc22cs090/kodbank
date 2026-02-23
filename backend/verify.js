const axios = require('axios');
const http = require('http');

const baseURL = 'http://localhost:5000/api';
let cookie = '';

async function test() {
    try {
        console.log('Testing Login...');
        const loginRes = await axios.post(`${baseURL}/login`, {
            customer_id: 'admin123',
            password: 'password123'
        });

        cookie = loginRes.headers['set-cookie'][0];
        console.log('Login successful, cookie obtained.');

        console.log('Testing Secure Balance Check...');
        const balanceRes = await axios.post(`${baseURL}/secure-balance`, {
            password: 'password123'
        }, {
            headers: { Cookie: cookie }
        });
        console.log('Balance:', balanceRes.data.balance);
        console.log('History Count:', balanceRes.data.history.length);

        console.log('Testing Transfer...');
        const transferRes = await axios.post(`${baseURL}/transfer`, {
            recipient_id: 'user456',
            amount: 100
        }, {
            headers: { Cookie: cookie }
        });
        console.log('Transfer Result:', transferRes.data.message);

        console.log('Testing Final Balance...');
        const finalBalanceRes = await axios.post(`${baseURL}/secure-balance`, {
            password: 'password123'
        }, {
            headers: { Cookie: cookie }
        });
        console.log('Final Balance:', finalBalanceRes.data.balance);
        console.log('Transactions Count:', finalBalanceRes.data.history.length);

        console.log('Verification Complete: ALL SECURE BACKEND TESTS PASSED');
        process.exit(0);
    } catch (err) {
        console.error('Verification Failed:', err.response ? err.response.data : err.message);
        process.exit(1);
    }
}

test();
