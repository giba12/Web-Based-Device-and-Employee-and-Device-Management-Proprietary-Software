// src/utils/logger.js
import axios from 'axios';
import { getIdToken } from "firebase/auth";
import { auth } from "../firebase/Firebase";

export async function logEvent(event, meta = {}) {
  try {
    const user = auth.currentUser;
    if (!user) return;

    const token = await getIdToken(user, true);

    await axios.post('/api/logs', {
      event,
      meta,
    }, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });
  } catch (err) {
    console.error('Failed to log event:', err);
  }
}