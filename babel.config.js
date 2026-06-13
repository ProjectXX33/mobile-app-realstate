module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      [
        "babel-preset-expo",
        {
          jsxImportSource: "nativewind",
          unstable_transformProfile: "hermes-stable",
        },
      ],
      "nativewind/babel",
    ],
    // Must be LAST. In SDK 54 / reanimated 4 the plugin moved to
    // react-native-worklets and is required for any code that uses
    // worklets (reanimated, gesture-handler, bottom-sheet).
    plugins: ["react-native-worklets/plugin"],
  };
};
