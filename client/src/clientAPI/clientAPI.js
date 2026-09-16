import {getCurrentIdToken} from "./firebase/fireAuth.js"; 

export async function fetchWithAuth(url, options = {}){
    const idToken = await getCurrentIdToken ();
    const headers = {
        ...options.headers, 
        Authorization: `Bearer ${idToken}`,
    };
    return fetch(url, {...options, headers});
}