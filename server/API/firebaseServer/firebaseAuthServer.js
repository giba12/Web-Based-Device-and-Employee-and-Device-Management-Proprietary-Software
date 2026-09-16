
import admin from './admin.js';
 
export const SESSION_DURATION = 60 * 60 * 24 * 5 * 1000; // 5 days

export async function createSessionCookie(idToken) {
  return admin.auth().createSessionCookie(idToken, { expiresIn: SESSION_DURATION });
}

export async function verifySessionCookie(sessionCookie) {
  return admin.auth().verifySessionCookie(sessionCookie, true);
}

export async function verifyIdToken(idToken) {
  return admin.auth().verifyIdToken(idToken, true);
}

export async function revokeTokens(uid) {
  await admin.auth().revokeRefreshTokens(uid);
}