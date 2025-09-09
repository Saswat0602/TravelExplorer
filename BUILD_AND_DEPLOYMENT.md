# Expo Development Build & Play Store Deployment Guide

## Table of Contents
1. [Building Expo Development Build](#building-expo-development-build)
2. [Play Store Upload Process](#play-store-upload-process)
3. [Prerequisites](#prerequisites)
4. [Troubleshooting](#troubleshooting)

## Prerequisites

Before starting, ensure you have:
- [ ] Expo CLI installed globally: `npm install -g @expo/cli`
- [ ] EAS CLI installed: `npm install -g eas-cli`
- [ ] Google Play Console account with developer access
- [ ] Android Keystore for signing (or let EAS manage it)
- [ ] App bundle ID configured in `app.json`/`app.config.ts`

## Building Expo Development Build

### 1. Install Dependencies
```bash
npm install
# or
yarn install
```

### 2. Configure EAS Build
```bash
# Login to your Expo account
eas login

# Configure EAS build (if not already done)
eas build:configure
```

### 3. Build Development Build for Android
```bash
# Build development build for Android
eas build --platform android --profile development

# Alternative: Build for both platforms
eas build --platform all --profile development
```

### 4. Build Production Build for Play Store
```bash
# Build production build for Android
eas build --platform android --profile production

# Build with specific profile
eas build --platform android --profile preview
```

### 5. Monitor Build Progress
```bash
# Check build status
eas build:list

# View specific build details
eas build:view [BUILD_ID]
```

## Play Store Upload Process

### Step 1: Prepare Your App for Release

#### 1.1 Update App Version
Update version in `app.json` or `app.config.ts`:
```json
{
  "expo": {
    "version": "1.0.0",
    "android": {
      "versionCode": 1
    }
  }
}
```

#### 1.2 Configure App Signing
```bash
# Let EAS manage your keystore (recommended)
eas credentials

# Or configure manual keystore
eas credentials --platform android
```

### Step 2: Build Production APK/AAB

#### 2.1 Build Android App Bundle (AAB) - Recommended
```bash
# Build AAB for Play Store
eas build --platform android --profile production
```

#### 2.2 Build APK (Alternative)
```bash
# Build APK
eas build --platform android --profile production --local
```

### Step 3: Download and Verify Build

#### 3.1 Download Build
```bash
# Download the latest build
eas build:download [BUILD_ID]

# Or download from EAS dashboard
# Go to https://expo.dev/accounts/[username]/projects/[project]/builds
```

#### 3.2 Verify Build
- Check file size and format (.aab or .apk)
- Test on physical device if possible
- Verify all features work correctly

### Step 4: Prepare Play Store Assets

#### 4.1 Required Assets
- [ ] App icon (512x512 PNG)
- [ ] Feature graphic (1024x500 PNG)
- [ ] Screenshots (at least 2, up to 8)
- [ ] App description
- [ ] Privacy policy URL
- [ ] Content rating questionnaire

#### 4.2 Generate App Icons
```bash
# Generate icons from your source image
npx expo install @expo/image-utils
```

### Step 5: Upload to Play Console

#### 5.1 Access Play Console
1. Go to [Google Play Console](https://play.google.com/console)
2. Select your app or create a new one
3. Navigate to "Release" → "Production"

#### 5.2 Create New Release
1. Click "Create new release"
2. Upload your .aab file (preferred) or .apk
3. Add release notes
4. Review release details

#### 5.3 Configure Release Settings
- **Release name**: e.g., "Version 1.0.0 (1)"
- **Release notes**: Describe new features/fixes
- **App signing**: Use Google Play App Signing (recommended)

### Step 6: Complete Store Listing

#### 6.1 Store Listing Information
- **App name**: Your app's display name
- **Short description**: 80 characters max
- **Full description**: Detailed app description
- **App category**: Select appropriate category
- **Content rating**: Complete questionnaire

#### 6.2 Upload Graphics
- **App icon**: 512x512 PNG
- **Feature graphic**: 1024x500 PNG
- **Screenshots**: Various device sizes
- **Promo video** (optional): YouTube link

### Step 7: Review and Publish

#### 7.1 Pre-launch Report
- Review automated testing results
- Check for crashes or performance issues
- Address any flagged problems

#### 7.2 Content Rating
- Complete content rating questionnaire
- Ensure rating is appropriate for your app

#### 7.3 Target Audience
- Set target age groups
- Configure content filtering

#### 7.4 Pricing and Distribution
- Set app price (free or paid)
- Select countries for distribution
- Configure device compatibility

#### 7.5 Submit for Review
1. Review all sections for completeness
2. Click "Submit for review"
3. Wait for Google's review process (1-3 days typically)

## EAS Build Configuration

### eas.json Example
```json
{
  "cli": {
    "version": ">= 5.9.1"
  },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal"
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "aab"
      }
    }
  },
  "submit": {
    "production": {
      "android": {
        "serviceAccountKeyPath": "./path/to/api-key.json",
        "track": "internal"
      }
    }
  }
}
```

## Useful Commands

### Build Commands
```bash
# Build for specific platform
eas build --platform android
eas build --platform ios

# Build with specific profile
eas build --profile production
eas build --profile development
eas build --profile preview

# Build locally (requires Android Studio/Xcode)
eas build --local

# Clear build cache
eas build --clear-cache
```

### Credential Management
```bash
# List credentials
eas credentials

# Configure Android credentials
eas credentials --platform android

# Configure iOS credentials
eas credentials --platform ios
```

### Submit to Stores
```bash
# Submit to Google Play Store
eas submit --platform android

# Submit to Apple App Store
eas submit --platform ios
```

## Troubleshooting

### Common Build Issues

#### 1. Build Fails with Memory Error
```bash
# Increase Node.js memory limit
export NODE_OPTIONS="--max-old-space-size=4096"
eas build --platform android
```

#### 2. Keystore Issues
```bash
# Reset credentials
eas credentials --platform android --clear-credentials
eas credentials --platform android
```

#### 3. Build Timeout
```bash
# Use local build for faster iteration
eas build --local --platform android
```

### Play Store Upload Issues

#### 1. AAB Upload Fails
- Ensure you're using the correct build profile
- Check that the bundle ID matches your Play Console app
- Verify signing configuration

#### 2. App Rejected
- Review rejection reason in Play Console
- Address policy violations
- Update app content if needed
- Resubmit after fixes

#### 3. Version Code Conflicts
- Increment version code in `app.json`
- Ensure version code is higher than previous uploads

## Best Practices

1. **Always test builds** on physical devices before uploading
2. **Use semantic versioning** for app versions
3. **Keep release notes** clear and user-friendly
4. **Monitor crash reports** after release
5. **Use staged rollouts** for major updates
6. **Maintain consistent branding** across all assets
7. **Keep dependencies updated** for security
8. **Use EAS Update** for over-the-air updates

## Resources

- [Expo EAS Build Documentation](https://docs.expo.dev/build/introduction/)
- [Google Play Console Help](https://support.google.com/googleplay/android-developer/)
- [Android App Bundle Guide](https://developer.android.com/guide/app-bundle)
- [Expo Submit Documentation](https://docs.expo.dev/submit/introduction/)

---

**Note**: This guide assumes you're using EAS Build. For legacy Expo builds, refer to the [Expo Build Service documentation](https://docs.expo.dev/classic/building-standalone-apps/).
