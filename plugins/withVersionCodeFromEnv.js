const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'PANORAMA_VERSION_CODE';

const withVersionCodeFromEnv = (config) =>
  withAppBuildGradle(config, (mod) => {
    const gradle = mod.modResults.contents;
    if (gradle.includes(MARKER)) return mod;
    const updated = gradle.replace(/^([ \t]*)versionCode (\d+)/m, `$1versionCode((System.getenv("${MARKER}") ?: "$2") as Integer)`);
    if (updated === gradle) throw new Error('withVersionCodeFromEnv: versionCode not found in build.gradle');
    mod.modResults.contents = updated;
    return mod;
  });

module.exports = withVersionCodeFromEnv;
