const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'CMAKE_STAGING_DIR';
const BLOCK = `    if (System.getenv("${MARKER}")) { externalNativeBuild { cmake { buildStagingDirectory = file(System.getenv("${MARKER}")) } } }`;

const withCmakeStagingDir = (config) =>
  withAppBuildGradle(config, (mod) => {
    if (mod.modResults.contents.includes(MARKER)) return mod;
    mod.modResults.contents = mod.modResults.contents.replace(/^android \{$/m, `android {\n${BLOCK}`);
    return mod;
  });

module.exports = withCmakeStagingDir;
