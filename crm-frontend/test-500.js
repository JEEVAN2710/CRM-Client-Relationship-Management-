import axios from 'axios';
async function test() {
    try {
        const loginRes = await axios.post('http://localhost:8080/api/auth/login', {
            email: 'admin@crm.com',
            password: 'password'
        });
        const token = loginRes.data.token;
        
        await axios.post('http://localhost:8080/api/projects', {
            projectName: 'Test 500',
            clientName: 'Client',
            projectType: 'INTERNAL',
            status: 'PLANNING',
            priority: 'MEDIUM'
        }, {
            headers: { Authorization: 'Bearer ' + token }
        });
        console.log('Success!');
    } catch (e) {
        if (e.response && e.response.data) {
            console.log('Error Data:', e.response.data);
        } else {
            console.log('Error:', e.message);
        }
    }
}
test();
