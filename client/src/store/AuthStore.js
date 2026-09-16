// src/store/AuthStore.js
import { defineStore } from 'pinia'
import axios from 'axios'
import {auth} from '../firebase/Firebase.js';
import {signInWithEmailAndPassword} from 'firebase/auth';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: null, 
    user: null,
    role: null
  }), 

  actions: {
    async login(email, password) {
      try {
        console.log("[Frontend] Attempting to log in with email:", email);
        
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const idToken = await userCredential.user.getIdToken(true);
        console.log("Sending ID token:", idToken.slice(0, 20)); // optional


        const res = await axios.post('http://?/api/auth/sessionLogin',{idToken}, {withCredentials: true });
        
        console.log("[Frontend] sessionLogin response received:", res.data); 

        this.token = res.data.token;
        this.user = res.data.user
        this.role = res.data.user.role || 'user';

        console.log('Logged in as:', this.role)

        localStorage.setItem('token', this.token)
        localStorage.setItem('role', this.role)
        localStorage.setItem('user', JSON.stringify(this.user));
      } catch (error) {
        this.token = null
        this.user = null
        this.role = null
        localStorage.clear();
        throw error;
      }
    },
 
    logout() {
      this.token = null
      this.user = null 
      this.role = null
      localStorage.clear();
      axios.post('http://?/api/auth/logout', {}, { withCredentials: true })
      .catch(err => console.warn("Backend logout failed:", err));
    },

    loadFromStorage() {
      this.token = localStorage.getItem('token')
      this.role = localStorage.getItem('role')
      this.user = JSON.parse(localStorage.getItem('user') || 'null')
    }
  }
});

