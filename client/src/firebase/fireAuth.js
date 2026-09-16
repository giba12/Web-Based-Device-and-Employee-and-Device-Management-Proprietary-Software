import {signInWithEmailAndPassword} from "firebase/auth";
import {auth} from "./Firebase.js"; 

export async function loginAndGetToken(email, password){
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const idToken = await userCredential.user.getIdToken(true);
    return idToken;
}

export async function getCurrecntIdToken(forceRefresh = false){
    const user = auth.currentUser;
    if(user){
        return user.getIdToken(forceRefresh);
    }
    throw new Error("No auth user");
}