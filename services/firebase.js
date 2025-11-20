import AsyncStorage from "@react-native-async-storage/async-storage";
import { initializeApp } from "firebase/app";
import {
    getReactNativePersistence,
    initializeAuth
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyD1p_EcC0dhPefJjyo8WtuOJ6ptXilgCOI",
  authDomain: "mercado-connect-34b31.firebaseapp.com",
  projectId: "mercado-connect-34b31",
  storageBucket: "mercado-connect-34b31.firebasestorage.app",
  messagingSenderId: "290221694069",
  appId: "1:290221694069:web:5773f6a580691f4f652c3c",
};

const app = initializeApp(firebaseConfig);

const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };

