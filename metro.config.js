const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Bundle optimization settings
config.resolver.platforms = ['ios', 'android', 'native', 'web'];

// Enable tree shaking
config.transformer.minifierConfig = {
  keep_fnames: true,
  mangle: {
    keep_fnames: true,
  },
};

// Optimize bundle size
config.transformer.optimizeDeps = {
  include: [
    'react',
    'react-native',
    '@reduxjs/toolkit',
    'react-redux',
    'axios',
    'dayjs',
  ],
};

// Exclude unnecessary files from bundle
config.resolver.blockList = [
  /.*\.test\.(js|ts|tsx)$/,
  /.*\.spec\.(js|ts|tsx)$/,
  /.*\.stories\.(js|ts|tsx)$/,
  /.*\.md$/,
  /.*\.txt$/,
  /.*\.json$/,
];

// Optimize image handling
config.transformer.assetPlugins = ['expo-asset/tools/hashAssetFiles'];

// Enable Hermes for better performance
config.transformer.enableHermes = true;

// Bundle splitting configuration
config.resolver.resolverMainFields = ['react-native', 'browser', 'main'];

module.exports = config; 