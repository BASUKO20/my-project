// Test data fetching with the updated API
const API_BASE = 'http://10.129.38.132/Resource%20Booking/API%27s/api.php';

async function testDataFetch() {
  console.log('Testing data fetch with transformed responses...\n');

  // Test getResources (like browse screen does)
  try {
    console.log('1. Testing getResources()...');
    const url = `${API_BASE}?table=resources&action=list`;
    const res = await fetch(url);
    const json = await res.json();
    
    // Transform like the API service does
    const result = {
      success: json.success,
      message: json.message,
      resources: json.data || [],
      error: json.message
    };
    
    console.log('✓ Success:', result.success);
    console.log('✓ Resources count:', result.resources.length);
    if (result.resources.length > 0) {
      console.log('✓ First resource:', {
        id: result.resources[0].resource_id,
        title: result.resources[0].title,
        status: result.resources[0].status
      });
    }
  } catch (error) {
    console.log('✗ Error:', error.message);
  }

  console.log('');

  // Test getBookings (like bookings screen does)
  try {
    console.log('2. Testing getBookings(userId: 1)...');
    const url = `${API_BASE}?table=bookings&action=list&user_id=1`;
    const res = await fetch(url);
    const json = await res.json();
    
    // Transform like the API service does
    const result = {
      success: json.success,
      message: json.message,
      bookings: json.data || [],
      error: json.message
    };
    
    console.log('✓ Success:', result.success);
    console.log('✓ Bookings count:', result.bookings.length);
    if (result.bookings.length > 0) {
      console.log('✓ First booking:', {
        id: result.bookings[0].booking_id,
        type: result.bookings[0].booking_type,
        status: result.bookings[0].status
      });
    }
  } catch (error) {
    console.log('✗ Error:', error.message);
  }

  console.log('\n✅ Data transformation test complete!');
}

testDataFetch();
