const User = require('../models/User');
const { getFirestore } = require('../config/firebase');

const isFirestoreEnabled = () => process.env.USE_FIRESTORE === 'true';

// Common projection for API responses
const toPublicUser = (user) => ({
  id: user.id || user._id?.toString(),
  fullName: user.fullName,
  preferredName: user.preferredName,
  email: user.email,
  phoneNumber: user.phoneNumber,
  role: user.role,
  profileImage: user.profileImage,
  createdAt: user.createdAt,
});

async function findById(userId) {
  if (!isFirestoreEnabled()) {
    const user = await User.findById(userId);
    return user;
  }
  const db = getFirestore();
  const ref = db.collection('users').doc(userId);
  const snap = await ref.get();
  if (!snap.exists) return null;
  const data = snap.data();
  return { id: snap.id, ...data };
}

async function findOneByEmail(email) {
  if (!isFirestoreEnabled()) {
    const user = await User.findOne({ email });
    return user;
  }
  const db = getFirestore();
  const snap = await db.collection('users').where('email', '==', email).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() };
}

async function findOneByGoogleId(googleId) {
  if (!isFirestoreEnabled()) {
    const user = await User.findOne({ googleId });
    return user;
  }
  const db = getFirestore();
  const snap = await db.collection('users').where('googleId', '==', googleId).limit(1).get();
  if (snap.empty) return null;
  const doc = snap.docs[0];
  return { id: doc.id, ...doc.data() };
}

async function createOrUpdateGoogleUser({ googleId, email, name, imageUrl }) {
  if (!isFirestoreEnabled()) {
    // Mongo path
    let user = await User.findOne({ googleId });
    if (!user) {
      user = await User.findOne({ email });
      if (user) {
        user.googleId = googleId;
        user.googleEmail = email;
        user.profileImage = imageUrl;
        await user.save();
      } else {
        user = new User({
          googleId,
          googleEmail: email,
          email,
          fullName: name,
          preferredName: name,
          profileImage: imageUrl,
          gdprConsent: true,
          gdprConsentDate: new Date(),
          informedConsent: true,
          informedConsentDate: new Date(),
          dateOfBirth: new Date('1990-01-01'),
          isActive: true,
        });
        await user.save();
      }
    }
    return user;
  }

  // Firestore path
  const db = getFirestore();
  const existingByGoogle = await db.collection('users').where('googleId', '==', googleId).limit(1).get();
  if (!existingByGoogle.empty) {
    const doc = existingByGoogle.docs[0];
    return { id: doc.id, ...doc.data() };
  }
  const existingByEmail = await db.collection('users').where('email', '==', email).limit(1).get();
  if (!existingByEmail.empty) {
    const doc = existingByEmail.docs[0];
    await doc.ref.update({ googleId, googleEmail: email, profileImage: imageUrl });
    const updated = await doc.ref.get();
    return { id: updated.id, ...updated.data() };
  }
  const newDoc = await db.collection('users').add({
    googleId,
    googleEmail: email,
    email,
    fullName: name,
    preferredName: name,
    profileImage: imageUrl,
    gdprConsent: true,
    gdprConsentDate: new Date(),
    informedConsent: true,
    informedConsentDate: new Date(),
    isActive: true,
    role: 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
  });
  const snap = await newDoc.get();
  return { id: snap.id, ...snap.data() };
}

module.exports = {
  isFirestoreEnabled,
  toPublicUser,
  findById,
  findOneByEmail,
  findOneByGoogleId,
  createOrUpdateGoogleUser,
};

