// Force reset database script - completely removes and recreates database
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../database/travelexplorer.db');
const dbDir = path.dirname(dbPath);

console.log('🔥 Force Resetting Travel Explorer Database...');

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

  // Also remove any cache files
  const cacheDir = path.join(__dirname, '../.expo');
  if (fs.existsSync(cacheDir)) {
    console.log('🗑️  Clearing Expo cache...');
    fs.rmSync(cacheDir, { recursive: true, force: true });
    console.log('✅ Expo cache cleared');
  }

  console.log('✅ Force database reset complete!');
  console.log('📱 Restart your app to recreate the database with the correct schema.');
  console.log('💡 Run: npx expo start --clear');
  
} catch (error) {
  console.error('❌ Error force resetting database:', error);
}
