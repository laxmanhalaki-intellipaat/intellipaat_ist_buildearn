# IST Build & Earn

Student app for IST Build & Earn. **BUILD**: join IST product teams and ship real projects with a
mentor. **RUN**: business programmes, simulations and challenges, with a sales leads tracker.
Verified work flows into the Student Passport, skills, rewards and the leaderboard.

| | |
|---|---|
| Bundle / application id | `com.intellipaat.istbuildearn` |
| RN module / iOS target | `ISTBuildEarn` (`ios/ISTBuildEarn.xcworkspace` after `yarn pods`) |
| Display name | IST Build & Earn |
| Deep link | `istbuildearn://…` (e.g. `istbuildearn://projects/p1/milestones`, `istbuildearn://run/tracker`) |
| Screen spec | [docs/IST-Build-and-Earn-Mobile-App.html](docs/IST-Build-and-Earn-Mobile-App.html) |

## Mock API (no backend yet)

`USE_MOCK_API=true` (the default) answers every API call from a stateful in-app mock in
`src/services/api/earn/mock`, through the real API client and RTK Query. What you do is kept
across restarts; **Me → Reset demo data** restores the sample data.

Demo sign-in: **`aarav.sharma@ist.edu.in`** / **`Student@123`**.

About `MOCK_REVIEW_DELAY_MS` (default 45 s) after you submit something, a mock mentor reviews it:
milestones and simulation tasks are approved, applications move to Shortlisted and won leads
are verified, with points, achievements, rewards and notifications to match.

Set `USE_MOCK_API=false` to use the real server; the contract is in
`src/services/api/earn/types.ts`.

Open a deep link on a simulator / emulator:

```sh
xcrun simctl openurl booted "istbuildearn://run/tracker"
adb shell am start -a android.intent.action.VIEW -d "istbuildearn://run/tracker"
```

Release signing (Android) reads `ISTQUEST_UPLOAD_STORE_FILE`, `ISTQUEST_UPLOAD_STORE_PASSWORD`,
`ISTQUEST_UPLOAD_KEY_ALIAS` and `ISTQUEST_UPLOAD_KEY_PASSWORD` from `~/.gradle/gradle.properties`.

---

This is a new [**React Native**](https://reactnative.dev) project, bootstrapped using [`@react-native-community/cli`](https://github.com/react-native-community/cli).

# Getting Started

> **Note**: Make sure you have completed the [Set Up Your Environment](https://reactnative.dev/docs/set-up-your-environment) guide before proceeding.

## Step 1: Start Metro

First, you will need to run **Metro**, the JavaScript build tool for React Native.

To start the Metro dev server, run the following command from the root of your React Native project:

```sh
# Using npm
npm start

# OR using Yarn
yarn start
```

## Step 2: Build and run your app

With Metro running, open a new terminal window/pane from the root of your React Native project, and use one of the following commands to build and run your Android or iOS app:

### Android

```sh
# Using npm
npm run android

# OR using Yarn
yarn android
```

### iOS

For iOS, remember to install CocoaPods dependencies (this only needs to be run on first clone or after updating native deps).

This project pins Ruby **3.3.12** via `.ruby-version` (managed by rbenv); the macOS system Ruby will not work. See [docs/RUBY_SETUP.md](docs/RUBY_SETUP.md) for first-time setup and troubleshooting.

The first time, run the Ruby bundler to install CocoaPods itself:

```sh
bundle install
```

Then, and every time you update your native dependencies, run:

```sh
yarn pods   # = cd ios && bundle exec pod install
```

For more information, please visit [CocoaPods Getting Started guide](https://guides.cocoapods.org/using/getting-started.html).

```sh
# Using npm
npm run ios

# OR using Yarn
yarn ios
```

If everything is set up correctly, you should see your new app running in the Android Emulator, iOS Simulator, or your connected device.

This is one way to run your app — you can also build it directly from Android Studio or Xcode.

## Step 3: Modify your app

Now that you have successfully run the app, let's make changes!

Open `App.tsx` in your text editor of choice and make some changes. When you save, your app will automatically update and reflect these changes — this is powered by [Fast Refresh](https://reactnative.dev/docs/fast-refresh).

When you want to forcefully reload, for example to reset the state of your app, you can perform a full reload:

- **Android**: Press the <kbd>R</kbd> key twice or select **"Reload"** from the **Dev Menu**, accessed via <kbd>Ctrl</kbd> + <kbd>M</kbd> (Windows/Linux) or <kbd>Cmd ⌘</kbd> + <kbd>M</kbd> (macOS).
- **iOS**: Press <kbd>R</kbd> in iOS Simulator.

## Congratulations! :tada:

You've successfully run and modified your React Native App. :partying_face:

### Now what?

- If you want to add this new React Native code to an existing application, check out the [Integration guide](https://reactnative.dev/docs/integration-with-existing-apps).
- If you're curious to learn more about React Native, check out the [docs](https://reactnative.dev/docs/getting-started).

# Troubleshooting

If you're having issues getting the above steps to work, see the [Troubleshooting](https://reactnative.dev/docs/troubleshooting) page.

# Learn More

To learn more about React Native, take a look at the following resources:

- [React Native Website](https://reactnative.dev) - learn more about React Native.
- [Getting Started](https://reactnative.dev/docs/environment-setup) - an **overview** of React Native and how setup your environment.
- [Learn the Basics](https://reactnative.dev/docs/getting-started) - a **guided tour** of the React Native **basics**.
- [Blog](https://reactnative.dev/blog) - read the latest official React Native **Blog** posts.
- [`@facebook/react-native`](https://github.com/facebook/react-native) - the Open Source; GitHub **repository** for React Native.
