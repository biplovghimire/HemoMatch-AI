/* =========================================
   HEMOMATCH AI
   Vanilla JavaScript application
   ========================================= */

/*
  IMPORTANT:
  This is a frontend prototype.

  The matching algorithm is intentionally simple and
  transparent. It is NOT a medical compatibility engine.

  In a real deployment, blood compatibility, donor eligibility,
  identity, availability, and transfusion decisions must be
  verified by qualified medical professionals.
*/


/* =========================================
   DEMO DATA
   ========================================= */

const donors = [
  {
    id: 1,
    name: "Ram K.",
    bloodGroup: "O+",
    location: "Butwal",
    distance: 2.1,
    availability: "available"
  },
  {
    id: 2,
    name: "Sita P.",
    bloodGroup: "O+",
    location: "Butwal",
    distance: 4.3,
    availability: "available"
  },
  {
    id: 3,
    name: "Aayush T.",
    bloodGroup: "O+",
    location: "Butwal",
    distance: 3.7,
    availability: "maybe"
  },
  {
    id: 4,
    name: "Mina B.",
    bloodGroup: "A+",
    location: "Butwal",
    distance: 1.8,
    availability: "available"
  },
  {
    id: 5,
    name: "Prakash G.",
    bloodGroup: "B+",
    location: "Butwal",
    distance: 2.8,
    availability: "available"
  },
  {
    id: 6,
    name: "Anisha R.",
    bloodGroup: "O-",
    location: "Bhairahawa",
    distance: 9.5,
    availability: "available"
  },
  {
    id: 7,
    name: "Bibek S.",
    bloodGroup: "O+",
    location: "Tilottama",
    distance: 6.2,
    availability: "available"
  },
  {
    id: 8,
    name: "Rojina K.",
    bloodGroup: "AB+",
    location: "Butwal",
    distance: 2.4,
    availability: "maybe"
  },
  {
    id: 9,
    name: "Kiran M.",
    bloodGroup: "A-",
    location: "Butwal",
    distance: 3.1,
    availability: "available"
  },
  {
    id: 10,
    name: "Nisha P.",
    bloodGroup: "B-",
    location: "Bhairahawa",
    distance: 8.4,
    availability: "available"
  },
  {
    id: 11,
    name: "Suman D.",
    bloodGroup: "O-",
    location: "Butwal",
    distance: 3.9,
    availability: "available"
  },
  {
    id: 12,
    name: "Riya G.",
    bloodGroup: "AB+",
    location: "Tilottama",
    distance: 5.4,
    availability: "available"
  }
];


/* =========================================
   APPLICATION STATE
   ========================================= */

const state = {
  currentRequest: null,
  matches: [],
  selectedDonor: null,
  lastFocusedElement: null
};


/* =========================================
   DOM REFERENCES
   ========================================= */

const elements = {
  requestForm: document.getElementById("blood-request-form"),

  bloodGroup: document.getElementById("blood-group"),
  urgency: document.getElementById("urgency"),
  units: document.getElementById("units"),
  location: document.getElementById("location"),

  matchingState: document.getElementById("matching-state"),
  resultsSection: document.getElementById("results-section"),
  emptyState: document.getElementById("empty-state"),
  donorResults: document.getElementById("donor-results"),

  resultsSummary: document.getElementById("results-summary"),

  summaryBlood: document.getElementById("summary-blood"),
  summaryUrgency: document.getElementById("summary-urgency"),
  summaryLocation: document.getElementById("summary-location"),
  summaryUnits: document.getElementById("summary-units"),

  newSearchButton: document.getElementById("new-search-btn"),
  emptySearchButton: document.getElementById("empty-search-btn"),

  modal: document.getElementById("match-modal"),
  modalClose: document.getElementById("modal-close"),
  modalScore: document.getElementById("modal-score"),
  modalTitle: document.getElementById("modal-title"),
  reasonList: document.getElementById("reason-list"),
  modalRequestButton: document.getElementById("modal-request-btn"),

  successModal: document.getElementById("success-modal"),
  successMessage: document.getElementById("success-message"),
  successCloseButton: document.getElementById("success-close-btn"),

  donorForm: document.getElementById("donor-form"),
  donorName: document.getElementById("donor-name"),
  donorBloodGroup: document.getElementById("donor-blood-group"),
  donorLocation: document.getElementById("donor-location"),
  donorAvailability: document.getElementById("donor-availability"),
  donorSuccess: document.getElementById("donor-success")
};


/* =========================================
   BLOOD COMPATIBILITY
   ========================================= */

/*
  Simplified compatibility map for this prototype.

  In a real medical system this MUST NOT be used for
  transfusion decisions.
*/

const compatibleDonorGroups = {
  "A+": ["A+", "A-", "O+", "O-"],
  "A-": ["A-", "O-"],
  "B+": ["B+", "B-", "O+", "O-"],
  "B-": ["B-", "O-"],
  "AB+": ["AB+", "AB-", "A+", "A-", "B+", "B-", "O+", "O-"],
  "AB-": ["AB-", "A-", "B-", "O-"],
  "O+": ["O+", "O-"],
  "O-": ["O-"]
};


/* =========================================
   MATCHING ENGINE
   ========================================= */

function isCompatible(requestGroup, donorGroup) {
  const compatibleGroups = compatibleDonorGroups[requestGroup] || [];
  return compatibleGroups.includes(donorGroup);
}


function calculateMatch(request, donor) {
  let score = 0;
  const reasons = [];

  /*
    Compatibility is the strongest factor.
  */
  if (donor.bloodGroup === request.bloodGroup) {
    score += 60;
    reasons.push("Exact blood-group match");
  } else if (isCompatible(request.bloodGroup, donor.bloodGroup)) {
    score += 48;
    reasons.push("Compatible blood group");
  } else {
    return null;
  }

  /*
    Availability.
  */
  if (donor.availability === "available") {
    score += 20;
    reasons.push("Currently available");
  } else if (donor.availability === "maybe") {
    score += 10;
    reasons.push("May be available");
  }

  /*
    Proximity.
    Maximum 15 points.
  */
  const proximityScore = Math.max(
    0,
    Math.round(15 - donor.distance * 1.5)
  );

  score += proximityScore;

  if (donor.distance <= 3) {
    reasons.push("Very close to requested location");
  } else if (donor.distance <= 6) {
    reasons.push("Reasonably close to requested location");
  } else {
    reasons.push("Located in the nearby area");
  }

  /*
    Urgency bonus.
  */
  if (request.urgency === "critical") {
    score += 5;
    reasons.push("Prioritized for critical request");
  } else if (request.urgency === "high") {
    score += 3;
    reasons.push("Prioritized for high-urgency request");
  }

  return {
    donor,
    score: Math.min(99, score),
    reasons
  };
}


function findMatches(request) {
  return donors
    .map((donor) => calculateMatch(request, donor))
    .filter(Boolean)
    .sort((a, b) => {
      if (b.score !== a.score) {
        return b.score - a.score;
      }

      return a.donor.distance - b.donor.distance;
    })
    .slice(0, 5);
}


/* =========================================
   FORM VALIDATION
   ========================================= */

function clearErrors(form) {
  form.querySelectorAll(".form-group").forEach((group) => {
    group.classList.remove("has-error");
  });

  form.querySelectorAll(".field-error").forEach((error) => {
    error.textContent = "";
  });
}


function showFieldError(fieldId, message) {
  const field = document.getElementById(fieldId);

  if (!field) {
    return;
  }

  const group = field.closest(".form-group");
  const error = document.getElementById(`${fieldId}-error`);

  if (group) {
    group.classList.add("has-error");
  }

  if (error) {
    error.textContent = message;
  }
}


function validateRequestForm() {
  clearErrors(elements.requestForm);

  let valid = true;

  if (!elements.bloodGroup.value) {
    showFieldError(
      "blood-group",
      "Please select a blood group."
    );
    valid = false;
  }

  if (!elements.urgency.value) {
    showFieldError(
      "urgency",
      "Please select urgency."
    );
    valid = false;
  }

  if (!elements.units.value) {
    showFieldError(
      "units",
      "Please select the number of units."
    );
    valid = false;
  }

  if (!elements.location.value) {
    showFieldError(
      "location",
      "Please select a location."
    );
    valid = false;
  }

  return valid;
}


function validateDonorForm() {
  clearErrors(elements.donorForm);

  let valid = true;

  const name = elements.donorName.value.trim();

  if (!name) {
    showFieldError(
      "donor-name",
      "Please enter your name."
    );
    valid = false;
  } else if (name.length < 2) {
    showFieldError(
      "donor-name",
      "Name must contain at least 2 characters."
    );
    valid = false;
  }

  if (!elements.donorBloodGroup.value) {
    showFieldError(
      "donor-blood-group",
      "Please select a blood group."
    );
    valid = false;
  }

  if (!elements.donorLocation.value) {
    showFieldError(
      "donor-location",
      "Please select a location."
    );
    valid = false;
  }

  if (!elements.donorAvailability.value) {
    showFieldError(
      "donor-availability",
      "Please select your availability."
    );
    valid = false;
  }

  return valid;
}


/* =========================================
   REQUEST FLOW
   ========================================= */

function getRequestFromForm() {
  return {
    bloodGroup: elements.bloodGroup.value,
    urgency: elements.urgency.value,
    units: Number(elements.units.value),
    location: elements.location.value
  };
}


function startMatching(request) {
  state.currentRequest = request;
  state.matches = [];

  elements.resultsSection.classList.add("hidden");
  elements.emptyState.classList.add("hidden");
  elements.matchingState.classList.remove("hidden");

  elements.matchingState.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });

  runMatchingAnimation(request);
}


function runMatchingAnimation(request) {
  const loadingMessage = document.getElementById("loading-message");
  const stepCompatibility = document.getElementById("step-compatibility");
  const stepAvailability = document.getElementById("step-availability");
  const stepProximity = document.getElementById("step-proximity");

  stepCompatibility.classList.add("active");
  stepAvailability.classList.remove("active");
  stepProximity.classList.remove("active");

  loadingMessage.textContent = "Checking donor compatibility...";

  setTimeout(() => {
    stepAvailability.classList.add("active");
    loadingMessage.textContent = "Checking donor availability...";
  }, 350);

  setTimeout(() => {
    stepProximity.classList.add("active");
    loadingMessage.textContent = "Prioritizing the strongest matches...";
  }, 700);

  setTimeout(() => {
    state.matches = findMatches(request);

    elements.matchingState.classList.add("hidden");

    if (state.matches.length === 0) {
      showEmptyState();
    } else {
      renderResults();
    }
  }, 1100);
}


/* =========================================
   RESULTS UI
   ========================================= */

function renderResults() {
  elements.emptyState.classList.add("hidden");
  elements.resultsSection.classList.remove("hidden");

  const request = state.currentRequest;

  elements.resultsSummary.textContent =
    `${state.matches.length} potential match${state.matches.length === 1 ? "" : "es"} found for ${request.bloodGroup} • ${formatUrgency(request.urgency)} • ${request.location}`;

  elements.summaryBlood.textContent = request.bloodGroup;
  elements.summaryUrgency.textContent = formatUrgency(request.urgency);
  elements.summaryLocation.textContent = request.location;
  elements.summaryUnits.textContent = request.units;

  elements.donorResults.innerHTML = "";

  state.matches.forEach((match, index) => {
    elements.donorResults.appendChild(
      createDonorCard(match, index)
    );
  });

  elements.resultsSection.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


function createDonorCard(match, index) {
  const donor = match.donor;

  const article = document.createElement("article");

  article.className = "donor-card";

  if (index === 0) {
    article.classList.add("best-match");
  }

  const badge = index === 0
    ? `<span class="match-badge">🥇 BEST MATCH</span>`
    : "";

  const availabilityLabel =
    donor.availability === "available"
      ? "Available"
      : "Maybe available";

  const availabilityClass =
    donor.availability === "available"
      ? "available"
      : "maybe";

  article.innerHTML = `
    <div class="donor-top">
      <div>
        ${badge}
        <h3 class="donor-name">${escapeHTML(donor.name)}</h3>
        <div class="donor-blood">${escapeHTML(donor.bloodGroup)} donor</div>
      </div>

      <div class="match-score">
        <strong>${match.score}%</strong>
        <span>Match</span>
      </div>
    </div>

    <div class="donor-meta">
      <span class="meta-item availability ${availabilityClass}">
        ● ${availabilityLabel}
      </span>

      <span class="meta-item">
        📍 ${donor.distance.toFixed(1)} km
      </span>

      <span class="meta-item">
        ${escapeHTML(donor.location)}
      </span>
    </div>

    <div class="donor-actions">
      <button
        class="btn btn-explain"
        type="button"
        data-action="explain"
        data-donor-id="${donor.id}"
      >
        Why this match?
      </button>

      <button
        class="btn btn-primary"
        type="button"
        data-action="request"
        data-donor-id="${donor.id}"
      >
        Request Donor
      </button>
    </div>
  `;

  return article;
}


function showEmptyState() {
  elements.resultsSection.classList.add("hidden");
  elements.emptyState.classList.remove("hidden");

  elements.emptyState.scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
}


function resetSearch() {
  state.currentRequest = null;
  state.matches = [];
  state.selectedDonor = null;

  elements.resultsSection.classList.add("hidden");
  elements.emptyState.classList.add("hidden");
  elements.matchingState.classList.add("hidden");

  elements.requestForm.reset();
  clearErrors(elements.requestForm);

  document.getElementById("find-blood").scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}


/* =========================================
   MATCH EXPLANATION
   ========================================= */

function openMatchModal(match) {
  if (!match) {
    return;
  }

  state.selectedDonor = match;
  state.lastFocusedElement = document.activeElement;

  elements.modalScore.textContent = `${match.score}%`;
  elements.modalTitle.textContent =
    `Why ${match.donor.name} is recommended`;

  elements.reasonList.innerHTML = "";

  match.reasons.forEach((reason) => {
    const item = document.createElement("div");

    item.className = "reason-item";

    item.innerHTML = `
      <span>${escapeHTML(reason)}</span>
      <span class="reason-check" aria-label="Matched">✓</span>
    `;

    elements.reasonList.appendChild(item);
  });

  elements.modal.classList.remove("hidden");
  document.body.classList.add("modal-open");

  elements.modalClose.focus();
}


function closeMatchModal() {
  elements.modal.classList.add("hidden");
  document.body.classList.remove("modal-open");

  if (state.lastFocusedElement) {
    state.lastFocusedElement.focus();
  }
}


/* =========================================
   REQUEST DONOR
   ========================================= */

function requestDonor(match) {
  if (!match) {
    return;
  }

  state.selectedDonor = match;

  elements.successMessage.textContent =
    `Your demo request has been created for ${match.donor.name}.`;

  elements.successModal.classList.remove("hidden");
  document.body.classList.add("modal-open");

  closeMatchModal();

  elements.successModal.classList.remove("hidden");
  document.body.classList.add("modal-open");

  elements.successCloseButton.focus();
}


function closeSuccessModal() {
  elements.successModal.classList.add("hidden");
  document.body.classList.remove("modal-open");

  state.selectedDonor = null;
}


/* =========================================
   DONOR REGISTRATION
   ========================================= */

function registerDonor() {
  if (!validateDonorForm()) {
    return;
  }

  const donor = {
    id: Date.now(),
    name: elements.donorName.value.trim(),
    bloodGroup: elements.donorBloodGroup.value,
    location: elements.donorLocation.value,
    availability: elements.donorAvailability.value,
    distance: 2.5
  };

  donors.push(donor);

  elements.donorForm.reset();
  clearErrors(elements.donorForm);

  elements.donorSuccess.classList.remove("hidden");

  setTimeout(() => {
    elements.donorSuccess.classList.add("hidden");
  }, 6000);
}


/* =========================================
   UTILITY FUNCTIONS
   ========================================= */

function formatUrgency(value) {
  const labels = {
    critical: "Critical",
    high: "High",
    normal: "Normal"
  };

  return labels[value] || value;
}


function escapeHTML(value) {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}


/* =========================================
   EVENT LISTENERS
   ========================================= */

elements.requestForm.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!validateRequestForm()) {
    return;
  }

  const request = getRequestFromForm();

  startMatching(request);
});


elements.newSearchButton.addEventListener("click", resetSearch);

elements.emptySearchButton.addEventListener("click", resetSearch);


/*
  Event delegation for dynamically generated donor cards.
*/
elements.donorResults.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) {
    return;
  }

  const donorId = Number(button.dataset.donorId);

  const match = state.matches.find(
    (item) => item.donor.id === donorId
  );

  if (!match) {
    return;
  }

  if (button.dataset.action === "explain") {
    openMatchModal(match);
  }

  if (button.dataset.action === "request") {
    requestDonor(match);
  }
});


elements.modalClose.addEventListener("click", closeMatchModal);


elements.modalRequestButton.addEventListener("click", () => {
  if (state.selectedDonor) {
    const selected = state.selectedDonor;

    closeMatchModal();

    setTimeout(() => {
      requestDonor(selected);
    }, 50);
  }
});


elements.successCloseButton.addEventListener(
  "click",
  closeSuccessModal
);


/*
  Donor form.
*/
elements.donorForm.addEventListener("submit", (event) => {
  event.preventDefault();

  registerDonor();
});


/*
  Close modal by clicking outside the dialog.
*/
elements.modal.addEventListener("click", (event) => {
  if (event.target === elements.modal) {
    closeMatchModal();
  }
});


elements.successModal.addEventListener("click", (event) => {
  if (event.target === elements.successModal) {
    closeSuccessModal();
  }
});


/*
  Escape closes open dialogs.
*/
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") {
    return;
  }

  if (!elements.modal.classList.contains("hidden")) {
    closeMatchModal();
  }

  if (!elements.successModal.classList.contains("hidden")) {
    closeSuccessModal();
  }
});


/* =========================================
   INITIALIZATION
   ========================================= */

function initApp() {
  clearErrors(elements.requestForm);
  clearErrors(elements.donorForm);

  console.log("HemoMatch AI initialized.");
}


initApp();