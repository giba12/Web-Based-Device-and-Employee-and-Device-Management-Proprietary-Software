
import admin from 'firebase-admin';
import Employee from '../models/Employee.js';
import Ticket from '../models/Ticket.js';

//remove firebase
export const removeFirebaseAccess = async (req, res) => {
    const {uid} = req.body;

    if (!uid) return res.status(400).json({message: 'UID is required.'});

    try{
        await admin.auth().deleteUser(uid);
        console.log(`[DEBUG] Firebase user removed: ${uid}`);
        const mongoUser =await Employee.findOne({firebaseUid: uid});
        
         const ticket = new Ticket({
            title: `User removed from Firebase: ${uid}`,
            description: `A user with UID ${uid} was removed from Firebase.${mongoUser ? `\nMongo User Info:\n- Name: ${mongoUser.name}\n- deviceID: ${mongoUser.deviceID}\n- Email: ${mongoUser.email}` : ''}`,
            createdBy: req.user?._id || null, 
            createdAt: new Date()
          });
          await ticket.save();
          console.log(`[DEBUG] Ticket created for UID ${uid}`);

        return res.status(200).json({message: `Firebase access removed for UID: ${uid}`});

    } catch(err){
        console.error(`[ERROR] Failed to remove firebase user: ${uid}`, err);
        return res.status(500).json({ message: 'Failed to remove Firebase access.', error: err.message });
    }
};

//remove mongo
export const removeMongoUser = async (req, res) => {
  const { uid } = req.body;

  if (!uid) return res.status(400).json({ message: 'UID is required.' });

  try {
    const result = await Employee.findOneAndDelete({ firebaseUid: uid });

    if (!result) {
      return res.status(404).json({ message: 'MongoDB user not found.' });
    }

    console.log(`[DEBUG] MongoDB user deleted: ${uid}`);
    return res.status(200).json({ message: `MongoDB user deleted: ${uid}` });
  } catch (err) {
    console.error(`[ERROR] Failed to delete MongoDB user: ${uid}`, err);
    return res.status(500).json({ message: 'Failed to remove Mongo user.', error: err.message });
  }
};

//find mongo without uid
export const checkOrphanedMongoUser = async (req, res) => {
  const { uid } = req.body;

  if (!uid) return res.status(400).json({ message: 'UID is required.' });

  try {
    const mongoUser = await Employee.findOne({ firebaseUid: uid });
    if (!mongoUser) {
      return res.status(404).json({ message: 'User not found in MongoDB.' });
    }

    let firebaseUserExists = true;

    try {
      await admin.auth().getUser(uid);
    } catch (firebaseErr) {
      if (firebaseErr.code === 'auth/user-not-found') {
        firebaseUserExists = false;
      } else {
        throw firebaseErr;
      }
    }

    if (!firebaseUserExists) {
      console.log(`[INFO] UID ${uid} exists in MongoDB but not Firebase.`);
      return res.status(200).json({
        message: 'User exists in MongoDB but not Firebase.',
        uid,
        orphaned: true
      });
    } else {
      return res.status(200).json({
        message: 'User exists in both systems.',
        uid,
        orphaned: false
      });
    }
  } catch (err) {
    console.error(`[ERROR] Orphan check failed for UID ${uid}:`, err);
    return res.status(500).json({ message: 'Error checking user status.', error: err.message });
  }
};
