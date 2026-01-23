module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        'module:@react-native/babel-preset',
        {
          unstable_transformProfile: 'default',
        },
      ],
      'nativewind/babel',
    ],
    plugins: [
      [
        'module:react-native-dotenv',
        {
          moduleName: '@env',
          path: '.env',
          safe: false,
          allowUndefined: true,
        },
      ],
      'react-native-reanimated/plugin', // MUST be last plugin
    ],
  };
};
