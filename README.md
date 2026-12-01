# Panorama Mobile

Phone companion for [Panorama](https://github.com/Frenvius/panorama-term). Pair with the desktop app, list its terminals, watch them live, send
keys and prompts to agents. Traffic is end-to-end encrypted over the local network (or Tailscale).

## Run

```bash
bun install
bun start            # Expo dev server, scan the QR with Expo Go
```

Everything used (camera, secure store, crypto) ships in Expo Go, so no native build is needed for
development. For a standalone build: `bunx expo run:android` or `bunx eas-cli build`.

### Native build on Windows

The C++ object paths of `react-native-worklets` and the app codegen can exceed MAX_PATH when the
repo sits in a deep folder, and `subst` does not help (Node resolves the real path). Build from a
short mirror instead (`<repo>` is your checkout):

```powershell
robocopy <repo> C:\pm /MIR /XD <repo>\.git <repo>\android C:\pm\android
cd C:\pm; bunx expo prebuild -p android   # first time only
# android/app/build.gradle, inside android { }:
#   externalNativeBuild { cmake { buildStagingDirectory = file("C:/c") } }
$env:ORG_GRADLE_PROJECT_reactNativeArchitectures='arm64-v8a'
bunx expo run:android --variant release --device <adb serial> --no-bundler
```

## Pair

1. Desktop: Panorama > Settings > Mobile > Show pairing code.
2. Phone: Pair > scan the code (or paste the `panorama-mobile://pair?...` link).

The phone and computer must reach each other on the network. On Windows, allow Panorama through
the firewall for private networks (port 9779, or 9879 for a dev build).

## Check the protocol without a phone

```bash
bun run probe                                    # against a dev Panorama (127.0.0.1:9877)
PANORAMA_HTTP=http://127.0.0.1:9777 bun run probe   # against a release Panorama
```

It pairs a throwaway key, lists tiles, subscribes to one, decodes a frame, then revokes itself.

## Layout

```
src/
  app/        expo-router routes (thin re-exports of pages)
  pages/      screens: hosts, pair, host tiles, terminal
  components/ Terminal (grid, key bar, composer), Tiles, Hosts, commons
  usecase/    HostsContext, hooks, converters, services, constants
  adapter/    transport (handshake, RPC client), codecs, secure storage
  domain/     interfaces and enums
```

## Checks

```bash
bun run typecheck
bunx expo-doctor
```
