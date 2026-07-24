// Configuración de Metro para Expo.
// Añadimos la extensión .tflite a los assets para poder cargar el modelo on-device
// con `require('...tflite')` (requisito de react-native-fast-tflite).
const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

if (!config.resolver.assetExts.includes('tflite')) {
  config.resolver.assetExts.push('tflite');
}
if (!config.resolver.assetExts.includes('bin')) {
  config.resolver.assetExts.push('bin');
}

module.exports = config;
