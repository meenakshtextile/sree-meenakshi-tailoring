
import { db } from "./firebase.js";

import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const bookingForm = document.getElementById("bookingForm");
const serviceSelect = document.getElementById("service");
const modelSection = document.getElementById("modelSection");
const modelCards = document.getElementById("modelCards");
const dressModel = document.getElementById("dressModel");
const varietySection = document.getElementById("varietySection");
const dressVariety = document.getElementById("dressVariety");
const measurementSection = document.getElementById("measurementSection");
const measurementFields = document.getElementById("measurementFields");

const WHATSAPP_NUMBER = "918608731929";

let catalogue = [];
let selectedModel = null;

const starterModels = {
  "Blouse": [
    "Princess Cut", "Boat Neck", "Round Neck", "V-Neck",
    "Sweetheart Neck", "Square Neck", "High Neck", "Collar Neck",
    "Halter Neck", "Backless", "Deep Back Neck", "Keyhole",
    "U-Neck", "Puff Sleeve", "Elbow Sleeve", "Full Sleeve",
    "Sleeveless", "Cold Shoulder", "Bridal Blouse", "Maggam Work",
    "Padded Blouse", "Corset Blouse", "Peplum Blouse",
    "Jacket Style", "Mirror Work", "Cape Style"
  ],

  "Tops": [
    "Crop Top", "Peplum Top", "Off Shoulder", "Cold Shoulder",
    "Halter Top", "Tube Top", "Corset Top", "Wrap Top",
    "Ruffle Top", "Bell Sleeve", "Puff Sleeve", "One Shoulder",
    "Square Neck", "V-Neck", "High Neck", "Shirt Style",
    "Tunic Top", "Asymmetric Top", "Tie-Up Top", "Babydoll Top",
    "Empire Waist", "Kaftan Top", "Longline Top", "Layered Top"
  ],

  "Kurti": [
    "Anarkali", "A-Line", "Straight Cut", "Angrakha",
    "Floor Length", "Asymmetric", "High Low", "Jacket Style",
    "Kaftan", "Pakistani", "Front Slit", "Side Slit",
    "Princess Cut", "Frock Style", "Shirt Style", "Tail Cut",
    "Panelled", "Umbrella"
  ],

  "Lehenga": [
    "Circular", "A-Line", "Panelled", "Mermaid",
    "Bridal", "Kali", "Double Layer", "Ruffle",
    "Jacket Lehenga", "Trail Lehenga", "Half Saree"
  ],

  "Western Dress": [
    "Maxi Dress", "Midi Dress", "Mini Dress", "Bodycon",
    "Fit and Flare", "A-Line Dress", "Wrap Dress",
    "Shirt Dress", "Shift Dress", "Sheath Dress",
    "Mermaid Dress", "Empire Waist", "Babydoll Dress",
    "Off Shoulder", "One Shoulder", "Halter Dress",
    "Slip Dress", "Tube Dress", "Corset Dress",
    "High Low Dress", "Ruffle Dress", "Tiered Dress",
    "Smocked Dress", "Asymmetric Dress", "Cocktail Dress",
    "Evening Gown", "Cape Dress", "Jumpsuit",
    "Romper", "Co-ord Set"
  ],

  "Skirt": [
    "Pleated Skirt", "Circular Skirt", "Pencil Skirt",
    "Mermaid Skirt", "A-Line Skirt", "Tiered Skirt",
    "Wrap Skirt", "Maxi Skirt", "Mini Skirt"
  ],

  "Pants": [
    "Palazzo", "Straight Pants", "Cigarette Pants",
    "Ankle Pants", "Wide Leg", "Bootcut", "Flared Pants",
    "Bell Bottom", "Dhoti Pants", "Harem Pants",
    "Sharara", "Gharara", "Churidar", "Salwar",
    "Patiala", "Leggings", "Jogger", "Cargo",
    "Culottes", "Capri"
  ],

  "Kids Wear": [
    "Girls Frock", "Kids Party Dress", "Kids Lehenga",
    "Kids Gown", "Pattu Pavadai"
  ]
};

const defaultVarieties = [
  "Simple Design",
  "Designer Design",
  "Party Wear",
  "Wedding Wear",
  "Traditional",
  "Modern",
  "Custom Design"
];

const defaultMeasurements = {
  "Blouse": [
    "Chest", "Waist", "Shoulder", "Sleeve",
    "Blouse Length", "Front Neck Depth", "Back Neck Depth"
  ],

  "Tops": [
    "Chest", "Waist", "Shoulder", "Sleeve",
    "Top Length", "Hip"
  ],

  "Kurti": [
    "Chest", "Waist", "Hip", "Shoulder",
    "Sleeve", "Kurti Length"
  ],

  "Lehenga": [
    "Waist", "Hip", "Lehenga Length"
  ],

  "Western Dress": [
    "Chest", "Waist", "Hip", "Shoulder",
    "Sleeve", "Dress Length"
  ],

  "Skirt": [
    "Waist", "Hip", "Skirt Length"
  ],

  "Pants": [
    "Waist", "Hip", "Thigh", "Length",
    "Inseam", "Bottom"
  ],

  "Kids Wear": [
    "Chest", "Waist", "Shoulder",
    "Sleeve", "Dress Length"
  ]
};

// Normalize category names.
function normalizeCategory(category) {
  return String(category || "").trim().toLowerCase();
}

// Load models from Firestore and fill missing categories.
async function loadCatalogue() {
  try {
    const snapshot = await getDocs(collection(db, "dressCatalog"));

    catalogue = snapshot.docs.map(document => {
      const data = document.data();

      return {
        id: document.id,
        ...data,
        category: String(data.category || "").trim(),
        model: String(data.model || "").trim()
      };
    }).filter(item => item.category && item.model);

    // Add starter models for categories missing from Firestore.
    Object.entries(starterModels).forEach(([category, models]) => {
      const categoryExists = catalogue.some(
        item => normalizeCategory(item.category) === normalizeCategory(category)
      );

      if (!categoryExists) {
        models.forEach(model => {
          catalogue.push({
            id: category + "-" + model,
            category,
            model,
            imageUrl: "",
            varieties: [...defaultVarieties],
            measurements: [...(defaultMeasurements[category] || [])]
          });
        });
      }
    });

    console.log("Dress catalogue loaded:", catalogue);

    if (serviceSelect.value) {
      showModels(serviceSelect.value);
    }

  } catch (error) {
    console.error("Catalogue loading error:", error);

    useStarterModels();

    if (serviceSelect.value) {
      showModels(serviceSelect.value);
    }
  }
}

// Use all starter models.
function useStarterModels() {
  catalogue = [];

  Object.entries(starterModels).forEach(([category, models]) => {
    models.forEach(model => {
      catalogue.push({
        id: category + "-" + model,
        category,
        model,
        imageUrl: "",
        varieties: [...defaultVarieties],
        measurements: [...(defaultMeasurements[category] || [])]
      });
    });
  });
}

// Show models for selected category.
function showModels(category) {
  modelCards.innerHTML = "";
  dressModel.innerHTML = '<option value="">Select a model</option>';

  selectedModel = null;
  varietySection.hidden = true;
  measurementSection.hidden = true;

  if (!category || category === "Other") {
    modelSection.hidden = true;
    return;
  }

  modelSection.hidden = false;

  const models = catalogue.filter(
    item => normalizeCategory(item.category) === normalizeCategory(category)
  );

  if (models.length === 0) {
    modelCards.innerHTML = "<p>No models available in this category yet.</p>";
    return;
  }

  models.forEach((item, index) => {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "model-card";

    if (item.imageUrl && String(item.imageUrl).trim()) {
      const image = document.createElement("img");

      image.src = item.imageUrl;
      image.alt = item.model || "Dress model";
      image.loading = "lazy";

      image.onerror = () => {
        image.replaceWith(makePlaceholder());
      };

      card.appendChild(image);

    } else {
      card.appendChild(makePlaceholder());
    }

    const name = document.createElement("strong");
    name.textContent = item.model;

    card.appendChild(name);

    card.addEventListener("click", () => {
      selectModel(item, card);
    });

    modelCards.appendChild(card);

    const option = document.createElement("option");

    option.value = String(index);
    option.textContent = item.model;

    dressModel.appendChild(option);
  });
}

// Model photo placeholder.
function makePlaceholder() {
  const placeholder = document.createElement("div");

  placeholder.className = "model-placeholder";
  placeholder.textContent = "Model Photo";

  return placeholder;
}

// Select model.
function selectModel(item, card) {
  selectedModel = item;

  document.querySelectorAll(".model-card").forEach(element => {
    element.classList.remove("selected");
  });

  card.classList.add("selected");

  const models = catalogue.filter(
    model => normalizeCategory(model.category) === normalizeCategory(item.category)
  );

  dressModel.value = String(
    models.findIndex(model => model.id === item.id)
  );

  showVarieties(item);
  showMeasurements(item);
}

// Select model using dropdown.
dressModel.addEventListener("change", () => {
  const category = serviceSelect.value;

  const models = catalogue.filter(
    item => normalizeCategory(item.category) === normalizeCategory(category)
  );

  const item = models[Number(dressModel.value)];

  if (!item) {
    selectedModel = null;
    varietySection.hidden = true;
    measurementSection.hidden = true;
    return;
  }

  const cards = document.querySelectorAll(".model-card");

  cards.forEach(card => card.classList.remove("selected"));

  const selectedCard = cards[Number(dressModel.value)];

  if (selectedCard) {
    selectedCard.classList.add("selected");
  }

  selectedModel = item;

  showVarieties(item);
  showMeasurements(item);
});

// Show design varieties.
function showVarieties(item) {
  varietySection.hidden = false;

  dressVariety.innerHTML = '<option value="">Select a variety</option>';

  const varieties =
    Array.isArray(item.varieties) && item.varieties.length
      ? item.varieties
      : defaultVarieties;

  document.getElementById("varietyHeading").textContent =
    item.model + " - Choose Variety";

  varieties.forEach(variety => {
    const option = document.createElement("option");

    option.value = variety;
    option.textContent = variety;

    dressVariety.appendChild(option);
  });
}

// Show measurement fields.
function showMeasurements(item) {
  measurementSection.hidden = false;

  measurementFields.innerHTML = "";

  const fields =
    Array.isArray(item.measurements) && item.measurements.length
      ? item.measurements
      : defaultMeasurements[item.category] || [];

  document.getElementById("measurementTitle").textContent =
    item.model + " Measurements (inches)";

  if (fields.length === 0) {
    measurementFields.innerHTML =
      "<p>Measurement fields are not configured for this category.</p>";
    return;
  }

  fields.forEach(field => {
    const wrapper = document.createElement("label");

    wrapper.textContent = field;

    const input = document.createElement("input");

    input.type = "number";
    input.step = "0.1";
    input.min = "0";
    input.placeholder = "Enter " + field;
    input.dataset.measurement = field;

    wrapper.appendChild(input);
    measurementFields.appendChild(wrapper);
  });
}

// Category change.
serviceSelect.addEventListener("change", () => {
  showModels(serviceSelect.value);
});

// WhatsApp helper.
function openWhatsApp(message) {
  const url =
    "https://wa.me/" + WHATSAPP_NUMBER +
    "?text=" + encodeURIComponent(message);

  window.open(url, "_blank");
}

// Booking submission.
bookingForm.addEventListener("submit", async event => {
  event.preventDefault();

  const customerName =
    document.getElementById("customerName").value.trim();

  const customerPhone =
    document.getElementById("customerPhone").value.trim();

  const service = serviceSelect.value;

  const bookingDate =
    document.getElementById("bookingDate").value;

  const customerMessage =
    document.getElementById("customerMessage").value.trim();

  if (!/^[0-9]{10}$/.test(customerPhone)) {
    alert("Please enter a valid 10-digit mobile number.");
    return;
  }

  if (service !== "Other" && !selectedModel) {
    alert("Please select a dress model.");
    return;
  }

  if (service !== "Other" && !dressVariety.value) {
    alert("Please select a design variety.");
    return;
  }

  const measurements = {};

  document.querySelectorAll("[data-measurement]").forEach(input => {
    measurements[input.dataset.measurement] = input.value.trim();
  });

  const booking = {
    customerName,
    customerPhone,
    service,
    model: selectedModel ? selectedModel.model : "Custom Request",
    variety: dressVariety.value || "",
    modelImage: selectedModel ? selectedModel.imageUrl || "" : "",
    bookingDate,
    measurements,
    customerMessage,
    status: "Pending",
    createdAt: serverTimestamp()
  };

  const whatsappMessage = `
SREE MEENAKSHI TAILORING - BOOKING

Name: ${customerName}
Phone: ${customerPhone}
Category: ${service}
Model: ${booking.model}
Variety: ${booking.variety}
Date: ${bookingDate}

Measurements:
${Object.entries(measurements)
  .map(([key, value]) => key + ": " + (value || "Not provided") + " inches")
  .join("\n")}

Requirements: ${customerMessage}
`;

  const submitButton =
    bookingForm.querySelector('button[type="submit"]');

  submitButton.disabled = true;
  submitButton.textContent = "Submitting...";

  try {
    await addDoc(collection(db, "bookings"), booking);

    alert("Your booking has been submitted successfully!");

    bookingForm.reset();

    selectedModel = null;
    modelSection.hidden = true;
    varietySection.hidden = true;
    measurementSection.hidden = true;

    openWhatsApp(whatsappMessage);

  } catch (error) {
    console.error("Booking error:", error);

    alert("Booking failed. Please try again or contact our shop.");

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Submit Booking";
  }
});

// WhatsApp button in contact section.
window.bookNow = function () {
  openWhatsApp(
    "Hello Sree Meenakshi Tailoring. I would like to enquire about stitching."
  );
};

// Set minimum booking date to today.
const dateInput = document.getElementById("bookingDate");

const today = new Date();

const localDate = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

dateInput.min = localDate;

// Load catalogue.
loadCatalogue();
