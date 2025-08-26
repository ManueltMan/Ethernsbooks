
import { auth, db } from './firebase-config.js';
import { doc, getDoc, setDoc, onSnapshot, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";


const emailEl = document.getElementById("profile-email");
const phoneEl = document.getElementById("profile-phone");
const locationEl = document.getElementById("profile-location");
const savedListEl = document.querySelector(".saved-list");

const logoutBtn = document.getElementById("logoutBtn");
logoutBtn.addEventListener("click", () => auth.signOut().then(() => window.location.href = "login.html"));


auth.onAuthStateChanged(async (user) => {
  if (!user) {
    window.location.href = "login.html"; 
    return;
  }

  const uid = user.uid;
  const userRef = doc(db, "users", uid);


  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) {
    await setDoc(userRef, {
      email: user.email || "",
      phone: "",
      location: "",
      savedEvents: [] 
    });
  }

 
  onSnapshot(userRef, (docSnap) => {
    if (!docSnap.exists()) return;
    const data = docSnap.data();

    emailEl.textContent = data.email || "Not set";
    phoneEl.textContent = data.phone || "Not set";
    locationEl.textContent = data.location || "Not set";

   
    savedListEl.innerHTML = "<h3>Saved Events</h3>"; // reset
    if (data.savedEvents && data.savedEvents.length > 0) {
      data.savedEvents.forEach(ev => {
        const div = document.createElement("div");
        div.className = "event-item";
        div.textContent = `${ev.title} — ${ev.price} — ${ev.date}`;
        savedListEl.appendChild(div);
      });
    } else {
      const emptyMsg = document.createElement("div");
      emptyMsg.className = "event-item";
      emptyMsg.textContent = "No saved events yet.";
      savedListEl.appendChild(emptyMsg);
    }
  });
});


export async function addSavedEvent(event) {
  const user = auth.currentUser;
  if (!user) return;

  const userRef = doc(db, "users", user.uid);
  await updateDoc(userRef, {
    savedEvents: arrayUnion(event)
  });
}
