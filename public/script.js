// Navigation, motion, and the front-end-only contact form.
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("#primary-menu");

function closeMenu() {
  if (!menuToggle || !navMenu) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navMenu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (menuToggle && navMenu) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
    navMenu.classList.toggle("is-open", !isOpen);
    document.body.classList.toggle("menu-open", !isOpen);
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 680) closeMenu();
  });
}

const yearElement = document.querySelector("#current-year");
if (yearElement) yearElement.textContent = String(new Date().getFullYear());

const contactForm = document.querySelector("#contact-form");
const formFeedback = document.querySelector("#form-feedback");

if (contactForm && formFeedback) {
  const fields = Array.from(contactForm.querySelectorAll("input, textarea"));
  const submitButton = contactForm.querySelector(".form-submit");
  const originalButtonText = submitButton ? submitButton.innerHTML : "";
  const apiBaseUrlElement = document.querySelector('meta[name="api-base-url"]');
  const apiBaseUrl = apiBaseUrlElement ? apiBaseUrlElement.content : "";
  let isSubmitting = false;

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      field.removeAttribute("aria-invalid");
      formFeedback.textContent = "";
      formFeedback.removeAttribute("data-state");
    });
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    formFeedback.textContent = "";
    formFeedback.removeAttribute("data-state");

    let firstInvalidField = null;
    fields.forEach((field) => {
      const isValid = field.checkValidity() && field.value.trim().length > 0;
      field.setAttribute("aria-invalid", String(!isValid));
      if (!isValid && !firstInvalidField) firstInvalidField = field;
    });

    if (firstInvalidField) {
      formFeedback.textContent = "Please complete each field with valid information.";
      firstInvalidField.focus();
      return;
    }

    isSubmitting = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
    }

    const formData = new FormData(contactForm);
    const message = {
      name: String(formData.get("name")).trim(),
      email: String(formData.get("email")).trim(),
      message: String(formData.get("message")).trim(),
    };

    try {
      const response = await fetch(`${apiBaseUrl}/api/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(message),
      });
      const result = await response.json();

      if (response.status === 201) {
        formFeedback.textContent = "Your message has been sent successfully.";
        formFeedback.dataset.state = "success";
        contactForm.reset();
        fields.forEach((field) => field.removeAttribute("aria-invalid"));
      } else if (response.status === 400) {
        formFeedback.textContent = result.message || "Please check your information and try again.";
      } else {
        formFeedback.textContent = result.message || "We couldn’t send your message. Please try again later.";
      }
    } catch (error) {
      console.error("Could not submit the contact form:", error);
      formFeedback.textContent = "We couldn’t reach the server. Please try again later.";
    } finally {
      isSubmitting = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.innerHTML = originalButtonText;
      }
    }
  });
}

const revealTargets = document.querySelectorAll(
  ".section-heading, .about-layout, .about-facts, .skill-card, .project-card, .more-projects, .journey-column, .certifications, .achievement-note, .notes-layout, .contact-panel"
);
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  document.documentElement.classList.add("js-ready");
  revealTargets.forEach((target) => target.classList.add("reveal"));

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealTargets.forEach((target) => revealObserver.observe(target));
}
