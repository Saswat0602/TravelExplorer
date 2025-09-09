// Script to reset the database and recreate tables
// Run this if you encounter database schema issues

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../database/travelexplorer.db');
const dbDir = path.dirname(dbPath);

console.log('🗑️  Resetting Travel Explorer Database...');

try {
  // Remove the entire database directory if it exists
  if (fs.existsSync(dbDir)) {
    console.log('🗑️  Removing entire database directory...');
    fs.rmSync(dbDir, { recursive: true, force: true });
    console.log('✅ Database directory removed');
  }

  // Recreate the database directory
  fs.mkdirSync(dbDir, { recursive: true });
  console.log('✅ Database directory recreated');

  console.log('✅ Database reset complete!');
  console.log('📱 Restart your app to recreate the database with the correct schema.');
  console.log('💡 If issues persist, try: npx expo start --clear');
  
} catch (error) {
  console.error('❌ Error resetting database:', error);
}
