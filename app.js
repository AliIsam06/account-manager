"use strict";

/*
 * Account Manager — a small, dependency-free app with two lists:
 *   - Subscriptions: paid services (ChatGPT / Netflix / Shahid VIP) with their
 *     email, password and expiry date.
 *   - Accounts: accounts you've created anywhere, with their email, password
 *     and any custom fields or on/off toggles you add.
 * Everything runs in the browser. Both lists are saved to localStorage and
 * never sent anywhere. A service worker (sw.js) caches the app so it opens and
 * works with no internet. Each list can be exported to and imported from CSV,
 * which doubles as a backup.
 */

/* ============================== Constants ============================== */

// Wording that differs between the two lists.
const MODES = {
  subscriptions: {
    noun: "Subscription",
    plural: "subscriptions",
    emptyTitle: "No subscriptions yet",
    emptyHint: "Add your first subscription, or import a CSV file.",
  },
  accounts: {
    noun: "Account",
    plural: "accounts",
    emptyTitle: "No accounts yet",
    emptyHint: "Add an account you've created, or import a CSV file.",
  },
};

// The services offered in the Subscriptions dropdown. The key (e.g. "chatgpt")
// is what gets stored on each subscription; the name is what the user sees.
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
  toggle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="6"/><circle cx="16" cy="12" r="3"/></svg>',
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ============================== State ============================== */

// localStorage keys. "accounts.v1" predates the Accounts list: it has always
// held the subscriptions, and keeps that name so saved subscriptions carry over.
const STORAGE_KEYS = {
  subscriptions: "accounts.v1",
  accounts: "logins.v1",
};
const TAB_KEY = "ui.tab";

// Leftover from the removed Arabic interface.
localStorage.removeItem("accounts.lang");

const lists = {
  subscriptions: loadList("subscriptions"),
  accounts: loadList("accounts"),
};
let mode = localStorage.getItem(TAB_KEY) === "accounts" ? "accounts" : "subscriptions"; // the open tab
const revealed = new Set(); // ids whose password is currently shown
let editingId = null;       // id being edited, or null when adding

// Read a saved list from localStorage, tolerating missing/corrupt data.
function loadList(listMode) {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEYS[listMode]));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

// Persist one list. Called after every change.
function saveList(listMode = mode) {
  localStorage.setItem(STORAGE_KEYS[listMode], JSON.stringify(lists[listMode]));
  requestPersistentStorage();
}

// Ask the browser not to clear this site's storage when the device runs low on
// space. The data only lives here, so this matters. Asked once, after the
// first save, since Firefox shows a prompt for it.
let persistenceRequested = false;
function requestPersistentStorage() {
  if (persistenceRequested || !navigator.storage?.persist) return;
  persistenceRequested = true;
  navigator.storage.persisted()
    .then(already => already || navigator.storage.persist())
    .catch(() => {});
}

function newId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
}

// Custom fields are { kind: "text", label, value: string } or
// { kind: "toggle", label, value: boolean }. Fields saved before toggles
// existed have no kind and are text.
function isToggle(field) {
  return field.kind === "toggle";
}

/* ============================== Dates ============================== */
// Dates are stored as plain "YYYY-MM-DD" strings (no time zone), which keeps
// them easy to compare as text and immune to time-zone drift.

// Today at midnight local time — the baseline for "days remaining" maths.
function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

// "2026-09-01" -> Date, built from parts so it is local midnight, not UTC.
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

function todayISO() {
  return toISODate(todayStart());
}

// A new Date n days after the given one (used for the 30-day default expiry).
function plusDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// Whole days from today until the given date (negative once it has passed).
function daysLeft(iso) {
  return Math.round((parseISODate(iso) - todayStart()) / 86400000);
}

// "1 September 2026": en-GB puts the day before the month.
function formatDate(iso) {
  const date = parseISODate(iso ?? "");
  if (Number.isNaN(date.getTime())) return iso ?? "";
  return new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "long", day: "numeric" }).format(date);
}

// Read a date typed in a CSV: "2026-09-01" (also with / or .), or day-first
// "01/09/2026" to match how the app displays dates. Returns "YYYY-MM-DD", or
// null when the text isn't a real date.
function parseDateInput(text) {
  const s = (text ?? "").trim();
  let y, m, d, match;
  if ((match = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) {
    [y, m, d] = match.slice(1).map(Number);
  } else if ((match = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/))) {
    [d, m, y] = match.slice(1).map(Number);
  } else {
    return null;
  }
  const date = new Date(y, m - 1, d);
  const real = date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
  return real ? toISODate(date) : null;
}

// Classify a subscription for its status badge: already expired, expiring
// within a week ("soon"), or active.
function statusOf(subscription) {
  const n = daysLeft(subscription.expiry);
  if (n < 0) return "expired";
  if (n <= 7) return "soon";
  return "active";
}

/* ============================== Rendering ============================== */

// Cache references to every element the code touches, looked up once at load.
const $ = id => document.getElementById(id);
const els = {
  tabs: [...document.querySelectorAll(".tab")],
  addNoun: $("addNoun"),
  installBtn: $("installBtn"),
  summary: $("summary"),
  importBtn: $("importBtn"),
  exportBtn: $("exportBtn"),
  importFile: $("importFile"),
  emptyState: $("emptyState"),
  emptyTitle: $("emptyTitle"),
  emptyHint: $("emptyHint"),
  cards: $("cards"),
  dialog: $("entryDialog"),
  form: $("entryForm"),
  dialogTitle: $("dialogTitle"),
  serviceField: $("serviceField"),
  typeInput: $("typeInput"),
  nameField: $("nameField"),
  nameInput: $("nameInput"),
  emailInput: $("emailInput"),
  emailError: $("emailError"),
  passwordInput: $("passwordInput"),
  passwordError: $("passwordError"),
  peekBtn: $("peekBtn"),
  expiryField: $("expiryField"),
  expiryInput: $("expiryInput"),
  customFields: $("customFields"),
  addFieldBtn: $("addFieldBtn"),
  addToggleBtn: $("addToggleBtn"),
  addBtn: $("addBtn"),
  cancelBtn: $("cancelBtn"),
  closeDialog: $("closeDialog"),
  saveBtn: $("saveBtn"),
  toast: $("toast"),
};

// The open list in display order: subscriptions soonest-to-expire first
// (string compare works on zero-padded ISO dates), accounts alphabetically.
function sortedList(listMode = mode) {
  const list = [...lists[listMode]];
  if (listMode === "subscriptions") return list.sort((a, b) => a.expiry.localeCompare(b.expiry));
  return list.sort((a, b) => titleOf(a).localeCompare(titleOf(b), undefined, { sensitivity: "base" }));
}

// An account's card title: its name, or its email when it has no name.
function titleOf(account) {
  return account.name || account.email;
}

// Redraw the page from the data. Cheap here because the lists are small, and
// it keeps the screen a simple reflection of the data.
function render() {
  const list = lists[mode];
  const words = MODES[mode];

  // Tabs: mark the open one and show how many entries each list holds.
  for (const tab of els.tabs) {
    tab.setAttribute("aria-pressed", String(tab.dataset.mode === mode));
    tab.querySelector(".tab-count").textContent = lists[tab.dataset.mode].length;
  }

  els.addNoun.textContent = ` ${words.noun}`;
  els.addBtn.setAttribute("aria-label", `Add ${words.noun.toLowerCase()}`);
  els.emptyTitle.textContent = words.emptyTitle;
  els.emptyHint.textContent = words.emptyHint;
  els.emptyState.hidden = list.length > 0;
  els.exportBtn.disabled = list.length === 0;
  els.summary.textContent = summaryText();

  els.cards.innerHTML = "";
  for (const entry of sortedList()) {
    els.cards.appendChild(buildCard(entry));
  }
}

// "3 active · 1 expired" for subscriptions, "5 accounts" for accounts.
function summaryText() {
  const list = lists[mode];
  if (list.length === 0) return "";
  if (mode === "accounts") return list.length === 1 ? "1 account" : `${list.length} accounts`;
  const expired = list.filter(s => statusOf(s) === "expired").length;
  return `${list.length - expired} active · ${expired} expired`;
}

// Build one card. The entry id is stored on the element so the single click
// handler on the grid can tell which entry a clicked button belongs to.
function buildCard(entry) {
  const card = document.createElement("article");
  card.className = "card";
  card.dataset.id = entry.id;

  // The header and any extra rows depend on the list.
  let head;
  let extraRows = "";
  if (mode === "subscriptions") {
    const status = statusOf(entry);
    if (status === "expired") card.classList.add("expired");
    const service = SERVICES[entry.type] ?? { name: entry.type };
    const left = daysLeft(entry.expiry);
    const badgeText =
      status === "expired" ? "Expired"
      : status === "soon" ? `Expires soon · ${left === 1 ? "1 day" : `${left} days`} left`
      : "Active";
    head = `
      <div class="service-logo ${escapeHTML(entry.type)}">${SERVICE_ICONS[entry.type] ?? ICONS.tag}</div>
      <div class="card-title">
        <h3>${escapeHTML(service.name)}</h3>
        <span class="badge ${status}">${badgeText}</span>
      </div>`;
    extraRows = `
      <div class="row">
        ${ICONS.calendar}
        <div class="row-body">
          <p class="row-label">Expires on</p>
          <p class="row-value">${escapeHTML(formatDate(entry.expiry))}</p>
        </div>
      </div>`;
  } else {
    const title = titleOf(entry);
    head = `
      <div class="avatar" style="--hue: ${hueOf(title)}" aria-hidden="true">${escapeHTML(initialOf(title))}</div>
      <div class="card-title">
        <h3>${escapeHTML(title)}</h3>
        ${entry.createdAt ? `<p class="card-sub">Added ${escapeHTML(formatDate(entry.createdAt))}</p>` : ""}
      </div>`;
  }

  const isRevealed = revealed.has(entry.id);

  // Rows for the custom fields: text fields can be copied; toggles are
  // switches that can be flipped right on the card.
  const customRows = (entry.fields ?? []).map((f, i) => isToggle(f) ? `
      <div class="row">
        ${ICONS.toggle}
        <div class="row-body">
          <p class="row-value">${escapeHTML(f.label)}</p>
        </div>
        <button type="button" class="switch" role="switch" aria-checked="${f.value === true}" aria-label="${escapeHTML(f.label)}" data-action="toggle-field" data-index="${i}"></button>
      </div>` : `
      <div class="row">
        ${ICONS.field}
        <div class="row-body">
          <p class="row-label">${escapeHTML(f.label)}</p>
          <p class="row-value">${escapeHTML(f.value)}</p>
        </div>
        <button type="button" class="icon-btn" data-action="copy-field" data-index="${i}" aria-label="Copy ${escapeHTML(f.label)}">${ICONS.copy}</button>
      </div>`).join("");

  // Every value that comes from the user is run through escapeHTML first.
  // data-action on the buttons is what the grid's click handler dispatches on.
  card.innerHTML = `
    <div class="card-head">${head}</div>
    <div class="card-rows">
      <div class="row">
        ${ICONS.mail}
        <div class="row-body">
          <p class="row-label">Email</p>
          <p class="row-value">${escapeHTML(entry.email)}</p>
        </div>
        <button type="button" class="icon-btn" data-action="copy-email" aria-label="Copy email">${ICONS.copy}</button>
      </div>
      <div class="row">
        ${ICONS.key}
        <div class="row-body">
          <p class="row-label">Password</p>
          <p class="row-value">${isRevealed ? escapeHTML(entry.password) : "••••••••"}</p>
        </div>
        <button type="button" class="icon-btn" data-action="toggle-password" aria-label="${isRevealed ? "Hide password" : "Show password"}">${isRevealed ? ICONS.eyeClosed : ICONS.eyeOpen}</button>
        <button type="button" class="icon-btn" data-action="copy-password" aria-label="Copy password">${ICONS.copy}</button>
      </div>${extraRows}${customRows}
    </div>
    <div class="card-foot">
      <button type="button" class="edit-btn" data-action="edit">${ICONS.edit}<span>Edit</span></button>
      <button type="button" class="delete-btn" data-action="delete">${ICONS.trash}<span>Delete</span></button>
    </div>
  `;
  return card;
}

// First letter of an account's title, for its avatar.
function initialOf(title) {
  return ([...title.trim()][0] ?? "?").toUpperCase();
}

// A stable colour per title, so the same account always gets the same avatar.
function hueOf(title) {
  let hash = 0;
  for (const ch of title.toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)) >>> 0;
  return hash % 360;
}

// Escape user text before it goes into innerHTML so a value containing
// < & " can never break the markup or inject HTML.
function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ============================== Toast ============================== */

// Show a short message at the bottom of the screen. A single shared timer
// means a new toast resets the countdown instead of stacking.
let toastTimer;
function showToast(message, ms = 2000) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, ms);
}

/* ============================== Tabs ============================== */

function setMode(next) {
  mode = next;
  localStorage.setItem(TAB_KEY, mode);
  render();
}

for (const tab of els.tabs) {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
}

/* ============================== Card actions ============================== */

// One click handler for the whole grid (event delegation): data-action says
// what to do, and the card's data-id says which entry.
els.cards.addEventListener("click", async e => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const card = btn.closest(".card");
  const entry = lists[mode].find(a => a.id === card.dataset.id);
  if (!entry) return;

  switch (btn.dataset.action) {
    case "copy-email":
      await copyText(entry.email);
      break;
    case "copy-password":
      await copyText(entry.password);
      break;
    case "copy-field": {
      const field = entry.fields?.[Number(btn.dataset.index)];
      if (field) await copyText(field.value);
      break;
    }
    case "toggle-field": {
      // Flip the toggle and save straight away. The switch is updated in place
      // (no re-render) so keyboard focus stays on it.
      const field = entry.fields?.[Number(btn.dataset.index)];
      if (!field) break;
      field.value = field.value !== true;
      btn.setAttribute("aria-checked", String(field.value));
      saveList();
      break;
    }
    case "toggle-password":
      revealed.has(entry.id) ? revealed.delete(entry.id) : revealed.add(entry.id);
      render();
      break;
    case "edit":
      openDialog(entry);
      break;
    case "delete":
      // Two-step delete to prevent accidents: the first click turns the button
      // into a red "Confirm?"; a second click within 2.5s actually deletes.
      if (btn.classList.contains("confirm")) {
        lists[mode] = lists[mode].filter(a => a.id !== entry.id);
        revealed.delete(entry.id);
        saveList();
        render();
        showToast(`${MODES[mode].noun} deleted`);
      } else {
        btn.classList.add("confirm");
        btn.querySelector("span").textContent = "Confirm?";
        setTimeout(() => {
          if (document.body.contains(btn)) { // the card may have been re-rendered away
            btn.classList.remove("confirm");
            btn.querySelector("span").textContent = "Delete";
          }
        }, 2500);
      }
      break;
  }
});

// Copy text to the clipboard. Uses the Clipboard API, with a hidden textarea
// fallback for older browsers or non-secure contexts (e.g. opening the file
// directly with file://).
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
  showToast("Copied to clipboard");
}

/* ============================== Dialog / form ============================== */

// Clear the dialog back to a blank slate.
function resetForm() {
  els.form.reset();
  els.customFields.innerHTML = "";
  els.emailInput.classList.remove("invalid");
  els.passwordInput.classList.remove("invalid");
  els.emailError.hidden = true;
  els.passwordError.hidden = true;
  setPasswordVisible(false);
}

// Open the dialog for the open list: empty to add, or pre-filled to edit
// `entry`. Only the inputs that belong to the open list are shown.
function openDialog(entry = null) {
  editingId = entry?.id ?? null;
  resetForm();

  const isSub = mode === "subscriptions";
  const noun = MODES[mode].noun;
  els.serviceField.hidden = !isSub;
  els.expiryField.hidden = !isSub;
  els.nameField.hidden = isSub;
  els.dialogTitle.textContent = `${entry ? "Edit" : "New"} ${noun}`;
  els.saveBtn.textContent = entry ? "Save changes" : `Save ${noun}`;

  // The date picker's minimum is today, unless the subscription being edited
  // already expired (don't clamp above the value we're about to put in it).
  const today = todayISO();
  els.expiryInput.min = entry?.expiry && entry.expiry < today ? entry.expiry : today;

  if (entry) {
    if (isSub) {
      els.typeInput.value = entry.type;
      els.expiryInput.value = entry.expiry;
    } else {
      els.nameInput.value = entry.name ?? "";
    }
    els.emailInput.value = entry.email;
    els.passwordInput.value = entry.password;
    (entry.fields ?? []).forEach(f => addCustomRow(f, false));
  }
  els.dialog.showModal();
}

els.addBtn.addEventListener("click", () => openDialog());

// Append one custom field row to the form: a name + value for a text field,
// or a name + switch for a toggle.
function addCustomRow(field, focus = true) {
  const toggle = isToggle(field);
  const row = document.createElement("div");
  row.className = "custom-row";
  row.dataset.kind = toggle ? "toggle" : "text";
  row.innerHTML = toggle ? `
    <input class="cf-name" type="text" autocomplete="off" placeholder="Toggle name" aria-label="Toggle name">
    <button type="button" class="switch cf-switch" role="switch" aria-checked="false" aria-label="On or off"></button>
    <button type="button" class="icon-btn cf-remove" aria-label="Remove toggle">${ICONS.x}</button>
  ` : `
    <input class="cf-name" type="text" autocomplete="off" placeholder="Name" aria-label="Field name">
    <input class="cf-value" type="text" autocomplete="off" placeholder="Value" aria-label="Field value">
    <button type="button" class="icon-btn cf-remove" aria-label="Remove field">${ICONS.x}</button>
  `;
  els.customFields.appendChild(row);
  row.querySelector(".cf-name").value = field.label ?? "";
  if (toggle) row.querySelector(".cf-switch").setAttribute("aria-checked", String(field.value === true));
  else row.querySelector(".cf-value").value = field.value ?? "";
  if (focus) row.querySelector(".cf-name").focus();
}

els.addFieldBtn.addEventListener("click", () => addCustomRow({ kind: "text" }));
els.addToggleBtn.addEventListener("click", () => addCustomRow({ kind: "toggle", value: false }));

// Remove a row, or flip a toggle row's switch (delegated, since rows are added
// and removed dynamically).
els.customFields.addEventListener("click", e => {
  const remove = e.target.closest(".cf-remove");
  if (remove) {
    remove.closest(".custom-row").remove();
    return;
  }
  const sw = e.target.closest(".cf-switch");
  if (sw) sw.setAttribute("aria-checked", String(sw.getAttribute("aria-checked") !== "true"));
});

// Collect the custom fields from the form. A text field needs a name and a
// value; a toggle only needs a name. Incomplete rows are dropped.
function readCustomRows() {
  return [...els.customFields.querySelectorAll(".custom-row")]
    .map(row => {
      const label = row.querySelector(".cf-name").value.trim();
      if (row.dataset.kind === "toggle") {
        return { kind: "toggle", label, value: row.querySelector(".cf-switch").getAttribute("aria-checked") === "true" };
      }
      return { kind: "text", label, value: row.querySelector(".cf-value").value.trim() };
    })
    .filter(f => f.label && (isToggle(f) || f.value));
}

// Ways to close the dialog: Cancel, the × in the header, or clicking the dark
// backdrop outside the form.
els.cancelBtn.addEventListener("click", () => els.dialog.close());
els.closeDialog.addEventListener("click", () => els.dialog.close());
els.dialog.addEventListener("click", e => {
  if (e.target === els.dialog) els.dialog.close();
});

// Whenever the dialog closes (including via Esc), leave edit mode.
els.dialog.addEventListener("close", () => { editingId = null; });

// Toggle the password input between hidden and visible.
function setPasswordVisible(visible) {
  els.passwordInput.type = visible ? "text" : "password";
  els.peekBtn.querySelector(".eye-open").hidden = visible;
  els.peekBtn.querySelector(".eye-closed").hidden = !visible;
  els.peekBtn.setAttribute("aria-label", visible ? "Hide password" : "Show password");
}

els.peekBtn.addEventListener("click", () => {
  setPasswordVisible(els.passwordInput.type === "password");
});

// Save handler for both adding and editing, in either list.
els.form.addEventListener("submit", e => {
  e.preventDefault(); // the form uses method="dialog"; saving is handled here

  const email = els.emailInput.value.trim();
  const password = els.passwordInput.value;
  const emailOk = EMAIL_RE.test(email);
  const passwordOk = password.length > 0;

  els.emailInput.classList.toggle("invalid", !emailOk);
  els.emailError.hidden = emailOk;
  els.passwordInput.classList.toggle("invalid", !passwordOk);
  els.passwordError.hidden = passwordOk;

  if (!emailOk) { els.emailInput.focus(); return; }
  if (!passwordOk) { els.passwordInput.focus(); return; }

  const fields = readCustomRows();
  const values = mode === "subscriptions"
    ? {
        type: els.typeInput.value,
        email,
        password,
        // No date chosen: default to 30 days from today.
        expiry: els.expiryInput.value || toISODate(plusDays(todayStart(), 30)),
        fields,
      }
    : { name: els.nameInput.value.trim(), email, password, fields };

  // Edit updates the entry in place, keeping its id and createdAt. (If it was
  // deleted in another tab meanwhile, it is added back as a new entry.)
  const existing = editingId && lists[mode].find(a => a.id === editingId);
  if (existing) Object.assign(existing, values);
  else lists[mode].push({ id: newId(), ...values, createdAt: todayISO() });

  saveList();
  els.dialog.close();
  render();
  showToast(existing ? `${MODES[mode].noun} updated` : `${MODES[mode].noun} saved`);
});

/* ============================== CSV export ============================== */
// Columns: the built-in ones, then one column per custom field, named
// "field: <name>" or "toggle: <name>". Toggles are written as yes / no.
// An entry with two fields of the same name gets two columns of that name.

const CORE_COLUMNS = {
  subscriptions: ["service", "email", "password", "expiry", "added"],
  accounts: ["name", "email", "password", "added"],
};

function exportCSV() {
  const list = sortedList();
  if (list.length === 0) return;

  // Work out the custom columns, in order of first appearance, and how many
  // columns each field name needs.
  const columnKey = f => `${isToggle(f) ? "toggle" : "field"}: ${f.label}`;
  const slots = new Map(); // column name -> number of columns
  for (const entry of list) {
    const seen = new Map();
    for (const f of entry.fields ?? []) {
      const key = columnKey(f);
      seen.set(key, (seen.get(key) ?? 0) + 1);
      slots.set(key, Math.max(slots.get(key) ?? 0, seen.get(key)));
    }
  }

  const header = [...CORE_COLUMNS[mode]];
  for (const [key, count] of slots) {
    for (let i = 0; i < count; i++) header.push(key);
  }

  const rows = list.map(entry => {
    const row = mode === "subscriptions"
      ? [SERVICES[entry.type]?.name ?? entry.type, entry.email, entry.password, entry.expiry, entry.createdAt ?? ""]
      : [entry.name ?? "", entry.email, entry.password, entry.createdAt ?? ""];
    for (const [key, count] of slots) {
      const values = (entry.fields ?? [])
        .filter(f => columnKey(f) === key)
        .map(f => (isToggle(f) ? (f.value ? "yes" : "no") : f.value));
      for (let i = 0; i < count; i++) row.push(values[i] ?? "");
    }
    return row;
  });

  downloadFile(`${mode}-${todayISO()}.csv`, toCSV([header, ...rows]));
  showToast(`Exported ${list.length} ${list.length === 1 ? MODES[mode].noun.toLowerCase() : MODES[mode].plural}`);
}

// Rows of strings -> CSV text. Cells holding a comma, quote, line break or
// edge space are quoted. The leading BOM makes Excel read the file as UTF-8.
function toCSV(rows) {
  const cell = value => {
    const s = String(value ?? "");
    return /[",\r\n]|^\s|\s$/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  return "﻿" + rows.map(row => row.map(cell).join(",")).join("\r\n") + "\r\n";
}

function downloadFile(filename, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

els.exportBtn.addEventListener("click", exportCSV);

/* ============================== CSV import ============================== */
// Reads a CSV (such as one exported above) into the list it belongs to: a file
// with a service or expiry column goes to Subscriptions, anything else to
// Accounts. Rows matching an existing entry (same service and email, or same
// name and email) replace it, after confirming; the rest are added. Rows
// without a valid email and password, an unknown service, or an unreadable
// expiry date are skipped. Unrecognised columns become text fields.

// Header names accepted for each built-in column (compared lowercase).
const HEADER_ALIASES = {
  service: ["service", "type"],
  name: ["name", "title", "site", "website", "app"],
  email: ["email", "e-mail", "email address", "username", "login"],
  password: ["password", "pass"],
  expiry: ["expiry", "expires", "expires on", "expiry date", "expiration", "expiration date"],
  added: ["added", "added on", "created", "created at", "date added"],
};

const TOGGLE_ON = ["yes", "y", "true", "on", "1", "x", "✓", "✔"];
const TOGGLE_OFF = ["no", "n", "false", "off", "0"];

// CSV text -> rows of strings. Handles quoted cells (with commas, quotes and
// line breaks inside), CRLF or LF line endings, and a leading BOM. Excel in
// some regions saves with semicolons, so the separator is whichever of , and ;
// the header line uses more.
function parseCSV(text) {
  text = text.replace(/^﻿/, "");
  const headerLine = text.split(/\r?\n/, 1)[0];
  const sep = headerLine.split(";").length > headerLine.split(",").length ? ";" : ",";

  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch !== '"') cell += ch;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (ch === '"' && cell === "") {
      quoted = true;
    } else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

// Work out what a header cell means: a built-in column, a custom field
// ("field: PIN" / "toggle: 2FA", or any other name), or nothing (blank).
function classifyHeader(raw) {
  const header = raw.trim();
  const custom = header.match(/^(field|toggle)\s*:\s*(.+)$/i);
  if (custom) return { role: "custom", kind: custom[1].toLowerCase() === "toggle" ? "toggle" : "text", label: custom[2].trim() };
  const lower = header.toLowerCase();
  for (const [role, names] of Object.entries(HEADER_ALIASES)) {
    if (names.includes(lower)) return { role, header };
  }
  return header ? { role: "custom", kind: "text", label: header } : { role: "ignore" };
}

// The key that says two entries are the same one.
function matchKey(listMode, entry) {
  const email = entry.email.toLowerCase();
  return listMode === "subscriptions" ? `${entry.type}|${email}` : `${(entry.name ?? "").toLowerCase()}|${email}`;
}

// "ChatGPT", "chatgpt", "Shahid VIP"… -> the service key, or null.
function serviceKey(text) {
  const s = (text ?? "").trim().toLowerCase();
  return Object.keys(SERVICES).find(key => key === s || SERVICES[key].name.toLowerCase() === s) ?? null;
}

// One CSV row -> an entry for `target` (without an id), or null to skip it.
function rowToEntry(cells, columns, target) {
  const core = {};
  const fields = [];
  columns.forEach((col, i) => {
    const cell = cells[i] ?? "";
    // A "name" column in a subscriptions file has no built-in home, so it is
    // kept as a text field.
    if (col.role === "name" && target === "subscriptions") col = { role: "custom", kind: "text", label: col.header };
    if (col.role === "custom") {
      const value = cell.trim();
      if (!value) return;
      if (col.kind === "toggle") {
        const lower = value.toLowerCase();
        if (TOGGLE_ON.includes(lower)) fields.push({ kind: "toggle", label: col.label, value: true });
        else if (TOGGLE_OFF.includes(lower)) fields.push({ kind: "toggle", label: col.label, value: false });
      } else {
        fields.push({ kind: "text", label: col.label, value });
      }
    } else if (col.role !== "ignore" && !(col.role in core)) {
      core[col.role] = cell; // the first column of each kind wins
    }
  });

  const email = (core.email ?? "").trim();
  const password = core.password ?? ""; // not trimmed: spaces can be part of a password
  if (!EMAIL_RE.test(email) || !password) return null;

  const entry = { email, password, fields };
  const added = parseDateInput(core.added);
  if (added) entry.createdAt = added;

  if (target === "subscriptions") {
    entry.type = serviceKey(core.service);
    entry.expiry = core.expiry?.trim() ? parseDateInput(core.expiry) : toISODate(plusDays(todayStart(), 30));
    if (!entry.type || !entry.expiry) return null;
  } else {
    entry.name = (core.name ?? "").trim();
  }
  return entry;
}

function importCSV(text) {
  const rows = parseCSV(text).filter(row => row.some(cell => cell.trim() !== ""));
  if (rows.length < 2) {
    showToast("No entries found in that file", 3500);
    return;
  }

  const columns = rows[0].map(classifyHeader);
  const hasColumn = role => columns.some(col => col.role === role);
  if (!hasColumn("email") || !hasColumn("password")) {
    showToast("The file needs an email column and a password column", 4000);
    return;
  }
  const target = hasColumn("service") || hasColumn("expiry") ? "subscriptions" : "accounts";
  const words = MODES[target];

  // Read every row; a later row for the same entry wins over an earlier one.
  const incoming = new Map();
  let skipped = 0;
  for (const cells of rows.slice(1)) {
    const entry = rowToEntry(cells, columns, target);
    if (entry) incoming.set(matchKey(target, entry), entry);
    else skipped++;
  }
  if (incoming.size === 0) {
    showToast(`No valid ${words.plural} in that file (${skipped} ${skipped === 1 ? "row" : "rows"} skipped)`, 4000);
    return;
  }

  const existing = new Map(lists[target].map(entry => [matchKey(target, entry), entry]));
  const replacing = [...incoming.keys()].filter(key => existing.has(key)).length;
  if (replacing > 0) {
    const same = target === "subscriptions" ? "service and email" : "name and email";
    const message = `${replacing} of the ${incoming.size} ${words.plural} in this file already exist (same ${same}).\n\n` +
      "Replace them with the version from the file?";
    if (!confirm(message)) return;
  }

  for (const [key, entry] of incoming) {
    const current = existing.get(key);
    if (current) Object.assign(current, entry); // keeps its id (and createdAt, unless the file has one)
    else lists[target].push({ id: newId(), createdAt: todayISO(), ...entry });
  }
  saveList(target);
  setMode(target);

  const parts = [];
  if (incoming.size - replacing) parts.push(`${incoming.size - replacing} added`);
  if (replacing) parts.push(`${replacing} updated`);
  if (skipped) parts.push(`${skipped} skipped`);
  showToast(`Imported ${words.plural}: ${parts.join(", ")}`, 4000);
}

els.importBtn.addEventListener("click", () => els.importFile.click());
els.importFile.addEventListener("change", async () => {
  const file = els.importFile.files[0];
  els.importFile.value = ""; // so choosing the same file again still fires "change"
  if (!file) return;
  try {
    importCSV(await file.text());
  } catch {
    showToast("Couldn't read that file", 3500);
  }
});

/* ============================== Sync between tabs ============================== */

// The installed app and a browser tab share the same storage. When another
// window saves, reload the lists here so this one doesn't overwrite them with
// stale data on its next save.
window.addEventListener("storage", e => {
  if (e.key !== null && !Object.values(STORAGE_KEYS).includes(e.key)) return;
  lists.subscriptions = loadList("subscriptions");
  lists.accounts = loadList("accounts");
  render();
});

/* ============================== Install & offline ============================== */

// The service worker caches the app so it opens and works offline.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

// Browsers that support installing (Chrome, Edge, Android) fire
// beforeinstallprompt; show an Install button for it. Elsewhere use the
// browser's own "Add to Home Screen" / "Install" menu item.
let installPrompt = null;
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault();
  installPrompt = e;
  els.installBtn.hidden = false;
});
els.installBtn.addEventListener("click", async () => {
  if (!installPrompt) return;
  els.installBtn.hidden = true;
  installPrompt.prompt();
  await installPrompt.userChoice.catch(() => {});
  installPrompt = null;
});
window.addEventListener("appinstalled", () => {
  installPrompt = null;
  els.installBtn.hidden = true;
});

/* ============================== Init ============================== */

render();
