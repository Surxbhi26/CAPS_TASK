const root = document.documentElement;
const liveRegion = document.getElementById('liveRegion');
const accessibilityToggle = document.getElementById('accessibilityToggle');
const accessibilityPanel = document.getElementById('accessibilityPanel');
const hero = document.querySelector('.hero');
const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const form = document.getElementById('scribeForm');
const scribeList = document.getElementById('scribeList');
const confirmationModal = document.getElementById('confirmationModal');
const confirmationName = document.getElementById('confirmationName');
const confirmationEmail = document.getElementById('confirmationEmail');
const modalClose = document.getElementById('modalClose');
const modalDone = document.getElementById('modalDone');
const openCalendar = document.getElementById('openCalendar');
let lastFocusedElement = null;

const scribes = [
  {
    name: 'Ananya Rao',
    initials: 'AR',
    focus: 'Science and commerce exams',
    bio: 'Calm, patient, and experienced with timed exam support.',
    languages: ['English', 'Hindi', 'Kannada'],
    sessions: 32,
    availability: 'Available this week',
  },
  {
    name: 'Rahul Menon',
    initials: 'RM',
    focus: 'Humanities and law papers',
    bio: 'Keeps a steady pace and checks instructions clearly before writing.',
    languages: ['English', 'Malayalam', 'Tamil'],
    sessions: 27,
    availability: 'Limited slots',
  },
  {
    name: 'Maya Dsouza',
    initials: 'MD',
    focus: 'Languages and essay-based exams',
    bio: 'Friendly support for long answers, dictation, and structured responses.',
    languages: ['English', 'Hindi', 'Konkani'],
    sessions: 41,
    availability: 'Available tomorrow',
  },
];

function setPreference(key, value) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable in embedded contexts.
  }
}

function getPreference(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function removePreference(key) {
  try {
    localStorage.removeItem(key);
  } catch {
    // Storage can be unavailable in embedded contexts.
  }
}

function announce(message) {
  if (!liveRegion) return;
  liveRegion.textContent = '';
  window.setTimeout(() => {
    liveRegion.textContent = message;
  }, 20);
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  })[char]);
}

function renderScribes() {
  if (!scribeList) return;

  if (scribes.length === 0) {
    scribeList.classList.add('is-empty');
    scribeList.innerHTML = `
      <article class="empty-state">
        <h3>No scribes available right now</h3>
        <p>Leave your request - we'll notify you the moment someone becomes available.</p>
        <a class="primary-button" href="#request">Leave your request</a>
      </article>
    `;
    return;
  }

  scribeList.classList.remove('is-empty');
  scribeList.innerHTML = scribes.map((scribe, index) => {
    const languages = scribe.languages.map((language) => `<li>${escapeHtml(language)}</li>`).join('');
    return `
      <article class="profile-card scribe-card" data-scribe-card>
        <button class="scribe-card-toggle" type="button" aria-expanded="false" aria-controls="scribe-details-${index}">
          <span class="profile-header">
            <span class="avatar" aria-hidden="true">${escapeHtml(scribe.initials)}</span>
            <span>
              <span class="scribe-name">${escapeHtml(scribe.name)}</span>
              <span class="scribe-focus">${escapeHtml(scribe.focus)}</span>
            </span>
          </span>
          <span class="expand-hint">View details</span>
        </button>
        <p class="status ${scribe.availability.toLowerCase().includes('limited') ? 'limited' : 'available'}"><span aria-hidden="true"></span>${escapeHtml(scribe.availability)}</p>
        <div class="scribe-details" id="scribe-details-${index}" hidden>
          <p>${escapeHtml(scribe.bio)}</p>
          <p><strong>Languages:</strong></p>
          <ul class="tag-list">${languages}</ul>
          <p><strong>${scribe.sessions}</strong> completed sessions</p>
        </div>
      </article>
    `;
  }).join('');
}

function setActive(groupKey, value, selector) {
  document.querySelectorAll(selector).forEach((button) => {
    const active = button.getAttribute(groupKey) === value;
    button.setAttribute('aria-pressed', String(active));
  });
}

function applyTextSize(value) {
  if (value === 'default') {
    root.removeAttribute('data-text-size');
  } else {
    root.setAttribute('data-text-size', value);
  }
  setPreference('scribe-text-size', value);
  setActive('data-text-size', value, '.seg-btn[data-text-size]');
}

function applyFontStyle(value) {
  if (value === 'default') {
    root.removeAttribute('data-font-style');
  } else {
    root.setAttribute('data-font-style', value);
  }
  setPreference('scribe-font-style', value);
  setActive('data-font-style', value, '.seg-btn[data-font-style]');
}

function applyTheme(value) {
  if (value === 'light') {
    root.removeAttribute('data-theme');
  } else if (value === 'dark') {
    root.setAttribute('data-theme', 'dark');
  }
  setPreference('scribe-theme', value);
  setActive('data-theme-mode', value, '.seg-btn[data-theme-mode]');
}

function applyContrast(value) {
  if (value === 'high') {
    root.setAttribute('data-theme', 'high-contrast');
  } else if ((getPreference('scribe-theme') || 'light') === 'dark') {
    root.setAttribute('data-theme', 'dark');
  } else {
    root.removeAttribute('data-theme');
  }
  setPreference('scribe-contrast', value);
  setActive('data-contrast-mode', value, '.seg-btn[data-contrast-mode]');
}

function applyMotion(value) {
  if (value === 'reduced') {
    root.setAttribute('data-motion', 'reduced');
  } else {
    root.removeAttribute('data-motion');
  }
  setPreference('scribe-motion', value);
  setActive('data-motion-mode', value, '.seg-btn[data-motion-mode]');
}

function closePanel() {
  accessibilityPanel.hidden = true;
  accessibilityToggle.setAttribute('aria-expanded', 'false');
}

function openPanel() {
  accessibilityPanel.hidden = false;
  accessibilityToggle.setAttribute('aria-expanded', 'true');
}

const storedTextSize = getPreference('scribe-text-size') || 'default';
const storedFontStyle = getPreference('scribe-font-style') || 'default';
const hasConfiguredAccessibility = getPreference('scribe-accessibility-configured') === 'true';

if (!hasConfiguredAccessibility) {
  removePreference('scribe-text-size');
  removePreference('scribe-font-style');
  removePreference('scribe-theme');
  removePreference('scribe-contrast');
  removePreference('scribe-motion');
}

const initialTextSize = hasConfiguredAccessibility ? storedTextSize : 'default';
const initialFontStyle = hasConfiguredAccessibility ? storedFontStyle : 'default';
const storedTheme = hasConfiguredAccessibility ? (getPreference('scribe-theme') || 'light') : 'light';
const storedMotion = hasConfiguredAccessibility ? (getPreference('scribe-motion') || 'normal') : 'normal';
const storedContrast = getPreference('scribe-contrast') || 'normal';

applyTextSize(initialTextSize);
applyFontStyle(initialFontStyle);
applyTheme(storedTheme);
applyContrast(storedContrast);
applyMotion(storedMotion);

accessibilityToggle.addEventListener('click', () => {
  if (accessibilityPanel.hidden) {
    openPanel();
  } else {
    closePanel();
  }
});

document.addEventListener('click', (event) => {
  if (!accessibilityPanel.hidden && !accessibilityPanel.contains(event.target) && !accessibilityToggle.contains(event.target)) {
    closePanel();
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !accessibilityPanel.hidden) {
    closePanel();
    accessibilityToggle.focus();
  }
});

document.querySelectorAll('.seg-btn[data-text-size]').forEach((button) => {
  button.addEventListener('click', () => {
    setPreference('scribe-accessibility-configured', 'true');
    applyTextSize(button.getAttribute('data-text-size'));
    announce(`Text size set to ${button.textContent}.`);
  });
});

document.querySelectorAll('.seg-btn[data-font-style]').forEach((button) => {
  button.addEventListener('click', () => {
    setPreference('scribe-accessibility-configured', 'true');
    applyFontStyle(button.getAttribute('data-font-style'));
    announce(`${button.textContent} font enabled.`);
  });
});

document.querySelectorAll('.seg-btn[data-theme-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    setPreference('scribe-accessibility-configured', 'true');
    applyTheme(button.getAttribute('data-theme-mode'));
    applyContrast(getPreference('scribe-contrast') || 'normal');
    announce(`${button.textContent} theme enabled.`);
  });
});

document.querySelectorAll('.seg-btn[data-contrast-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    setPreference('scribe-accessibility-configured', 'true');
    applyContrast(button.getAttribute('data-contrast-mode'));
    announce(`${button.textContent} contrast enabled.`);
  });
});

document.querySelectorAll('.seg-btn[data-motion-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    setPreference('scribe-accessibility-configured', 'true');
    applyMotion(button.getAttribute('data-motion-mode'));
    announce(`${button.textContent} motion setting enabled.`);
  });
});

function updateParallax() {
  if (!hero || prefersReducedMotion || root.dataset.motion === 'reduced') return;

  const rect = hero.getBoundingClientRect();
  const viewport = window.innerHeight || document.documentElement.clientHeight;
  const progress = Math.max(0, Math.min(1, 1 - rect.top / (viewport * 0.9)));
  const heroY = Math.round(progress * -12);
  const stripY = Math.round(progress * -18);
  const panelY = Math.round(progress * 14);
  const floatY = Math.round(progress * 22);

  root.style.setProperty('--hero-y', `${heroY}px`);
  root.style.setProperty('--strip-y', `${stripY}px`);
  root.style.setProperty('--panel-y', `${panelY}px`);
  root.style.setProperty('--hero-float', `${floatY}px`);
}

if (!prefersReducedMotion) {
  updateParallax();
  window.addEventListener('scroll', updateParallax, { passive: true });
  window.addEventListener('resize', updateParallax);
}

function getFormFields() {
  return {
    name: document.getElementById('name'),
    email: document.getElementById('email'),
    subject: document.getElementById('subject'),
    date: document.getElementById('date'),
    need: document.getElementById('need'),
    notes: document.getElementById('notes'),
  };
}

function getTodayValue() {
  const today = new Date();
  const offsetToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000);
  return offsetToday.toISOString().slice(0, 10);
}

function validateForm(fields) {
  const errors = {};
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!fields.name.value.trim()) {
    errors.name = 'Please enter your full name.';
  } else if (fields.name.value.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters.';
  }

  if (!fields.email.value.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.value.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!fields.subject.value.trim()) {
    errors.subject = 'Please enter the subject or paper.';
  }

  if (!fields.date.value) {
    errors.date = 'Please select the exam or assignment date.';
  } else {
    const selectedDate = new Date(`${fields.date.value}T00:00:00`);
    if (selectedDate < today) {
      errors.date = 'Please choose today or a future date.';
    }
  }

  if (!fields.need.value) {
    errors.need = 'Please choose the accessibility support needed.';
  }

  if (fields.notes.value.length > 500) {
    errors.notes = 'Notes must stay under 500 characters.';
  }

  Object.entries(fields).forEach(([key, field]) => {
    const errorElement = document.getElementById(`${key}-error`);
    const message = errors[key] || '';
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorElement) {
      errorElement.textContent = message;
    }
  });

  return errors;
}

function openConfirmation(studentName, studentEmail) {
  if (!confirmationModal) return;
  lastFocusedElement = document.activeElement;
  confirmationName.textContent = studentName;
  confirmationEmail.textContent = studentEmail;
  confirmationModal.hidden = false;
  document.body.classList.add('modal-open');
  announce(`Request received, ${studentName}. We'll match you within 24 hours. Check your email at ${studentEmail}.`);
  modalDone.focus();
}

function closeConfirmation() {
  if (!confirmationModal) return;
  confirmationModal.hidden = true;
  document.body.classList.remove('modal-open');
  if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
    lastFocusedElement.focus();
  }
}

renderScribes();

const initialFields = getFormFields();
if (initialFields.date) {
  initialFields.date.min = getTodayValue();
}

if (openCalendar && initialFields.date) {
  openCalendar.addEventListener('click', () => {
    initialFields.date.min = getTodayValue();
    initialFields.date.focus();

    if (typeof initialFields.date.showPicker === 'function') {
      initialFields.date.showPicker();
    }
  });
}

if (scribeList) {
  scribeList.addEventListener('click', (event) => {
    const clickedCard = event.target.closest('[data-scribe-card]');
    const toggle = event.target.closest('.scribe-card-toggle') || (clickedCard && clickedCard.querySelector('.scribe-card-toggle'));
    if (!toggle || !clickedCard) return;

    const card = clickedCard;
    const details = document.getElementById(toggle.getAttribute('aria-controls'));
    const isExpanded = toggle.getAttribute('aria-expanded') === 'true';

    toggle.setAttribute('aria-expanded', String(!isExpanded));
    if (details) {
      details.hidden = isExpanded;
    }
    if (card) {
      card.classList.toggle('is-expanded', !isExpanded);
    }
    toggle.querySelector('.expand-hint').textContent = isExpanded ? 'View details' : 'Hide details';
  });
}

if (modalClose) {
  modalClose.addEventListener('click', closeConfirmation);
}

if (modalDone) {
  modalDone.addEventListener('click', closeConfirmation);
}

if (confirmationModal) {
  confirmationModal.addEventListener('click', (event) => {
    if (event.target === confirmationModal) {
      closeConfirmation();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && confirmationModal && !confirmationModal.hidden) {
    closeConfirmation();
  }
});

form.addEventListener('input', (event) => {
  const field = event.target;
  if (!field.matches('input, select, textarea')) return;
  if (form.dataset.submitted !== 'true') return;

  const fields = getFormFields();
  validateForm(fields);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const fields = getFormFields();
  const formStatus = document.getElementById('formStatus');
  form.dataset.submitted = 'true';
  const errors = validateForm(fields);

  formStatus.classList.remove('is-visible');
  formStatus.textContent = '';

  if (Object.keys(errors).length > 0) {
    const firstInvalidKey = Object.keys(errors)[0];
    fields[firstInvalidKey].focus();
    announce('Please fix the highlighted form fields before submitting.');
    return;
  }

  const studentName = fields.name.value.trim();
  const studentEmail = fields.email.value.trim();
  const successMessage = `Request received, ${studentName}! We'll match you within 24 hours. Check your email at ${studentEmail}.`;

  formStatus.textContent = successMessage;
  formStatus.classList.add('is-visible');
  openConfirmation(studentName, studentEmail);
  form.reset();
  delete form.dataset.submitted;
  Object.values(fields).forEach((field) => {
    field.setAttribute('aria-invalid', 'false');
  });
});
