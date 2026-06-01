const axios = require('axios');

async function testAiProxy() {
    console.log('Sending request to AI proxy with 6 inputs (empty array for state)...');
    try {
        const response = await axios.post('http://localhost:5000/api/ai-proxy', {
            targetUrl: 'https://kiran143-kiran-ppai.hf.space',
            data: {
                data: ["Hello, how are you?", [], "You are a friendly Chatbot.", 512, 0.7, 0.95]
            }
        });
        
        console.log(`Response status: ${response.status}`);
        console.log('Response data:', JSON.stringify(response.data, null, 2));
    } catch (err) {
        console.error('Error connecting to proxy:', err.response?.data || err.message);
    }
}

testAiProxy();
