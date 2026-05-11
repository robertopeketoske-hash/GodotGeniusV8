# GodotGenius - Build Instructions

## Overview

GodotGenius é uma ferramenta mobile para gerar projetos Godot 4 usando IA. O app foi desenvolvido com React Native + Expo e está pronto para ser compilado para iOS e Android.

## Prerequisites

- Node.js 18+ e pnpm
- Expo CLI (`npm install -g expo-cli`)
- Para iOS: Xcode (macOS)
- Para Android: Android Studio + SDK

## Installation

```bash
cd /home/ubuntu/godot_genius_app
pnpm install
```

## Development

### Run on Web
```bash
pnpm dev:metro
```
Acesse em `http://localhost:8081`

### Run on iOS (macOS)
```bash
pnpm ios
```

### Run on Android
```bash
pnpm android
```

### Run on Expo Go (Mobile)
```bash
pnpm dev:metro
```
Escaneie o QR code com Expo Go no seu dispositivo

## Building APK (Android)

### Option 1: Using Expo Cloud Build (Recommended)
```bash
expo build:android
```
Siga as instruções no terminal. O APK será gerado na nuvem.

### Option 2: Local Build
```bash
eas build --platform android --local
```

### Option 3: Using Android Studio
```bash
# Generate the native Android project
npx expo prebuild --clean

# Open in Android Studio
open -a "Android Studio" android/
```

## Building IPA (iOS)

### Using Expo Cloud Build
```bash
expo build:ios
```

### Using EAS CLI
```bash
eas build --platform ios
```

## Environment Variables

A chave OPENAI_API_KEY já está configurada no ambiente. Para alterar:

```bash
# Via webdev_request_secrets no Manus
# Ou editar manualmente em .env
OPENAI_API_KEY=sk-...
```

## Project Structure

```
app/
  (tabs)/
    index.tsx          # Home screen
    scripts.tsx        # GDScript generation
    scenes.tsx         # Scene (.tscn) generation
    ui.tsx            # UI generation
    project.tsx       # Project management & export
lib/
  types.ts            # TypeScript types
  project-context.tsx # State management
  ai-service.ts       # OpenAI integration
components/
  code-viewer.tsx     # Code display component
assets/
  images/
    icon.png          # App icon
```

## Features

✅ **Scripts Tab** - Generate GDScript 2.0 code via AI  
✅ **Scenes Tab** - Generate Godot scene files (.tscn)  
✅ **UI Tab** - Generate UI components and Control nodes  
✅ **Project Tab** - View all generated files and export as ZIP  
✅ **Dark Theme** - Godot blue (#478CBF) + purple accent  
✅ **Local Storage** - All projects saved locally with AsyncStorage  
✅ **Code Highlighting** - Syntax highlighting for GDScript and TSCN  

## Testing

```bash
# Run all tests
pnpm test

# Run specific test file
pnpm test test/openai.test.ts
```

## Troubleshooting

### Metro Bundler Errors
```bash
rm -rf node_modules/.cache
pnpm install
pnpm dev:metro
```

### API Key Issues
- Verify OPENAI_API_KEY is set: `echo $OPENAI_API_KEY`
- Test API connection: Check app logs for API errors

### Build Failures
- Clear cache: `expo prebuild --clean`
- Update dependencies: `pnpm update`
- Check Node version: `node --version` (should be 18+)

## Performance Tips

- Use Expo Go for rapid development
- Build APK only when ready for testing/release
- Use EAS Build for cloud builds (faster, more reliable)

## Publishing

To publish to app stores:

1. **Google Play Store**
   ```bash
   eas build --platform android --release
   eas submit --platform android
   ```

2. **Apple App Store**
   ```bash
   eas build --platform ios --release
   eas submit --platform ios
   ```

## Support

For issues:
- Check Expo documentation: https://docs.expo.dev
- Review OpenAI API docs: https://platform.openai.com/docs
- Godot 4 docs: https://docs.godotengine.org

## License

MIT
