import { Injectable } from '@angular/core';

// This is where we inject the configuration once you provide it.
// Note: For this stack, the WEB API KEY is the correct choice, NOT the Android google-services.json
import { initializeApp, FirebaseApp } from 'firebase/app';
import { Firestore, collection, addDoc, serverTimestamp, getFirestore } from 'firebase/firestore';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, signInWithPopup, GoogleAuthProvider, User, Auth } from 'firebase/auth';
import { signal } from '@angular/core';
@Injectable({
  providedIn: 'root'
})
export class FirebaseSyncService {
  private db!: Firestore;
  private firebaseApp!: FirebaseApp;
  private auth!: Auth;
  
  // Reactive user state
  public currentUser = signal<User | null>(null);
  constructor() {
    const firebaseConfig = {
      apiKey: "AIzaSyBWxes1x0XcY-n76pHayzDwC5Xlehi0DvY",
      authDomain: "brainstorm-e7f88.firebaseapp.com",
      projectId: "brainstorm-e7f88",
      storageBucket: "brainstorm-e7f88.firebasestorage.app",
      messagingSenderId: "802373821689",
      appId: "1:802373821689:web:772e419b7982c9ef11ee28",
      measurementId: "G-1FQB3M5DC8"
    };

    try {
      this.firebaseApp = initializeApp(firebaseConfig);
      this.db = getFirestore(this.firebaseApp);
      this.auth = getAuth(this.firebaseApp);
      
      // Initialize Analytics if the environment supports it (e.g. not breaking Electron SSR)
      isSupported().then(supported => {
        if (supported) {
          getAnalytics(this.firebaseApp);
        }
      });

      console.log("🔥 Firebase Tapestry Sync Engine Online.");
    } catch (e) {
      console.error("Firebase Initialization Failed:", e);
    }
  }

  /**
   * Triggers the Google Login Popup and updates the local state.
   */
  async loginGoogle() {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(this.auth, provider);
      this.currentUser.set(result.user);
      console.log("Welcome,", result.user.displayName);
    } catch (error) {
      console.error("Google Login Cancelled:", error);
    }
  }

  logout() {
    this.auth.signOut();
    this.currentUser.set(null);
  }

  /**
   * Pushes the memory (mostly encrypted blobs from C++) to Firestore
   */
  async syncMemoryToCloud(memoryBlob: unknown) {
    if (!this.db) {
      console.warn("Firebase not configured. Operating in Local/Offline mode.");
      return;
    }

    try {
      const payload = memoryBlob as object;
      const docRef = await addDoc(collection(this.db, "tapestry_memories"), {
        ...payload,
        syncedAt: serverTimestamp()
      });
      console.log("Memory successfully synced to cloud with ID: ", docRef.id);
    } catch (e) {
      console.error("Error syncing to Tapestry Cloud: ", e);
    }
  }
}
