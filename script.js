const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const menuToggle = document.querySelector("#menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const backToTopButton = document.querySelector("#back-to-top");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const projectCards = [...document.querySelectorAll(".project-card")];
const filterStatus = document.querySelector("#filter-status");
const projectTotal = document.querySelector("[data-project-total]");
const copyStatus = document.querySelector("#copy-status");
const inquiryForm = document.querySelector("#inquiry-form");
const formStatus = document.querySelector("#form-status");
let targetScroll = Math.round(window.scrollY);
let wheelFrame = null;
let autoScrollFrame = null;
let isWheeling = false;
let isAutoScrolling = false;

const projectTotalText = String(projectCards.length).padStart(2, "0");
if (projectTotal) projectTotal.textContent = `${projectTotalText} Live Builds`;
filterButtons.forEach((button) => {
  const count = projectCards.filter((card) =>
    button.dataset.filter === "all" || card.dataset.category === button.dataset.filter
  ).length;
  const countElement = button.querySelector("[data-count-for]");
  if (countElement) countElement.textContent = String(count).padStart(2, "0");
});
if (filterStatus) filterStatus.textContent = `Showing ${projectCards.length} projects`;

function setTheme(theme) {
  root.dataset.theme = theme;
  themeToggle.setAttribute("aria-label", `Switch to ${theme === "light" ? "dark" : "light"} theme`);
  document.querySelector('meta[name="theme-color"]').content = theme === "light" ? "#f7f6f2" : "#151b19";
  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch {
    // Theme changes still work when storage is unavailable.
  }
}

try {
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
} catch {
  // Use the default light theme when storage is unavailable.
}

themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "light" ? "dark" : "light");
});

function closeMobileNav() {
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  mobileNav.hidden = true;
}

menuToggle.addEventListener("click", () => {
  const opening = menuToggle.getAttribute("aria-expanded") !== "true";
  menuToggle.setAttribute("aria-expanded", String(opening));
  menuToggle.setAttribute("aria-label", opening ? "Close navigation menu" : "Open navigation menu");
  mobileNav.hidden = !opening;
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeMobileNav);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    closeMobileNav();
    menuToggle.focus();
  }
});

function maxScrollPosition() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
}

function clampScroll(position) {
  return Math.max(0, Math.min(Math.round(position), Math.floor(maxScrollPosition())));
}

function cancelAutoScroll() {
  if (autoScrollFrame !== null) cancelAnimationFrame(autoScrollFrame);
  autoScrollFrame = null;
  isAutoScrolling = false;
}

function cancelWheelGlide() {
  if (wheelFrame !== null) cancelAnimationFrame(wheelFrame);
  wheelFrame = null;
  isWheeling = false;
}

function smoothScrollTo(destination) {
  cancelAutoScroll();
  cancelWheelGlide();

  const start = clampScroll(window.scrollY);
  targetScroll = clampScroll(destination);
  if (targetScroll === start) return;

  const startTime = performance.now();
  isAutoScrolling = true;

  function animateScroll(timestamp) {
    if (!isAutoScrolling) return;

    const progress = Math.min((timestamp - startTime) / 700, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const position = Math.round(start + (targetScroll - start) * easedProgress);
    window.scrollTo(0, position);

    if (progress < 1) {
      autoScrollFrame = requestAnimationFrame(animateScroll);
      return;
    }

    window.scrollTo(0, targetScroll);
    autoScrollFrame = null;
    isAutoScrolling = false;
    targetScroll = clampScroll(window.scrollY);
  }

  autoScrollFrame = requestAnimationFrame(animateScroll);
}

function startWheelGlide() {
  if (wheelFrame !== null) return;
  isWheeling = true;

  function glide() {
    const currentScroll = Math.round(window.scrollY);
    const distance = targetScroll - currentScroll;
    if (Math.abs(distance) < 1) {
      window.scrollTo(0, targetScroll);
      wheelFrame = null;
      isWheeling = false;
      targetScroll = clampScroll(window.scrollY);
      return;
    }

    const dampedDistance = distance * 0.08;
    const nextScroll = currentScroll + (distance > 0
      ? Math.ceil(dampedDistance)
      : Math.floor(dampedDistance));
    window.scrollTo(0, nextScroll);
    wheelFrame = requestAnimationFrame(glide);
  }

  wheelFrame = requestAnimationFrame(glide);
}

function interruptScrollForUserInput() {
  cancelAutoScroll();
  cancelWheelGlide();
  targetScroll = Math.round(window.scrollY);
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href").slice(1);
    const target = document.getElementById(targetId);
    if (!targetId || !target) return;

    event.preventDefault();
    const destination = target.getBoundingClientRect().top + window.scrollY - 72;
    smoothScrollTo(destination);
    history.pushState(null, "", `#${targetId}`);
  });
});

window.addEventListener("wheel", (event) => {
  event.preventDefault();
  closeMobileNav();
  if (isAutoScrolling) cancelAutoScroll();
  if (!isWheeling) targetScroll = clampScroll(window.scrollY);
  targetScroll = clampScroll(targetScroll + event.deltaY * 0.45);
  startWheelGlide();
}, { passive: false });

window.addEventListener("mousedown", (event) => {
  interruptScrollForUserInput();
  if (
    event.clientX >= document.documentElement.clientWidth
    || event.clientY >= document.documentElement.clientHeight
  ) {
    closeMobileNav();
  }
}, { passive: true });

window.addEventListener("touchstart", interruptScrollForUserInput, { passive: true });

function updateBackToTopVisibility() {
  backToTopButton.classList.toggle("is-visible", window.scrollY > 300);
}

window.addEventListener("scroll", () => {
  closeMobileNav();
  updateBackToTopVisibility();
  if (!isAutoScrolling && !isWheeling) targetScroll = clampScroll(window.scrollY);
}, { passive: true });
updateBackToTopVisibility();

backToTopButton.addEventListener("click", () => {
  smoothScrollTo(0);
  document.querySelector(".brand").focus({ preventScroll: true });
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    let visibleCount = 0;
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    projectCards.forEach((card) => {
      const visible = filter === "all" || card.dataset.category === filter;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });
    filterStatus.textContent = `Showing ${visibleCount} ${visibleCount === 1 ? "project" : "projects"}`;
  });
});

function imageFallback(image) {
  image.onerror = null;
  image.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 720'%3E%3Crect width='1200' height='720' fill='%232a3833'/%3E%3Cpath d='M0 590 360 260l215 190 190-230 435 370v130H0Z' fill='%233c5148'/%3E%3Ccircle cx='905' cy='175' r='70' fill='%23edc58e' fill-opacity='.78'/%3E%3C/svg%3E";
}

async function copyText(value) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const temporaryInput = document.createElement("textarea");
  temporaryInput.value = value;
  temporaryInput.setAttribute("readonly", "");
  temporaryInput.style.position = "fixed";
  temporaryInput.style.opacity = "0";
  document.body.append(temporaryInput);
  temporaryInput.select();
  const copied = document.execCommand("copy");
  temporaryInput.remove();
  if (!copied) throw new Error("Clipboard access is unavailable.");
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.dataset.copy;
    try {
      await copyText(value);
      copyStatus.textContent = `${button.getAttribute("aria-label").replace("Copy", "Copied")} successfully.`;
    } catch {
      copyStatus.textContent = "Could not copy automatically. Please select and copy the contact detail.";
    }
  });
});

const validationRules = {
  name: (value) => value.trim().length >= 2 ? "" : "Please enter your name (at least 2 characters).",
  email: (value, input) => input.validity.valid ? "" : "Please enter a valid email address.",
  message: (value) => value.trim().length >= 10 ? "" : "Please enter a message of at least 10 characters."
};

Object.keys(validationRules).forEach((name) => {
  const input = inquiryForm.elements.namedItem(name);
  input.addEventListener("blur", () => validateField(input));
  input.addEventListener("input", () => {
    if (input.getAttribute("aria-invalid") === "true") validateField(input);
  });
});

function validateField(input) {
  const error = validationRules[input.name](input.value, input);
  const errorMessage = document.querySelector(`#${input.name}-error`);
  errorMessage.textContent = error;
  input.setAttribute("aria-invalid", String(Boolean(error)));
  return !error;
}

inquiryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "";
  const fields = ["name", "email", "message"].map((name) => inquiryForm.elements.namedItem(name));
  const isValid = fields.map(validateField).every(Boolean);
  if (!isValid) {
    formStatus.textContent = "Please correct the highlighted fields before continuing.";
    fields.find((field) => field.getAttribute("aria-invalid") === "true").focus();
    return;
  }

  const name = inquiryForm.elements.namedItem("name").value.trim();
  const email = inquiryForm.elements.namedItem("email").value.trim();
  const message = inquiryForm.elements.namedItem("message").value.trim();
  const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
  formStatus.textContent = "Your email app should open with the enquiry ready to send.";
  window.location.href = `mailto:arpan2600@gmail.com?subject=${subject}&body=${body}`;
});

document.querySelector("#current-year").textContent = new Date().getFullYear();
