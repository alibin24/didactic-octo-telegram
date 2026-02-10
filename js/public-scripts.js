const body = document.body;
const hamburger = document.querySelector(".hamburger");
const mobileMenu = document.querySelector(".mobile-menu");

if (hamburger && mobileMenu) {
  hamburger.addEventListener("click", () => {
    const isOpen = body.classList.toggle("nav-open");
    hamburger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      body.classList.remove("nav-open");
      hamburger.setAttribute("aria-expanded", "false");
    });
  });
}

const testimonialTrack = document.querySelector(".testimonial-track");
const testimonialSlides = document.querySelectorAll(".testimonial");
let testimonialIndex = 0;

function showTestimonial(index) {
  if (!testimonialTrack || testimonialSlides.length === 0) return;
  testimonialTrack.style.transform = `translateX(-${index * 100}%)`;
}

const nextBtn = document.querySelector("[data-testimonial='next']");
const prevBtn = document.querySelector("[data-testimonial='prev']");

if (nextBtn && prevBtn) {
  nextBtn.addEventListener("click", () => {
    testimonialIndex = (testimonialIndex + 1) % testimonialSlides.length;
    showTestimonial(testimonialIndex);
  });

  prevBtn.addEventListener("click", () => {
    testimonialIndex =
      (testimonialIndex - 1 + testimonialSlides.length) %
      testimonialSlides.length;
    showTestimonial(testimonialIndex);
  });

  setInterval(() => {
    testimonialIndex = (testimonialIndex + 1) % testimonialSlides.length;
    showTestimonial(testimonialIndex);
  }, 8000);
}

const returnTripToggle = document.querySelector("#returnTrip");
const returnTripDetails = document.querySelector("#returnTripDetails");

if (returnTripToggle && returnTripDetails) {
  returnTripToggle.addEventListener("change", () => {
    returnTripDetails.style.display = returnTripToggle.checked ? "grid" : "none";
  });
}

const recurringToggle = document.querySelector("#recurring");
const recurringDetails = document.querySelector("#recurringDetails");

if (recurringToggle && recurringDetails) {
  recurringToggle.addEventListener("change", () => {
    recurringDetails.style.display = recurringToggle.checked ? "grid" : "none";
  });
}

const bookingForm = document.querySelector("#bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = document.querySelector(".form-message");

    if (!bookingForm.checkValidity()) {
      if (message) {
        message.textContent = "Please complete all required fields.";
        message.className = "form-message error";
      }
      return;
    }

    await initData();

    const data = loadData();
    const passengerName = bookingForm.querySelector("#passengerName").value.trim();
    const passengerPhone = bookingForm.querySelector("#passengerPhone").value.trim();
    const passengerEmail = bookingForm.querySelector("#passengerEmail").value.trim();

    let customer = data.customers.find((item) => item.phone === passengerPhone);
    if (!customer) {
      customer = {
        id: generateId("cust"),
        name: passengerName,
        phone: passengerPhone,
        email: passengerEmail,
        address: bookingForm.querySelector("#pickupAddress").value.trim(),
        specialNeeds: Array.from(
          bookingForm.querySelectorAll("input[name='needs']:checked")
        ).map((input) => input.value),
        insurance: bookingForm.querySelector("#paymentMethod").value,
        insuranceId: bookingForm.querySelector("#insuranceId").value.trim(),
        emergencyContact: null,
        preferredPickupLocations: [
          bookingForm.querySelector("#pickupAddress").value.trim(),
        ],
        frequentDestinations: [
          bookingForm.querySelector("#dropoffAddress").value.trim(),
        ],
        notes: bookingForm.querySelector("#additionalNotes").value.trim(),
        tripHistory: [],
      };
      data.customers.push(customer);
    }

    const trip = {
      id: generateId("trip"),
      status: "pending",
      bookingDate: new Date().toISOString(),
      scheduledDate: bookingForm.querySelector("#pickupDate").value,
      scheduledTime: bookingForm.querySelector("#pickupTime").value,
      customer: {
        id: customer.id,
        name: passengerName,
        phone: passengerPhone,
        specialNeeds: Array.from(
          bookingForm.querySelectorAll("input[name='needs']:checked")
        ).map((input) => input.value),
      },
      pickup: {
        address: bookingForm.querySelector("#pickupAddress").value.trim(),
        instructions: bookingForm.querySelector("#pickupInstructions").value.trim(),
      },
      dropoff: {
        address: bookingForm.querySelector("#dropoffAddress").value.trim(),
        facility: bookingForm.querySelector("#dropoffFacility").value.trim(),
      },
      assignedDriver: null,
      assignedVehicle: null,
      estimatedDistance: Number(bookingForm.querySelector("#estimatedDistance").value) || null,
      estimatedDuration: null,
      fare: null,
      insurance: bookingForm.querySelector("#paymentMethod").value,
      recurring: bookingForm.querySelector("#recurring").checked,
      recurringFrequency: bookingForm.querySelector("#frequency").value,
      returnTrip: bookingForm.querySelector("#returnTrip").checked,
      returnTime: bookingForm.querySelector("#returnTime").value,
      notes: bookingForm.querySelector("#additionalNotes").value.trim(),
      tripLog: {
        startTime: null,
        pickupTime: null,
        dropoffTime: null,
        endTime: null,
        actualDistance: null,
        actualDuration: null,
        driverNotes: null,
        status: "pending",
      },
    };

    data.trips.push(trip);
    customer.tripHistory.push(trip.id);

    saveData(data);

    bookingForm.reset();
    if (message) {
      message.textContent = "Request received. Dispatch will confirm shortly.";
      message.className = "form-message success";
    }
  });
}

const estimatorForm = document.querySelector("#fareEstimator");

if (estimatorForm) {
  estimatorForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await initData();
    const settings = loadData().settings;
    const miles = Number(document.querySelector("#estimateMiles").value);
    const wheelchair = document.querySelector("#estimateWheelchair").checked;
    const base = settings.pricing.baseFare + miles * settings.pricing.perMile;
    const total = wheelchair ? base + settings.pricing.wheelchairSurcharge : base;
    const output = document.querySelector("#estimateResult");
    if (output) {
      output.textContent = `Estimated fare: $${total.toFixed(2)}`;
    }
  });
}

const contactForm = document.querySelector("#contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = contactForm.querySelector(".form-message");
    if (!contactForm.checkValidity()) {
      if (message) {
        message.textContent = "Please complete all required fields.";
        message.className = "form-message error";
      }
      return;
    }

    await initData();
    const data = loadData();
    data.settings.contactRequests.push({
      id: generateId("contact"),
      name: contactForm.querySelector("#contactName").value.trim(),
      phone: contactForm.querySelector("#contactPhone").value.trim(),
      email: contactForm.querySelector("#contactEmail").value.trim(),
      topic: contactForm.querySelector("#contactTopic").value,
      message: contactForm.querySelector("#contactMessage").value.trim(),
      date: new Date().toISOString(),
    });
    saveData(data);
    contactForm.reset();
    if (message) {
      message.textContent = "Thanks! Dispatch will respond shortly.";
      message.className = "form-message success";
    }
  });
}

const careersForm = document.querySelector("#careersForm");

if (careersForm) {
  careersForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = careersForm.querySelector(".form-message");
    if (!careersForm.checkValidity()) {
      if (message) {
        message.textContent = "Please complete all required fields.";
        message.className = "form-message error";
      }
      return;
    }

    await initData();
    const data = loadData();
    data.settings.driverApplications.push({
      id: generateId("app"),
      name: careersForm.querySelector("#applicantName").value.trim(),
      phone: careersForm.querySelector("#applicantPhone").value.trim(),
      email: careersForm.querySelector("#applicantEmail").value.trim(),
      position: careersForm.querySelector("#applicantRole").value,
      availability: careersForm.querySelector("#applicantAvailability").value.trim(),
      experience: careersForm.querySelector("#applicantExperience").value.trim(),
      date: new Date().toISOString(),
    });
    saveData(data);
    careersForm.reset();
    if (message) {
      message.textContent = "Application received. We will follow up soon.";
      message.className = "form-message success";
    }
  });
}
