const admin = require('firebase-admin');

let firestoreInstance = null;

function initializeFirebaseAdminIfNeeded() {
  if (firestoreInstance) {
    return firestoreInstance;
  }

  // Allow two ways to provide credentials:
  // 1) FIREBASE_SERVICE_ACCOUNT_B64: base64-encoded JSON
  // 2) FIREBASE_SERVICE_ACCOUNT_PATH: filesystem path to JSON
  // 3) FIREBASE_PROJECT_ID only (use ADC if running in GCP environment)
  try {
    if (admin.apps.length === 0) {
      let credentials = null;

      if (process.env.FIREBASE_SERVICE_ACCOUNT_B64) {
        const json = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_B64, 'base64').toString('utf8');
        credentials = JSON.parse(json);
      } else if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
        // eslint-disable-next-line import/no-dynamic-require, global-require
        credentials = require(process.env.FIREBASE_SERVICE_ACCOUNT_PATH);
      }

      if (credentials) {
        admin.initializeApp({
          credential: admin.credential.cert(credentials),
          projectId: credentials.project_id || process.env.FIREBASE_PROJECT_ID,
        });
      } else {
        // Attempt to initialize using default credentials (GCE/GKE/Cloud Run/ADC)
        admin.initializeApp({
          credential: admin.credential.applicationDefault(),
          projectId: process.env.FIREBASE_PROJECT_ID,
        });
      }
    }

    firestoreInstance = admin.firestore();
    return firestoreInstance;
  } catch (err) {
    console.error('Failed to initialize Firebase Admin SDK:', err);
    throw err;
  }
}

module.exports = {
  getFirestore: initializeFirebaseAdminIfNeeded,
  admin,
};

