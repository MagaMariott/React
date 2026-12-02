// The signed-in user's study list in Cloud Firestore: users/{uid}/shortlist/{artifactId}.
// firestore.rules lets a user read and write only the documents under their own uid.
// "firebase/firestore/lite" is the REST build: small, and enough for plain reads and writes.
import { collection, deleteDoc, doc, getDocs, getFirestore, setDoc } from "firebase/firestore/lite";
import { firebaseApp } from "./firebase.js";

const TIMEOUT = 7000;
const db = firebaseApp ? getFirestore(firebaseApp) : null;

function entries(uid) {
  if (!db) throw new Error("Firebase is not configured.");
  return collection(db, "users", uid, "shortlist");
}

// A request that hangs (captive portal, flaky network) must not freeze the list.
function withTimeout(promise) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Cloud Firestore did not answer in time.")), TIMEOUT);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

export async function cloudList(uid) {
  const snapshot = await withTimeout(getDocs(entries(uid)));
  return snapshot.docs.map((item) => item.data());
}

export function cloudSave(uid, entry) {
  return withTimeout(setDoc(doc(entries(uid), String(entry.artifactId)), entry));
}

export function cloudRemove(uid, artifactId) {
  return withTimeout(deleteDoc(doc(entries(uid), String(artifactId))));
}
