// Use CommonJS explicitly
'use strict';

const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Try to add NativeWind if available, but don't fail if it's not
try {
  const { withNativeWind } = require("nativewind/metro");
  module.exports = withNativeWind(config, { input: "./global.css" });
} catch (error) {
  // Fallback to default config if NativeWind metro is not available
  console.warn("NativeWind Metro integration not available, using default config");
  module.exports = config;
}
