/**
 * @format
 */
import 'react-native-get-random-values'; // Must be imported before uuid
import './global.css';
import 'react-native-gesture-handler';
// Initialize worklets for reanimated 4.x
import 'react-native-reanimated';
import 'react-native-worklets-core';
import messaging from '@react-native-firebase/messaging';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

messaging().setBackgroundMessageHandler(async () => {});

AppRegistry.registerComponent(appName, () => App);
