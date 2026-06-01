const axios = require('axios');

async function testAuth() {
    const baseUrl = 'http://localhost:5000/api';
    const testUser = {
        customer_id: 'tester_' + Date.now(),
        customer_name: 'Test User',
        email_id: 'test_' + Date.now() + '@example.com',
        password: 'password123'
    };

    try {
        console.log('Testing Registration...');
        const regRes = await axios.post(`${baseUrl}/register`, testUser);
        console.log('Registration Success:', regRes.data.message);

        console.log('Testing Login...');
        const loginRes = await axios.post(`${baseUrl}/login`, {
            customer_id: testUser.customer_id,
            password: testUser.password
        });
        console.log('Login Success:', loginRes.data.message);
        console.log('User:', loginRes.data.user);

    } catch (err) {
        console.error('Test Failed:', err.response?.data?.message || err.message);
        if (err.response) {
            console.error('Status:', err.response.status);
            console.error('Data:', err.response.data);
        }
    }
}

testAuth();
