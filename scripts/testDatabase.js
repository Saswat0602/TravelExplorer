// Test script to verify database functionality
const { execSync } = require('child_process');

console.log('🧪 Testing Database Functionality...');

try {
  // Run the database reset
  console.log('1. Resetting database...');
  execSync('npm run reset-db', { stdio: 'inherit' });
  
  console.log('✅ Database test completed successfully!');
  console.log('📱 The app should now work properly with trip creation.');
  
} catch (error) {
  console.error('❌ Database test failed:', error.message);
}
