// Quick API test script
// Run with: node test-api.js

const API_BASE = 'http://192.168.43.103/Resource%20Booking/API%27s/api.php';

async function testAPI() {
  console.log('Testing API connection...');
  console.log('API Base URL:', API_BASE);
  console.log('');

  // Test 1: Get Resources
  try {
    console.log('1. Testing GET resources...');
    const response = await fetch(`${API_BASE}?table=resources&action=list`);
    const data = await response.json();
    console.log('✓ Resources Response:', data.success ? 'SUCCESS' : 'FAILED');
    console.log('  Message:', data.message);
    if (data.data) {
      console.log('  Resources count:', data.data.length);
    }
  } catch (error) {
    console.log('✗ Resources Error:', error.message);
  }

  console.log('');

  // Test 2: Login (will fail but shows connection works)
  try {
    console.log('2. Testing POST login...');
    const response = await fetch(`${API_BASE}?table=auth&action=login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        email: 'test@test.com', 
        password: 'wrongpassword' 
      }),
    });
    const data = await response.json();
    console.log('✓ Login Response:', data.success ? 'SUCCESS' : 'EXPECTED FAILURE');
    console.log('  Message:', data.message);
  } catch (error) {
    console.log('✗ Login Error:', error.message);
  }

  console.log('');
  console.log('API connection test complete!');
}

testAPI();
