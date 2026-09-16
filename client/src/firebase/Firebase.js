import { initializeApp } from "firebase/app";
import {getAuth} from "firebase/auth";

const firebaseConfig = { 
    apiKey: "?", //REPLACE W/ YOUR API KEY 
    authDomain: "?", //REPLACE W/ UR APP DOMAIN
    projectId: "?", //REPLACE WITH YOUR PROJECT ID
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

export {auth};