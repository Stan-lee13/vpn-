const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add support for additional file types
config.resolver.assetExts.push(
  // Add any additional asset extensions here
  'tflite',
  'onnx',
  'pb',
  'json'
);

// Add support for source files
config.resolver.sourceExts.push('jsx', 'js', 'ts', 'tsx', 'json');

// Configure transformer
config.transformer.babelTransformerPath = require.resolve('metro-react-native-babel-transformer');

// Configure watch folders
config.watchFolders = [
  path.resolve(__dirname, 'src'),
  path.resolve(__dirname, 'assets')
];

module.exports = config;
