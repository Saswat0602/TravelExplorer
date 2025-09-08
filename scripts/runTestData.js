#!/usr/bin/env node

const { addTestTrips } = require('./addTestTrips');

console.log('🚀 Travel Explorer - Test Data Script');
console.log('=====================================');
console.log('');

// Run the test data addition
addTestTrips()
  .then(() => {
    console.log('');
    console.log('✅ Test data script completed successfully!');
    console.log('📱 You can now test the trip management features in your app.');
    process.exit(0);
  })
  .catch((error) => {
    console.error('');
    console.error('❌ Test data script failed:', error.message);
    process.exit(1);
  });
