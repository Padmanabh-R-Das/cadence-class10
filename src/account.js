// The Google account and its one document. Built into ../account.js, which loads only for someone who signs in.
// Everything here talks to Firebase; what to do with the plan is decided in ../sync.js.
import { initializeApp } from "firebase/app";
import { browserLocalPersistence, connectAuthEmulator, deleteUser, GoogleAuthProvider, indexedDBLocalPersistence, initializeAuth, OAuthProvider, onAuthStateChanged, signInWithCredential, signOut } from "firebase/auth";
import { collection, connectFirestoreEmulator, deleteDoc, doc, getDoc, getDocs, getFirestore, onSnapshot, runTransaction, serverTimestamp } from "firebase/firestore";

const emu = import.meta.env.VITE_EMULATOR === "1"; // a local copy of the database, only for tests
const app = initializeApp(emu ? { apiKey: "demo", authDomain: "demo-cadence.firebaseapp.com", projectId: "demo-cadence", appId: "demo" } : { apiKey: "AIzaSyDNhSxVmhG285rLXZ5x-ddya065OBubpp0", authDomain: "cadence-today.firebaseapp.com", projectId: "cadence-today", appId: "1:459053019442:web:aaf96d3ebfc6a011e3272b" });
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }), db = getFirestore(app);
if (emu) { connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true }); connectFirestoreEmulator(db, "127.0.0.1", 8180); }
const plan = () => doc(db, "class10", auth.currentUser.uid), who = (u) => u && { uid: u.uid, email: u.email || "", name: u.displayName || "" };

export const onUser = (f) => onAuthStateChanged(auth, (u) => f(who(u)));
/** Signs in with the note Google put in the address (see go() in ../sync.js). rawNonce proves that this device asked for it. */
export const enter = async (idToken, rawNonce) => who((await signInWithCredential(auth, new OAuthProvider("google.com").credential({ idToken, rawNonce }))).user);
/** The person this device still remembers, or null. */
export const current = async () => { await auth.authStateReady(); return who(auth.currentUser); };
export const testSignIn = async (email) => who((await signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true })))).user);
export const leave = () => signOut(auth);
/** The document as the server has it now: null when there is none. */
export const read = async () => { const s = await getDoc(plan()); return s.exists() ? s.data() : null; };
/** Calls f with every version that reaches the server, from this device or another. */
export const watch = (f, bad) => onSnapshot(plan(), (s) => { if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) f(s.exists() ? s.data() : null); }, bad);
/** Writes only on top of the version it was made from. make(current) returns the text to store, or null to leave it as it is. */
export const commit = (make, code) => runTransaction(db, async (t) => {
  const r = plan(), s = await t.get(r), cur = s.exists() ? s.data() : null, data = make(cur); if (data == null) return cur;
  const day = String(new Date().getDay()), next = { v: 1, rev: cur ? cur.rev + 1 : 1, code: cur ? cur.code : code, data, at: serverTimestamp() };
  // the plan as it was, one copy for each day of the week, in case something ever goes wrong
  if (cur && cur.data.length > 1200) t.set(doc(r, "back", day), { rev: cur.rev, data: cur.data, at: serverTimestamp() });
  t.set(r, next); return next;
});
/** Deletes the plan, its copies and the account. Called only right after Google asked again, so that nobody else can do it on an open phone. */
export async function erase() { const u = auth.currentUser; for (const x of (await getDocs(collection(plan(), "back"))).docs) await deleteDoc(x.ref); await deleteDoc(plan()); await deleteUser(u); }
