
import { auth, db } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

function wireBookingButtons(user) {
  document.querySelectorAll("[data-book]").forEach(btn => {
    btn.addEventListener("click", async () => {
      const showTitle = btn.getAttribute("data-title");
      const state     = btn.getAttribute("data-state");
      const price     = btn.getAttribute("data-price");

      if (!user) {
        alert("Please log in to book a show.");
        window.location.href = "login.html";
        return;
      }

      try {
        await addDoc(collection(db, "bookings"), {
          userId: user.uid,
          userEmail: user.email,
          showTitle,
          state,
          price,
          bookedAt: serverTimestamp()
        });
        alert(`Booking confirmed for "${showTitle}" in ${state}`);
      } catch (err) {
        console.error(err);
        alert("Booking failed. Please try again.");
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const showTitle = localStorage.getItem("selectedShow");
  const titleElement = document.getElementById("show-title");

  if (titleElement && showTitle) {
    titleElement.textContent = `Confirm Booking for: ${showTitle}`;
  }

  const bookingForm = document.getElementById("booking-form");

  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const tickets = document.getElementById("tickets").value;
      const seat = document.getElementById("seat").value;
      const date = document.getElementById("date").value;
      const time = document.getElementById("time").value;

      alert(`✅ Booking Confirmed!\n\nShow: ${showTitle}\nTickets: ${tickets}\nSeat: ${seat}\nDate: ${date}\nTime: ${time}`);
    });
  }
});



onAuthStateChanged(auth, (user) => {
  wireBookingButtons(user || null);
});


document.addEventListener("DOMContentLoaded", () => {
  const confirmBtn = document.getElementById("confirm-btn");

  if (confirmBtn) {
    confirmBtn.addEventListener("click", (e) => {
      e.preventDefault();
      alert("Booking Confirmed!");
    });
  }
});



function bookShow(showName, price) {
  
  localStorage.setItem("selectedShow", JSON.stringify({ showName, price }));
 
  window.location.href = "booking.html";
}


document.addEventListener("DOMContentLoaded", () => {
  const showNameEl = document.getElementById("show-name");
  const bookingForm = document.getElementById("booking-form");

 
  const selectedShow = JSON.parse(localStorage.getItem("selectedShow"));
  if (selectedShow && showNameEl) {
    showNameEl.textContent = `Show: ${selectedShow.showName} | Price: ${selectedShow.price}`;
  }


  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const tickets = document.getElementById("tickets").value;
      const seat = document.getElementById("seat").value;
      const date = document.getElementById("date").value;
      const time = document.getElementById("time").value;

      alert(`✅ Booking Confirmed!\n
        Show: ${selectedShow.showName}\n
        Price: ${selectedShow.price}\n
        Tickets: ${tickets}\n
        Seat: ${seat}\n
        Date: ${date}\n
        Time: ${time}`);

    
    });
  }
});


