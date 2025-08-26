
import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-auth.js";
import {
  doc, setDoc
} from "https://www.gstatic.com/firebasejs/10.13.1/firebase-firestore.js";


const byId = (id) => document.getElementById(id);


const signupForm = byId("signup-form");
if (signupForm) {
  signupForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const firstname = byId("firstname").value.trim();
    const surname   = byId("surname").value.trim();
    const dob       = byId("dob").value;
    const genderEl  = document.querySelector("input[name='gender']:checked");
    const gender    = genderEl ? genderEl.value : "";
    const mobile    = byId("mobile").value.trim();
    const email     = byId("email").value.trim();
    const password  = byId("password").value;

    const msg = byId("signup-message");
    msg.className = "msg"; msg.textContent = "Creating account...";

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);

     
      await updateProfile(cred.user, { displayName: `${firstname} ${surname}` });

    
      await setDoc(doc(db, "users", cred.user.uid), {
        firstname, surname, dob, gender, mobile, email, createdAt: new Date()
      });

      msg.className = "msg success";
      msg.textContent = "Signup successful! Redirecting to login...";
      setTimeout(() => (window.location.href = "login.html"), 800);
    } catch (err) {
      msg.className = "msg error";
      msg.textContent = err.message;
    }
  });
}


const loginForm = byId("login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email    = byId("login-email").value.trim();
    const password = byId("login-password").value;
    const msg = byId("login-message");
    msg.className = "msg"; msg.textContent = "Signing in...";

    try {
      await signInWithEmailAndPassword(auth, email, password);
      msg.className = "msg success";
      msg.textContent = "Login successful! Redirecting...";
      setTimeout(() => (window.location.href = "profile.html"), 500);
    } catch (err) {
      msg.className = "msg error";
      msg.textContent = err.message;
    }
  });
}
