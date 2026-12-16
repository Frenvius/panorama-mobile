const { withAppBuildGradle } = require('expo/config-plugins');

const MARKER = 'PANORAMA_SIGNING_PROPERTIES';

const SIGNING_CONFIG = `        release {
            def signingPath = System.getenv("${MARKER}")
            if (signingPath) {
                def signingFile = file(signingPath)
                def signing = new Properties()
                signingFile.withInputStream { signing.load(it) }
                storeFile new File(signingFile.parentFile, signing.storeFile)
                storePassword signing.storePassword
                keyAlias signing.keyAlias
                keyPassword signing.keyPassword
            }
        }
`;

const RELEASE_SIGNING = `signingConfig System.getenv("${MARKER}") ? signingConfigs.release : signingConfigs.debug`;

const withReleaseSigning = (config) =>
  withAppBuildGradle(config, (mod) => {
    const gradle = mod.modResults.contents;
    if (gradle.includes(MARKER)) return mod;
    const withConfig = gradle.replace(/^([ \t]*signingConfigs \{\r?\n)/m, `$1${SIGNING_CONFIG}`);
    const withRelease = withConfig.replace(/(\n[ \t]*release \{\r?\n(?:[ \t]*\/\/.*\r?\n)*[ \t]*)signingConfig signingConfigs\.debug/, `$1${RELEASE_SIGNING}`);
    if (withRelease === withConfig || withConfig === gradle) throw new Error('withReleaseSigning: build.gradle layout changed');
    mod.modResults.contents = withRelease;
    return mod;
  });

module.exports = withReleaseSigning;
