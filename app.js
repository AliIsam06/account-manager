"use strict";

/*
 * Account Manager — a small, dependency-free app for storing subscription
 * accounts (ChatGPT / Netflix / Shahid VIP) with their email, password and
 * expiry date. Everything runs in the browser; accounts are saved to
 * localStorage and never sent anywhere. The UI is bilingual (English / Arabic)
 * and mirrors to a right-to-left layout when Arabic is selected.
 */

/* ============================== i18n ============================== */
// Every piece of visible text lives here, keyed by language. The t() helper
// looks a key up in the current language. Most values are strings; a few
// (like daysLeft) are functions that build a string from a number so the
// wording can follow each language's grammar.
const I18N = {
  en: {
    appTitle: "Account Manager",
    addAccount: "Add Account",
    formTitle: "New Account",
    typeLabel: "Account type",
    emailLabel: "Email",
    emailPh: "name@example.com",
    emailError: "Please enter a valid email.",
    passwordLabel: "Password",
    passwordPh: "••••••••",
    passwordError: "Password is required.",
    expiryLabel: "Expiration date",
    expiryHint: "Optional — if left empty, it will be set to 30 days from today.",
    cancel: "Cancel",
    save: "Save Account",
    emptyTitle: "No accounts yet",
    emptyHint: "Click “Add Account” to save your first account.",
    typeRow: "Account type",
    emailRow: "Email",
    passwordRow: "Password",
    expiryRow: "Expires on",
    active: "Active",
    expiringSoon: "Expires soon",
    expired: "Expired",
    daysLeft: n => (n === 1 ? "1 day left" : `${n} days left`),
    delete: "Delete",
    edit: "Edit",
    editTitle: "Edit Account",
    saveEdit: "Save changes",
    updated: "Account updated",
    confirmDelete: "Confirm?",
    copied: "Copied to clipboard",
    saved: "Account saved",
    deleted: "Account deleted",
    copyEmail: "Copy email",
    copyPassword: "Copy password",
    copyField: "Copy value",
    showPassword: "Show password",
    hidePassword: "Hide password",
    close: "Close",
    switchLang: "التبديل إلى العربية",
    summaryActive: "active",
    summaryExpired: "expired",
    langLabel: "عربي",
    customLabel: "Additional fields",
    addField: "Add field",
    fieldNamePh: "Field name",
    fieldValuePh: "Value",
    removeField: "Remove field",
    customHint: "Optional — e.g. Profile name, PIN, phone number. Both a name and a value are needed to save a field.",
  },
  ar: {
    appTitle: "مدير الحسابات",
    addAccount: "إضافة حساب",
    formTitle: "حساب جديد",
    typeLabel: "نوع الحساب",
    emailLabel: "البريد الإلكتروني",
    emailPh: "name@example.com",
    emailError: "يرجى إدخال بريد إلكتروني صحيح.",
    passwordLabel: "كلمة المرور",
    passwordPh: "••••••••",
    passwordError: "كلمة المرور مطلوبة.",
    expiryLabel: "تاريخ الانتهاء",
    expiryHint: "اختياري — إذا تُرك فارغاً، يُحدَّد تلقائياً بعد 30 يوماً من اليوم.",
    cancel: "إلغاء",
    save: "حفظ الحساب",
    emptyTitle: "لا توجد حسابات بعد",
    emptyHint: "اضغط على «إضافة حساب» لحفظ أول حساب.",
    typeRow: "نوع الحساب",
    emailRow: "البريد الإلكتروني",
    passwordRow: "كلمة المرور",
    expiryRow: "ينتهي في",
    active: "نشط",
    expiringSoon: "ينتهي قريباً",
    expired: "منتهي",
    daysLeft: n => {
      if (n === 1) return "متبقٍ يوم واحد";
      if (n === 2) return "متبقٍ يومان";
      if (n >= 3 && n <= 10) return `متبقٍ ${n} أيام`;
      return `متبقٍ ${n} يوماً`;
    },
    delete: "حذف",
    edit: "تعديل",
    editTitle: "تعديل الحساب",
    saveEdit: "حفظ التغييرات",
    updated: "تم تحديث الحساب",
    confirmDelete: "تأكيد؟",
    copied: "تم النسخ",
    saved: "تم حفظ الحساب",
    deleted: "تم حذف الحساب",
    copyEmail: "نسخ البريد",
    copyPassword: "نسخ كلمة المرور",
    copyField: "نسخ القيمة",
    showPassword: "إظهار كلمة المرور",
    hidePassword: "إخفاء كلمة المرور",
    close: "إغلاق",
    switchLang: "Switch to English",
    summaryActive: "نشط",
    summaryExpired: "منتهي",
    langLabel: "EN",
    customLabel: "حقول إضافية",
    addField: "إضافة حقل",
    fieldNamePh: "اسم الحقل",
    fieldValuePh: "القيمة",
    removeField: "حذف الحقل",
    customHint: "اختياري — مثل: اسم الملف الشخصي، رقم PIN، رقم الهاتف. يلزم إدخال الاسم والقيمة معاً لحفظ الحقل.",
  },
};

// The account types offered in the dropdown. The key (e.g. "chatgpt") is what
// gets stored on each account; the name is what the user sees on the card.
const SERVICES = {
  chatgpt: { name: "ChatGPT" },
  netflix: { name: "Netflix" },
  shahid: { name: "Shahid VIP" },
};

// Netflix and OpenAI marks are the official brand logomarks (source: Simple Icons).
// Shahid VIP has no open-source vector, so it uses a branded play tile.
const SERVICE_ICONS = {
  chatgpt: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"/></svg>',
  netflix: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z"/></svg>',
  shahid: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.8c0-1.2 1.3-2 2.4-1.4l9 5.2a1.6 1.6 0 0 1 0 2.8l-9 5.2A1.6 1.6 0 0 1 8 16.2V5.8Z"/><rect x="3" y="4.5" width="2.4" height="15" rx="1.2"/></svg>',
};

// Inline SVG icons used around the interface (row markers, copy/eye buttons,
// edit/delete, etc.). Kept as strings so they can be dropped straight into the
// HTML templates below. currentColor makes each icon inherit its text colour.
const ICONS = {
  tag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11V4a1 1 0 0 1 1-1h7l10 10-8 8L3 11Z"/><circle cx="8" cy="8" r="1.4" fill="currentColor" stroke="none"/></svg>',
  mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
  key: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="14" r="4"/><path d="M11 11 20 2m-4 2 3 3"/></svg>',
  calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>',
  eyeOpen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/></svg>',
  eyeClosed: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/><path d="M4 4l16 16"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2m3 0-1 13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 7"/></svg>',
  field: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
};

/* ============================== State ============================== */

// localStorage keys. Bumping the version suffix would start users fresh.
const STORAGE_KEY = "accounts.v1";
const LANG_KEY = "accounts.lang";

let lang = localStorage.getItem(LANG_KEY) || "en"; // current UI language
let accounts = loadAccounts();                     // the list shown on screen
const revealed = new Set();                        // ids whose password is currently shown
let editingId = null;                              // id being edited, or null when adding a new account

// Read the saved accounts from localStorage, tolerating missing/corrupt data.
function loadAccounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

// Persist the current accounts array. Called after every add/edit/delete.
function saveAccounts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

// Translate a key into the current language, falling back to English, then to
// the raw key so a missing translation is at least visible rather than blank.
function t(key) {
  return I18N[lang][key] ?? I18N.en[key] ?? key;
}

/* ============================== Dates ============================== */
// Expiry dates are stored as plain "YYYY-MM-DD" strings (no time zone), which
// keeps them easy to compare as text and immune to time-zone drift. These
// helpers convert between that string form and JavaScript Date objects.

// Today at midnight local time — the baseline for "days remaining" maths.
function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// "2026-09-01" -> Date. Built from parts (not new Date(iso)) so it is treated
// as local midnight rather than UTC.
function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

// Date -> "YYYY-MM-DD", zero-padding month and day.
function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

// Return a new Date n days after the given one (used for the 30-day default).
function plusDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// Whole days from today until the given expiry (negative once it has passed).
// 86400000 = milliseconds in a day.
function daysLeft(iso) {
  return Math.round((parseISODate(iso) - todayStart()) / 86400000);
}

// Human-readable expiry date, localised: Arabic uses the "ar" locale, English
// uses "en-GB" so the day comes before the month (e.g. "1 September 2026").
function formatDate(iso) {
  const locale = lang === "ar" ? "ar" : "en-GB";
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(parseISODate(iso));
}

// Classify an account for its status badge: already expired, expiring within a
// week ("soon"), or active. Drives both the badge colour and the card styling.
function statusOf(account) {
  const n = daysLeft(account.expiry);
  if (n < 0) return "expired";
  if (n <= 7) return "soon";
  return "active";
}

/* ============================== Rendering ============================== */

// Cache references to every element the code touches, looked up once at load.
const els = {
  cards: document.getElementById("cards"),
  emptyState: document.getElementById("emptyState"),
  summary: document.getElementById("summary"),
  countActive: document.getElementById("countActive"),
  countExpired: document.getElementById("countExpired"),
  dialog: document.getElementById("accountDialog"),
  form: document.getElementById("accountForm"),
  typeInput: document.getElementById("typeInput"),
  emailInput: document.getElementById("emailInput"),
  passwordInput: document.getElementById("passwordInput"),
  expiryInput: document.getElementById("expiryInput"),
  customFields: document.getElementById("customFields"),
  addFieldBtn: document.getElementById("addFieldBtn"),
  emailError: document.getElementById("emailError"),
  passwordError: document.getElementById("passwordError"),
  addBtn: document.getElementById("addBtn"),
  cancelBtn: document.getElementById("cancelBtn"),
  closeDialog: document.getElementById("closeDialog"),
  peekBtn: document.getElementById("peekBtn"),
  langToggle: document.getElementById("langToggle"),
  langLabel: document.getElementById("langLabel"),
  dialogTitle: document.getElementById("dialogTitle"),
  saveBtn: document.getElementById("saveBtn"),
  toast: document.getElementById("toast"),
};

// Apply the current language across the whole page: set the document
// direction (RTL for Arabic), then fill in every element tagged with data-i18n
// (text) or data-i18n-ph (input placeholder) plus a few aria-labels. Finishes
// by refreshing the dialog labels and re-rendering the cards in the new language.
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.title = t("appTitle");

  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach(el => {
    el.placeholder = t(el.dataset.i18nPh);
  });

  els.langLabel.textContent = t("langLabel");
  els.langToggle.setAttribute("aria-label", t("switchLang"));
  els.closeDialog.setAttribute("aria-label", t("close"));
  els.peekBtn.setAttribute("aria-label", t("showPassword"));

  setDialogLabels();
  render();
}

// The dialog's title and primary button change wording depending on whether we
// are adding a new account or editing an existing one (editingId is set).
function setDialogLabels() {
  els.dialogTitle.textContent = editingId ? t("editTitle") : t("formTitle");
  els.saveBtn.textContent = editingId ? t("saveEdit") : t("save");
}

// Redraw the whole list from the accounts array. Cheap here because the list is
// small, and it keeps the screen a simple reflection of the data.
function render() {
  const hasAccounts = accounts.length > 0;
  els.emptyState.hidden = hasAccounts;   // show the empty-state prompt only when there are no accounts
  els.summary.hidden = !hasAccounts;

  // Update the "N active · M expired" counter above the grid.
  if (hasAccounts) {
    const expired = accounts.filter(a => statusOf(a) === "expired").length;
    els.countActive.textContent = accounts.length - expired;
    els.countExpired.textContent = expired;
  }

  // Rebuild the cards, soonest-to-expire first (string compare works because
  // the dates are zero-padded ISO strings).
  els.cards.innerHTML = "";
  const sorted = [...accounts].sort((a, b) => a.expiry.localeCompare(b.expiry));

  for (const account of sorted) {
    els.cards.appendChild(buildCard(account));
  }
}

// Build one account card element. The account id is stored on the element's
// dataset so the single click handler on the grid can find which account a
// clicked button belongs to (event delegation).
function buildCard(account) {
  const status = statusOf(account);
  const left = daysLeft(account.expiry);
  const service = SERVICES[account.type] ?? { name: account.type };

  const card = document.createElement("article");
  card.className = "card" + (status === "expired" ? " expired" : "");
  card.dataset.id = account.id;

  // Badge wording: expired, "expires soon · N days left", or active.
  const badgeText =
    status === "expired" ? t("expired")
    : status === "soon" ? `${t("expiringSoon")} · ${t("daysLeft")(left)}`
    : t("active");

  const isRevealed = revealed.has(account.id); // is this card's password currently shown?

  // Rows for any custom fields the user added. The "auto" class lets each
  // value pick its own direction, so an Arabic value reads RTL and an English
  // one LTR regardless of the interface language.
  const customRows = (account.fields ?? []).map((f, i) => `
      <div class="row">
        ${ICONS.field}
        <div class="row-body">
          <p class="row-label auto">${escapeHTML(f.label)}</p>
          <p class="row-value auto">${escapeHTML(f.value)}</p>
        </div>
        <button class="icon-btn" data-action="copy-field" data-index="${i}" aria-label="${t("copyField")}">${ICONS.copy}</button>
      </div>`).join("");

  // The card markup: header (logo + name + badge), then rows for email,
  // password and expiry (plus any custom rows), then the Edit / Delete footer.
  // Every value that comes from the user is run through escapeHTML first.
  // data-action on the buttons is what the grid's click handler dispatches on.
  card.innerHTML = `
    <div class="card-head">
      <div class="service-logo ${account.type}">${SERVICE_ICONS[account.type] ?? ICONS.tag}</div>
      <div class="card-title">
        <h3>${escapeHTML(service.name)}</h3>
        <span class="badge ${status}">${badgeText}</span>
      </div>
    </div>
    <div class="card-rows">
      <div class="row">
        ${ICONS.mail}
        <div class="row-body">
          <p class="row-label">${t("emailRow")}</p>
          <p class="row-value ltr">${escapeHTML(account.email)}</p>
        </div>
        <button class="icon-btn" data-action="copy-email" aria-label="${t("copyEmail")}">${ICONS.copy}</button>
      </div>
      <div class="row">
        ${ICONS.key}
        <div class="row-body">
          <p class="row-label">${t("passwordRow")}</p>
          <p class="row-value ltr">${isRevealed ? escapeHTML(account.password) : "••••••••"}</p>
        </div>
        <button class="icon-btn" data-action="toggle-password" aria-label="${isRevealed ? t("hidePassword") : t("showPassword")}">${isRevealed ? ICONS.eyeClosed : ICONS.eyeOpen}</button>
        <button class="icon-btn" data-action="copy-password" aria-label="${t("copyPassword")}">${ICONS.copy}</button>
      </div>
      <div class="row">
        ${ICONS.calendar}
        <div class="row-body">
          <p class="row-label">${t("expiryRow")}</p>
          <p class="row-value">${formatDate(account.expiry)}</p>
        </div>
      </div>${customRows}
    </div>
    <div class="card-foot">
      <button class="edit-btn" data-action="edit">${ICONS.edit}<span>${t("edit")}</span></button>
      <button class="delete-btn" data-action="delete">${ICONS.trash}<span>${t("delete")}</span></button>
    </div>
  `;
  return card;
}

// Escape user text before it goes into innerHTML so an email/password/field
// value containing < & " can never break the markup or inject HTML.
function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ============================== Toast ============================== */

// Show a short confirmation message at the bottom of the screen (e.g.
// "Copied", "Account saved"), auto-hiding after 2 seconds. A single shared
// timer means a new toast resets the countdown instead of stacking.
let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2000);
}

/* ============================== Card actions ============================== */

// One click handler for the whole grid (event delegation). It figures out
// which button was clicked via its data-action and which account it belongs to
// via the card's data-id, then runs the matching action.
els.cards.addEventListener("click", async e => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const card = btn.closest(".card");
  const account = accounts.find(a => a.id === card.dataset.id);
  if (!account) return;

  switch (btn.dataset.action) {
    case "copy-email":
      await copyText(account.email);
      break;
    case "copy-password":
      await copyText(account.password);
      break;
    case "copy-field": {
      const field = account.fields?.[Number(btn.dataset.index)];
      if (field) await copyText(field.value);
      break;
    }
    case "toggle-password":
      // Flip this card between masked (••••) and revealed, then redraw.
      revealed.has(account.id) ? revealed.delete(account.id) : revealed.add(account.id);
      render();
      break;
    case "edit":
      openDialogForEdit(account);
      break;
    case "delete":
      // Two-step delete to prevent accidents: the first click turns the button
      // into a red "Confirm?"; a second click within 2.5s actually deletes.
      // If the second click never comes, the button reverts to "Delete".
      if (btn.classList.contains("confirm")) {
        accounts = accounts.filter(a => a.id !== account.id);
        revealed.delete(account.id);
        saveAccounts();
        render();
        showToast(t("deleted"));
      } else {
        btn.classList.add("confirm");
        btn.querySelector("span").textContent = t("confirmDelete");
        setTimeout(() => {
          if (document.body.contains(btn)) {   // guard: the card may have been re-rendered away
            btn.classList.remove("confirm");
            btn.querySelector("span").textContent = t("delete");
          }
        }, 2500);
      }
      break;
  }
});

// Copy text to the clipboard. Uses the modern Clipboard API, with a hidden
// textarea + execCommand fallback for older browsers or non-secure contexts
// (e.g. opening the file directly with file://). Either way, confirm with a toast.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
  showToast(t("copied"));
}

/* ============================== Dialog / form ============================== */

// Clear the dialog back to a blank slate: reset the inputs, remove any custom
// field rows, hide previous validation errors, and re-mask the password.
function resetForm() {
  els.form.reset();
  els.customFields.innerHTML = "";
  els.emailInput.classList.remove("invalid");
  els.passwordInput.classList.remove("invalid");
  els.emailError.hidden = true;
  els.passwordError.hidden = true;
  setPasswordVisible(false);
}

// "Add Account" button: open the dialog in add mode (editingId cleared). The
// date picker's min is today so a new account can't be given a past expiry.
els.addBtn.addEventListener("click", () => {
  editingId = null;
  resetForm();
  els.expiryInput.min = toISODate(todayStart());
  setDialogLabels();
  els.dialog.showModal();
});

// "Edit" button: open the same dialog in edit mode, pre-filled with the
// account's saved values. Saving later updates this account in place rather
// than creating a new one (see the submit handler's editingId branch).
function openDialogForEdit(account) {
  editingId = account.id;
  resetForm();
  // An existing account may already be past its expiry, so don't clamp the
  // date picker's minimum above the value we're about to put in it.
  const todayISO = toISODate(todayStart());
  els.expiryInput.min = account.expiry < todayISO ? account.expiry : todayISO;
  els.typeInput.value = account.type;
  els.emailInput.value = account.email;
  els.passwordInput.value = account.password;
  els.expiryInput.value = account.expiry;
  // Recreate a row for each saved custom field (don't steal focus while doing so).
  (account.fields ?? []).forEach(f => addCustomFieldRow(f.label, f.value, false));
  setDialogLabels();
  els.dialog.showModal();
}

// Append one custom field (name + value) row to the form. Called empty by the
// "Add field" button, or pre-filled when editing. dir="auto" lets each input
// align to whatever the user types (Arabic RTL, English LTR).
function addCustomFieldRow(label = "", value = "", focus = true) {
  const row = document.createElement("div");
  row.className = "custom-row";
  row.innerHTML = `
    <input class="cf-name" type="text" dir="auto" autocomplete="off" data-i18n-ph="fieldNamePh" placeholder="${t("fieldNamePh")}">
    <input class="cf-value" type="text" dir="auto" autocomplete="off" data-i18n-ph="fieldValuePh" placeholder="${t("fieldValuePh")}">
    <button type="button" class="icon-btn cf-remove" aria-label="${t("removeField")}">${ICONS.x}</button>
  `;
  els.customFields.appendChild(row);
  row.querySelector(".cf-name").value = label;
  row.querySelector(".cf-value").value = value;
  if (focus) row.querySelector(".cf-name").focus();
}

els.addFieldBtn.addEventListener("click", () => addCustomFieldRow());

// Remove a custom field row when its "×" button is clicked (delegated, since
// rows are added and removed dynamically).
els.customFields.addEventListener("click", e => {
  const remove = e.target.closest(".cf-remove");
  if (remove) remove.closest(".custom-row").remove();
});

// Ways to close the dialog: Cancel, the × in the header, or clicking the dark
// backdrop outside the form.
els.cancelBtn.addEventListener("click", () => els.dialog.close());
els.closeDialog.addEventListener("click", () => els.dialog.close());
els.dialog.addEventListener("click", e => {
  if (e.target === els.dialog) els.dialog.close();
});

// Whenever the dialog closes (including via the Esc key), leave edit mode so
// the next open starts clean.
els.dialog.addEventListener("close", () => { editingId = null; });

// Toggle the password field between hidden and visible, swapping the eye icon
// and its accessible label to match.
function setPasswordVisible(visible) {
  els.passwordInput.type = visible ? "text" : "password";
  els.peekBtn.querySelector(".eye-open").hidden = visible;
  els.peekBtn.querySelector(".eye-closed").hidden = !visible;
  els.peekBtn.setAttribute("aria-label", visible ? t("hidePassword") : t("showPassword"));
}

els.peekBtn.addEventListener("click", () => {
  setPasswordVisible(els.passwordInput.type === "password");
});

// Save handler for both adding and editing. Validates, gathers the values
// (including custom fields), then either updates the existing account or
// pushes a new one.
els.form.addEventListener("submit", e => {
  e.preventDefault(); // the form uses method="dialog"; we handle saving ourselves

  const email = els.emailInput.value.trim();
  const password = els.passwordInput.value;

  // Email must look like an address; password just has to be non-empty.
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordOk = password.length > 0;

  // Mark invalid fields and show/hide their error messages.
  els.emailInput.classList.toggle("invalid", !emailOk);
  els.emailError.hidden = emailOk;
  els.passwordInput.classList.toggle("invalid", !passwordOk);
  els.passwordError.hidden = passwordOk;

  if (!emailOk) { els.emailInput.focus(); return; }
  if (!passwordOk) { els.passwordInput.focus(); return; }

  // If no date was chosen, default the expiry to 30 days from today.
  const expiry = els.expiryInput.value || toISODate(plusDays(todayStart(), 30));

  // Collect the custom fields, keeping only rows where both name and value
  // were filled in (half-empty rows are ignored).
  const fields = [...els.customFields.querySelectorAll(".custom-row")]
    .map(row => ({
      label: row.querySelector(".cf-name").value.trim(),
      value: row.querySelector(".cf-value").value.trim(),
    }))
    .filter(f => f.label && f.value);

  if (editingId) {
    // Edit mode: update the existing account in place, preserving its id and
    // createdAt (we only touch the editable fields).
    const account = accounts.find(a => a.id === editingId);
    if (account) {
      account.type = els.typeInput.value;
      account.email = email;
      account.password = password;
      account.expiry = expiry;
      account.fields = fields;
    }
  } else {
    // Add mode: create a brand-new account with a unique id and creation date.
    accounts.push({
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
      type: els.typeInput.value,
      email,
      password,
      expiry,
      fields,
      createdAt: toISODate(todayStart()),
    });
  }

  const wasEditing = editingId !== null;
  editingId = null;
  saveAccounts();
  els.dialog.close();
  render();
  showToast(t(wasEditing ? "updated" : "saved"));
});

/* ============================== Language toggle ============================== */

// The globe button flips between English and Arabic, remembers the choice in
// localStorage, and re-applies the language across the page.
els.langToggle.addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  localStorage.setItem(LANG_KEY, lang);
  applyLang();
});

/* ============================== Init ============================== */

// First paint: apply the saved (or default) language, which also renders the
// cards. Everything else runs in response to user interaction from here on.
applyLang();
