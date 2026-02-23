const axios = require('axios');

const baseURL = 'http://localhost:5000/api';

async function testRegistration() {
    try {
        console.log('Testing Registration...');
        const regRes = await axios.post(`${baseURL}/register`, {
            customer_id: 'newuser789',
            customer_name: 'New Test User',
            email_id: 'new@example.com',
            password: 'password789'
        });
        console.log('Registration Result:', regRes.data.message);

        console.log('Testing Login with New User...');
        const loginRes = await axios.post(`${baseURL}/login`, {
            customer_id: 'newuser789',
            password: 'password789'
        });
        console.log('Login Result:', loginRes.data.message);

        console.log('Testing Secure Balance for New User...');
        const cookie = loginRes.headers['set-cookie'][0];
        const balanceRes = await axios.post(`${baseURL}/secure-balance`, {
            password: 'password789'
        }, {
            headers: { Cookie: cookie }
        });
        console.log('Initial Balance:', balanceRes.data.balance);

        console.log('Verification Complete: REGISTRATION TEST PASSED');
        process.exit(0);
    } catch (err) {
        console.error('Registration Test Failed:', err.response ? err.response.data : err.message);
        process.exit(1);
    }
}

testRegistration();
