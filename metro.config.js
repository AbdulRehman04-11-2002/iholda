const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const defaultConfig = getDefaultConfig(__dirname);
const { withNativeWind } = require('nativewind/metro');
const { assetExts, sourceExts } = defaultConfig.resolver;
const {
  createSentryMetroSerializer,
} = require('@sentry/react-native/dist/js/tools/sentryMetroSerializer');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('metro-config').MetroConfig}
 */
const config = {
  transformer: {
    babelTransformerPath: require.resolve('react-native-svg-transformer'),
  },
  resolver: {
    assetExts: assetExts.filter(ext => ext !== 'svg'),
    sourceExts: [...sourceExts, 'svg'],
  },
  serializer: {
    customSerializer: createSentryMetroSerializer(),
  },
};
  
module.exports = mergeConfig(getDefaultConfig(__dirname), withNativeWind(config, { input: './global.css' }));
