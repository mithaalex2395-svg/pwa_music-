
import { initializeApp } from "firebase/app";
import {
    getAuth,
    signInWithPopup,
    GoogleAuthProvider,
    onAuthStateChanged,
    signOut
} from "firebase/auth";

class AuthManager {
    constructor() {
        this.auth = null;
        this.user = null;
        this.onUserChangeCallbacks = [];

        // This configuration will need to be populated with real values
        // We will fetch these from your firebase-hosting-merge.html or console
        this.firebaseConfig = {
            // Placeholder: We need to find your config
        };
    }

    // We will initialize this with the config found in your Hosting setup
    // For PWA deployment, Firebase usually auto-configures, but explicit config is safer for local dev
    async initialize(config) {
        if (!config) {
            // Fallback attempt to fetch from hosting reserved URL if deployed
            // For now we will accept config passed in or use placeholder
            console.error("Firebase Config missing for AuthManager");
            return;
        }

        const app = initializeApp(config);
        this.auth = getAuth(app);

        onAuthStateChanged(this.auth, (user) => {
            this.user = user;
            this.notifyListeners(user);
        });
    }

    onUserChange(callback) {
        this.onUserChangeCallbacks.push(callback);
        // Immediately fire with current state if known
        if (this.auth) {
            callback(this.user);
        }
    }

    notifyListeners(user) {
        this.onUserChangeCallbacks.forEach(cb => cb(user));
    }

    async login() {
        if (!this.auth) return;
        const provider = new GoogleAuthProvider();
        try {
            const result = await signInWithPopup(this.auth, provider);
            return result.user;
        } catch (error) {
            console.error("Login failed", error);
            throw error;
        }
    }

    async logout() {
        if (!this.auth) return;
        try {
            await signOut(this.auth);
        } catch (error) {
            console.error("Logout failed", error);
        }
    }
}

export const authManager = new AuthManager();
