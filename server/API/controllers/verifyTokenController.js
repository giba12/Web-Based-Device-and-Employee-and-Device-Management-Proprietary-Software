
import admin from '../firebaseServer/admin.js';
import Employee from '../models/Employee.js'; 

export const verifyToken = async (req, res, next) => {
  try {
    const sessionCookie = req.cookies?.session;
    if (!sessionCookie) {
      console.log('[DEBUG] No session cookie found');
      return res.status(401).json({ message: 'Unauthorized: No session cookie' });
    }

    // Verify Firebase session cookie
    const decodedClaims = await admin.auth().verifySessionCookie(sessionCookie, true);
    req.firebaseUser = decodedClaims;
    console.log('[DEBUG] Firebase session verified:', decodedClaims); 

    // Look up MongoDB user
    const mongoUser = await Employee.findOne({ firebaseUid: decodedClaims.uid });
    if (!mongoUser) {
      console.log('[DEBUG] No matching MongoDB user');
      return res.status(401).json({ message: 'Unauthorized: User not onboarded' });
    }

    // Attach Mongo user to request
    req.user = mongoUser; 
    next(); 
  } catch (err) {
    console.error('[DEBUG] Token verification error:', err.message);
    return res.status(401).json({ message: 'Unauthorized: Invalid session' });
  }
};
