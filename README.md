# Weather Tracker (React Native + Expo)
 
A small mobile app that searches cities and shows live weather using a **REST API** (Open-Meteo),
and saves favourite cities to **Firebase Firestore** with real-time sync.

## Features
- Search cities (REST: Open-Meteo geocoding API)
- Current temperature, humidity, wind, conditions (REST: Open-Meteo forecast API)
- Save / delete favourite cities (Firebase Firestore, real-time listener)
- Loading and error handling

## Setup
1. Create the Expo app and add Firebase:
   ```
   npx create-expo-app weather-tracker
   cd weather-tracker
   npx expo install firebase
   ```
2. Copy `App.js` and the `src/` folder from this project into `weather-tracker/` (replace the default `App.js`).
3. Create a Firebase project -> Add a Web app -> copy its config into `src/firebase.js`.
4. In Firebase console: Build -> Firestore Database -> Create database (test mode while developing).
5. Run: `npx expo start` and open it with the Expo Go app on your phone (or an emulator).

## Tech
React Native, Expo, JavaScript, Firebase Firestore, REST APIs (fetch), React hooks.
