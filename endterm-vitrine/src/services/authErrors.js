// Firebase error codes turned into sentences a visitor can act on.
const known = {
  "auth/invalid-email": "That email address is not valid.",
  "auth/missing-password": "Password is required.",
  "auth/invalid-credential": "Email or password is wrong.",
  "auth/wrong-password": "Email or password is wrong.",
  "auth/user-not-found": "Email or password is wrong.",
  "auth/user-disabled": "This account is disabled.",
  "auth/email-already-in-use": "An account with that email already exists. Log in instead.",
  "auth/weak-password": "That password is too weak.",
  "auth/too-many-requests": "Too many attempts. Wait a minute and try again.",
  "auth/popup-closed-by-user": "The Google window was closed before sign-in finished.",
  "auth/cancelled-popup-request": "Google sign-in was cancelled.",
  "auth/popup-blocked": "The browser blocked the Google window. Allow pop-ups for this site and try again.",
  "auth/operation-not-allowed": "This sign-in method is switched off in the Firebase console.",
  "auth/unauthorized-domain": "This site is not an authorized domain in Firebase yet.",
  "auth/network-request-failed": "No connection. Signing in needs the network.",
  "auth/missing-config": "Firebase is not configured. Copy .env.example to .env.local and add the web app keys.",
};

export function authErrorMessage(error) {
  if (!error) return "Something went wrong.";
  return known[error.code] || error.message || "Something went wrong.";
}
