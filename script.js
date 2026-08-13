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

/* =========================================================
   HEMOMATCH AI — DARK MODE
   ========================================================= */

const themeToggle = document.getElementById("theme-toggle");
const themeIcon = document.getElementById("theme-icon");

function applyTheme(theme) {
  if (theme === "dark") {
    document.body.classList.add("dark-mode");
    themeIcon.textContent = "☀️";
    themeToggle.setAttribute("aria-label", "Switch to light mode");
  } else {
    document.body.classList.remove("dark-mode");
    themeIcon.textContent = "🌙";
    themeToggle.setAttribute("aria-label", "Switch to dark mode");
  }

  localStorage.setItem("hemomatch-theme", theme);
}

const savedTheme = localStorage.getItem("hemomatch-theme");

if (savedTheme) {
  applyTheme(savedTheme);
} else {
  applyTheme(
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light"
  );
}

themeToggle.addEventListener("click", () => {
  const isDark = document.body.classList.contains("dark-mode");

  applyTheme(isDark ? "light" : "dark");
});


/* =========================================================
   HEMOMATCH AI ASSISTANT
   ========================================================= */

const aiToggle = document.getElementById("ai-toggle");
const aiChat = document.getElementById("ai-chat");
const aiClose = document.getElementById("ai-close");
const aiForm = document.getElementById("ai-form");
const aiInput = document.getElementById("ai-input");
const aiMessages = document.getElementById("ai-messages");

aiToggle.addEventListener("click", () => {
  aiChat.classList.toggle("hidden");

  if (!aiChat.classList.contains("hidden")) {
    setTimeout(() => aiInput.focus(), 100);
  }
});

aiClose.addEventListener("click", () => {
  aiChat.classList.add("hidden");
});


/* =========================================================
   BLOOD COMPATIBILITY DATABASE
   Red blood cell donation compatibility
   ========================================================= */

const bloodCompatibility = {

  "O-": {
    canReceiveFrom: ["O-"],
    canDonateTo: [
      "O-",
      "O+",
      "A-",
      "A+",
      "B-",
      "B+",
      "AB-",
      "AB+"
    ]
  },

  "O+": {
    canReceiveFrom: [
      "O-",
      "O+"
    ],
    canDonateTo: [
      "O+",
      "A+",
      "B+",
      "AB+"
    ]
  },

  "A-": {
    canReceiveFrom: [
      "O-",
      "A-"
    ],
    canDonateTo: [
      "A-",
      "A+",
      "AB-",
      "AB+"
    ]
  },

  "A+": {
    canReceiveFrom: [
      "O-",
      "O+",
      "A-",
      "A+"
    ],
    canDonateTo: [
      "A+",
      "AB+"
    ]
  },

  "B-": {
    canReceiveFrom: [
      "O-",
      "B-"
    ],
    canDonateTo: [
      "B-",
      "B+",
      "AB-",
      "AB+"
    ]
  },

  "B+": {
    canReceiveFrom: [
      "O-",
      "O+",
      "B-",
      "B+"
    ],
    canDonateTo: [
      "B+",
      "AB+"
    ]
  },

  "AB-": {
    canReceiveFrom: [
      "O-",
      "A-",
      "B-",
      "AB-"
    ],
    canDonateTo: [
      "AB-",
      "AB+"
    ]
  },

  "AB+": {
    canReceiveFrom: [
      "O-",
      "O+",
      "A-",
      "A+",
      "B-",
      "B+",
      "AB-",
      "AB+"
    ],
    canDonateTo: [
      "AB+"
    ]
  }

};


/* =========================================================
   BLOOD GROUP DETECTION
   ========================================================= */

function normalizeBloodGroup(text) {

  if (!text) {
    return null;
  }

  let value = text
    .toUpperCase()
    .replace(/\s/g, "")
    .replace(/POSITIVE/g, "+")
    .replace(/NEGATIVE/g, "-")
    .replace(/PLUS/g, "+")
    .replace(/MINUS/g, "-")
    .replace(/−/g, "-");

  const groups = [
    "AB+",
    "AB-",
    "A+",
    "A-",
    "B+",
    "B-",
    "O+",
    "O-"
  ];

  for (const group of groups) {
    if (value.includes(group)) {
      return group;
    }
  }

  return null;
}


/* =========================================================
   COMPATIBILITY QUESTION DETECTION
   ========================================================= */

function answerBloodQuestion(message) {

  const lower = message.toLowerCase();

  const detectedGroups = [];

  const groups = [
    "AB+",
    "AB-",
    "A+",
    "A-",
    "B+",
    "B-",
    "O+",
    "O-"
  ];

  groups.forEach(group => {

    const normalized = group
      .replace("+", "\\+")
      .replace("-", "\\-");

    const regex = new RegExp(normalized, "i");

    if (regex.test(message)) {
      detectedGroups.push(group);
    }

  });


  /* -------------------------------------------------------
     Need at least one blood group
     ------------------------------------------------------- */

  if (detectedGroups.length === 0) {
    return null;
  }


  /* -------------------------------------------------------
     Two blood groups = compatibility question
     ------------------------------------------------------- */

  if (detectedGroups.length >= 2) {

    const first = detectedGroups[0];
    const second = detectedGroups[1];

    const firstData = bloodCompatibility[first];

    if (!firstData) {
      return null;
    }

    const firstCanDonateToSecond =
      firstData.canDonateTo.includes(second);

    const secondCanDonateToFirst =
      bloodCompatibility[second].canDonateTo.includes(first);


    if (
      lower.includes("donate") ||
      lower.includes("give") ||
      lower.includes("support") ||
      lower.includes("compatible") ||
      lower.includes("match")
    ) {

      if (firstCanDonateToSecond) {

        return `
          <strong>Yes — generally compatible for red blood cell donation. 🩸</strong>
          <br><br>
          <strong>${first}</strong> can donate red blood cells to
          <strong>${second}</strong>.
          <br><br>
          For example, ${first} → ${second}.
          <br><br>
          <small>
          ⚠️ This is general educational information. Hospitals must
          perform proper blood typing, crossmatching, and eligibility
          checks before transfusion.
          </small>
        `;

      } else {

        return `
          <strong>Generally, no for red blood cell donation. 🩸</strong>
          <br><br>
          <strong>${first}</strong> is not normally compatible as a
          red blood cell donor for <strong>${second}</strong>.
          <br><br>
          Please ask the hospital blood bank to confirm compatibility.
          <br><br>
          <small>
          ⚠️ This assistant provides educational information only and
          cannot determine whether a real transfusion is safe.
          </small>
        `;

      }
    }


    if (
      lower.includes("receive") ||
      lower.includes("get blood") ||
      lower.includes("take blood")
    ) {

      if (firstData.canReceiveFrom.includes(second)) {

        return `
          <strong>Generally yes. 🩸</strong>
          <br><br>
          A person with <strong>${first}</strong> can generally receive
          red blood cells from <strong>${second}</strong>.
          <br><br>
          However, the hospital must perform compatibility testing
          before transfusion.
        `;

      } else {

        return `
          <strong>Generally no. 🩸</strong>
          <br><br>
          <strong>${first}</strong> would not normally receive red blood
          cells from <strong>${second}</strong>.
          <br><br>
          The hospital blood bank should make the final decision after
          proper testing.
        `;

      }
    }
  }


  /* -------------------------------------------------------
     "Who can donate to me?"
     ------------------------------------------------------- */

  if (
    lower.includes("who can donate") ||
    lower.includes("donors can") ||
    lower.includes("can donate to me") ||
    lower.includes("receive from")
  ) {

    const recipient = detectedGroups[0];

    const donors =
      bloodCompatibility[recipient].canReceiveFrom;

    return `
      <strong>If your blood group is ${recipient}:</strong> 🩸
      <br><br>
      For red blood cell transfusion, the compatible donor groups
      are generally:
      <br><br>
      <strong>${donors.join(", ")}</strong>
      <br><br>
      <small>
      This does not replace hospital crossmatching or professional
      medical advice.
      </small>
    `;
  }


  /* -------------------------------------------------------
     "Who can I donate to?"
     ------------------------------------------------------- */

  if (
    lower.includes("who can i donate") ||
    lower.includes("donate to") ||
    lower.includes("give blood to")
  ) {

    const donor = detectedGroups[0];

    const recipients =
      bloodCompatibility[donor].canDonateTo;

    return `
      <strong>If your blood group is ${donor}:</strong> 🩸
      <br><br>
      Your red blood cells can generally be donated to:
      <br><br>
      <strong>${recipients.join(", ")}</strong>
      <br><br>
      <small>
      Actual donation and transfusion decisions must be made by
      qualified medical professionals.
      </small>
    `;
  }


  /* -------------------------------------------------------
     Basic blood group information
     ------------------------------------------------------- */

  if (
    lower.includes("blood group") ||
    lower.includes("blood type") ||
    lower.includes("compatible")
  ) {

    const group = detectedGroups[0];

    return `
      <strong>${group} blood group information 🩸</strong>
      <br><br>
      Compatible red blood cell recipients:
      <strong>${bloodCompatibility[group].canDonateTo.join(", ")}</strong>
      <br><br>
      Compatible red blood cell donors:
      <strong>${bloodCompatibility[group].canReceiveFrom.join(", ")}</strong>
      <br><br>
      <small>
      These are general red blood cell compatibility rules. Plasma
      compatibility is different, and hospitals use testing before
      transfusion.
      </small>
    `;
  }

  return null;
}


/* =========================================================
   WEBSITE KNOWLEDGE
   ========================================================= */

function answerWebsiteQuestion(message) {

  const text = message.toLowerCase();


  if (
    text.includes("what is hemomatch") ||
    text.includes("what is this") ||
    text.includes("about hemomatch")
  ) {

    return `
      <strong>HemoMatch AI</strong> is a prototype designed to help
      families and coordinators identify potential blood donors faster.
      🩸
      <br><br>
      It ranks demo donors using factors such as blood compatibility,
      availability, and location.
    `;
  }


  if (
    text.includes("how does") &&
    (
      text.includes("work") ||
      text.includes("hemomatch") ||
      text.includes("matching")
    )
  ) {

    return `
      HemoMatch works in three simple steps:
      <br><br>
      <strong>1.</strong> Create a blood request.
      <br>
      <strong>2.</strong> The system ranks potential donors.
      <br>
      <strong>3.</strong> A coordinator can review and contact a suitable donor.
      <br><br>
      The matching system in this prototype is hardcoded demo logic.
    `;
  }


  if (
    text.includes("find blood") ||
    text.includes("request blood") ||
    text.includes("need blood")
  ) {

    return `
      To find potential donors:
      <br><br>
      <strong>1.</strong> Select the required blood group.
      <br>
      <strong>2.</strong> Select urgency.
      <br>
      <strong>3.</strong> Select the number of units.
      <br>
      <strong>4.</strong> Select the location.
      <br>
      <strong>5.</strong> Click <strong>Find Best Matches</strong>.
      <br><br>
      The prototype will then show ranked demo donors.
    `;
  }


  if (
    text.includes("become a donor") ||
    text.includes("join donor") ||
    text.includes("donor network")
  ) {

    return `
      You can join the demo donor network using the
      <strong>Become a Donor</strong> section.
      <br><br>
      Enter your name, blood group, location, and availability.
      Your profile can then be included in future demo matches.
    `;
  }


  if (
    text.includes("dark mode") ||
    text.includes("dark theme") ||
    text.includes("night mode")
  ) {

    return `
      You can switch between light and dark mode using the
      <strong>🌙 / ☀️ button</strong> in the top navigation.
      <br><br>
      Your preference is saved locally in your browser.
    `;
  }


  if (
    text.includes("ai") &&
    (
      text.includes("real") ||
      text.includes("actually") ||
      text.includes("real ai")
    )
  ) {

    return `
      This assistant is a <strong>hardcoded JavaScript prototype</strong>.
      🤖
      <br><br>
      It does not connect to an external AI API. Its answers come from
      predefined rules and a small blood compatibility knowledge base.
    `;
  }


  return null;
}


/* =========================================================
   GENERAL QUESTIONS
   ========================================================= */

function getGeneralResponse(message) {

  const text = message.toLowerCase();


  if (
    text.includes("hello") ||
    text.includes("hi") ||
    text.includes("hey")
  ) {

    return `
      Hi! 👋 I'm the HemoMatch Assistant.
      <br><br>
      You can ask me things like:
      <br>
      • "Can O- donate to A+?"
      <br>
      • "Who can donate to O+?"
      <br>
      • "How does HemoMatch work?"
      <br>
      • "What is this website?"
    `;
  }


  if (
    text.includes("thank") ||
    text.includes("thanks")
  ) {

    return `
      You're welcome! ❤️
      <br><br>
      Stay safe and always confirm transfusion information with a
      qualified healthcare professional.
    `;
  }


  if (
    text.includes("help") ||
    text.includes("what can you do")
  ) {

    return `
      I can help with:
      <br><br>
      🩸 Basic red blood cell compatibility
      <br>
      🤖 HemoMatch website information
      <br>
      🔎 Finding blood request instructions
      <br>
      ❤️ Donor registration information
      <br>
      🌙 Dark mode information
      <br><br>
      Try asking:
      <strong>"Can O- donate to A+?"</strong>
    `;
  }


  if (
    text.includes("safe") ||
    text.includes("medical") ||
    text.includes("doctor") ||
    text.includes("hospital")
  ) {

    return `
      HemoMatch is a prototype, not a medical decision system.
      <br><br>
      Blood transfusions require proper blood typing, crossmatching,
      donor screening, and professional medical supervision.
      <br><br>
      <strong>
      Always follow the instructions of the hospital or blood bank.
      </strong>
    `;
  }


  return `
    I'm not sure about that yet. 🤔
    <br><br>
    Try asking me:
    <br>
    • <strong>"Can O- donate to A+?"</strong>
    <br>
    • <strong>"Who can donate to AB+?"</strong>
    <br>
    • <strong>"How does HemoMatch work?"</strong>
    <br>
    • <strong>"What is HemoMatch?"</strong>
  `;
}


/* =========================================================
   MAIN AI RESPONSE ENGINE
   ========================================================= */

function generateAIResponse(message) {

  const bloodAnswer = answerBloodQuestion(message);

  if (bloodAnswer) {
    return bloodAnswer;
  }


  const websiteAnswer = answerWebsiteQuestion(message);

  if (websiteAnswer) {
    return websiteAnswer;
  }


  return getGeneralResponse(message);
}


/* =========================================================
   MESSAGE UI
   ========================================================= */

function addUserMessage(message) {

  const wrapper = document.createElement("div");

  wrapper.className = "ai-message user-message";

  wrapper.innerHTML = `
    <div class="message-content">
      <p>${escapeHTML(message)}</p>
    </div>
  `;

  aiMessages.appendChild(wrapper);

  scrollAIToBottom();
}


function addBotMessage(message) {

  const wrapper = document.createElement("div");

  wrapper.className = "ai-message bot-message";

  wrapper.innerHTML = `
    <div class="message-avatar">🤖</div>

    <div class="message-content">
      <p>${message}</p>
    </div>
  `;

  aiMessages.appendChild(wrapper);

  scrollAIToBottom();
}


function addTypingIndicator() {

  const wrapper = document.createElement("div");

  wrapper.className = "ai-message bot-message";

  wrapper.id = "ai-typing-message";

  wrapper.innerHTML = `
    <div class="message-avatar">🤖</div>

    <div class="message-content ai-typing">
      <span></span>
      <span></span>
      <span></span>
    </div>
  `;

  aiMessages.appendChild(wrapper);

  scrollAIToBottom();
}


function removeTypingIndicator() {

  const typing =
    document.getElementById("ai-typing-message");

  if (typing) {
    typing.remove();
  }
}


function scrollAIToBottom() {

  aiMessages.scrollTop =
    aiMessages.scrollHeight;
}


/* =========================================================
   SECURITY — ESCAPE USER TEXT
   ========================================================= */

function escapeHTML(text) {

  const div = document.createElement("div");

  div.textContent = text;

  return div.innerHTML;
}


/* =========================================================
   FORM SUBMISSION
   ========================================================= */

aiForm.addEventListener("submit", event => {

  event.preventDefault();

  const message = aiInput.value.trim();

  if (!message) {
    return;
  }

  addUserMessage(message);

  aiInput.value = "";

  addTypingIndicator();

  setTimeout(() => {

    removeTypingIndicator();

    const response =
      generateAIResponse(message);

    addBotMessage(response);

  }, 500 + Math.random() * 500);

});


/* =========================================================
   QUICK QUESTIONS
   ========================================================= */

document.querySelectorAll(".ai-suggestions button")
  .forEach(button => {

    button.addEventListener("click", () => {

      const question =
        button.dataset.question;

      addUserMessage(question);

      addTypingIndicator();

      setTimeout(() => {

        removeTypingIndicator();

        addBotMessage(
          generateAIResponse(question)
        );

      }, 600);

    });

  });