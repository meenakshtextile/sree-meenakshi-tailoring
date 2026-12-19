
import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

// ===================================
// WHATSAPP NUMBER
// ===================================

const whatsappNumber = "918608731929";

// ===================================
// GENERAL WHATSAPP ENQUIRY
// ===================================

window.bookNow = function () {

    const message =
        "Hello! I want to enquire about stitching at Sree Meenakshi Tailoring.";

    const whatsappURL =
        `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank");

};

// ===================================
// CUSTOMER BOOKING FORM
// ===================================

const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {

    bookingForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        // CUSTOMER DETAILS

        const name = document.getElementById("customerName").value.trim();

        const phone = document.getElementById("customerPhone").value.trim();

        const service = document.getElementById("service").value;

        const date = document.getElementById("bookingDate").value;

        const message = document.getElementById("customerMessage").value.trim();


        // B L O U S E   M E A S U R E M E N T S

        const chest = document.getElementById("chest").value;

        const waist = document.getElementById("waist").value;

        const shoulder = document.getElementById("shoulder").value;

        const sleeve = document.getElementById("sleeve").value;

        const blouseLength = document.getElementById("blouseLength").value;


        // ===================================
        // WHATSAPP BOOKING MESSAGE
        // ===================================

        const whatsappMessage = `Hello Sree Meenakshi Tailoring!

NEW BOOKING

Customer Name: ${name}

Phone Number: ${phone}

Stitching Service: ${service}

Booking Date: ${date}


BLOUSE MEASUREMENTS (INCHES)

Chest: ${chest || "Not provided"}

Waist: ${waist || "Not provided"}

Shoulder: ${shoulder || "Not provided"}

Sleeve Length: ${sleeve || "Not provided"}

Blouse Length: ${blouseLength || "Not provided"}


CUSTOMER REQUIREMENTS

${message || "None"}

Thank you!`;


        // ===================================
        // OPEN WHATSAPP
        // ===================================

        const whatsappURL =
            `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`;

        // Open WhatsApp from the submit action
        const whatsappWindow = window.open(whatsappURL, "_blank");


        // ===================================
        // SAVE BOOKING TO FIREBASE
        // ===================================

        try {

            await addDoc(collection(db, "bookings"), {

                name: name,

                phone: phone,

                service: service,

                date: date,

                chest: chest,

                waist: waist,

                shoulder: shoulder,

                sleeve: sleeve,

                blouseLength: blouseLength,

                message: message,

                status: "Pending",

                createdAt: serverTimestamp()

            });


            // ===================================
            // SUCCESS
            // ===================================

            alert("Your booking has been saved successfully!");

            bookingForm.reset();


            // ===================================
            // CHECK WHATSAPP
            // ===================================

            if (!whatsappWindow) {

                alert("Please allow pop-ups to open WhatsApp.");

            }

        } catch (error) {

            console.error("Firebase Booking Error:", error);

            alert(
                "WhatsApp booking was attempted, but Firebase could not save your booking. Please check your internet connection and Firebase settings."
            );

        }

    });

}


// ===================================
// WEBSITE LOADED
// ===================================

console.log("Firebase connected.");

console.log("Sree Meenakshi Tailoring website loaded.");

console.log("WhatsApp booking system ready.");
