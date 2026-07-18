"use strict";

/* ============================== i18n ============================== */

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

const SERVICES = {
  chatgpt: { name: "ChatGPT" },
  netflix: { name: "Netflix" },
  shahid: { name: "Shahid VIP" },
};

const SERVICE_ICONS = {
  chatgpt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a4.4 4.4 0 0 1 4.2 3.1 4.4 4.4 0 0 1 2.6 6.7 4.4 4.4 0 0 1-4.9 5.9A4.4 4.4 0 0 1 7 20a4.4 4.4 0 0 1-1.8-8.1A4.4 4.4 0 0 1 12 3Z"/><path d="M9.2 9.7 12 8.1l2.8 1.6v3.2L12 14.5l-2.8-1.6Z"/></svg>',
  netflix: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 3h3.4l6.6 18H13.6L7 3Zm0 0v18h3V9.5L7 3Zm10 18V3h-3v11.5L17 21Z"/></svg>',
  shahid: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.8c0-1.2 1.3-2 2.4-1.4l9 5.2a1.6 1.6 0 0 1 0 2.8l-9 5.2A1.6 1.6 0 0 1 8 16.2V5.8Z"/><rect x="3" y="4.5" width="2.4" height="15" rx="1.2"/></svg>',
};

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
};

/* ============================== State ============================== */

const STORAGE_KEY = "accounts.v1";
const LANG_KEY = "accounts.lang";

let lang = localStorage.getItem(LANG_KEY) || "en";
let accounts = loadAccounts();
const revealed = new Set();

function loadAccounts() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function saveAccounts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
}

function t(key) {
  return I18N[lang][key] ?? I18N.en[key] ?? key;
}

/* ============================== Dates ============================== */

function todayStart() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function parseISODate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function plusDays(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

function daysLeft(iso) {
  return Math.round((parseISODate(iso) - todayStart()) / 86400000);
}

function formatDate(iso) {
  const locale = lang === "ar" ? "ar" : "en-GB";
  return new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric" }).format(parseISODate(iso));
}

function statusOf(account) {
  const n = daysLeft(account.expiry);
  if (n < 0) return "expired";
  if (n <= 7) return "soon";
  return "active";
}

/* ============================== Rendering ============================== */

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
  toast: document.getElementById("toast"),
};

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

  render();
}

function render() {
  const hasAccounts = accounts.length > 0;
  els.emptyState.hidden = hasAccounts;
  els.summary.hidden = !hasAccounts;

  if (hasAccounts) {
    const expired = accounts.filter(a => statusOf(a) === "expired").length;
    els.countActive.textContent = accounts.length - expired;
    els.countExpired.textContent = expired;
  }

  els.cards.innerHTML = "";
  const sorted = [...accounts].sort((a, b) => a.expiry.localeCompare(b.expiry));

  for (const account of sorted) {
    els.cards.appendChild(buildCard(account));
  }
}

function buildCard(account) {
  const status = statusOf(account);
  const left = daysLeft(account.expiry);
  const service = SERVICES[account.type] ?? { name: account.type };

  const card = document.createElement("article");
  card.className = "card" + (status === "expired" ? " expired" : "");
  card.dataset.id = account.id;

  const badgeText =
    status === "expired" ? t("expired")
    : status === "soon" ? `${t("expiringSoon")} · ${t("daysLeft")(left)}`
    : t("active");

  const isRevealed = revealed.has(account.id);

  const customRows = (account.fields ?? []).map((f, i) => `
      <div class="row">
        ${ICONS.field}
        <div class="row-body">
          <p class="row-label auto">${escapeHTML(f.label)}</p>
          <p class="row-value auto">${escapeHTML(f.value)}</p>
        </div>
        <button class="icon-btn" data-action="copy-field" data-index="${i}" aria-label="${t("copyField")}">${ICONS.copy}</button>
      </div>`).join("");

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
      <button class="delete-btn" data-action="delete">${ICONS.trash}<span>${t("delete")}</span></button>
    </div>
  `;
  return card;
}

function escapeHTML(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/* ============================== Toast ============================== */

let toastTimer;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { els.toast.hidden = true; }, 2000);
}

/* ============================== Card actions ============================== */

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
      revealed.has(account.id) ? revealed.delete(account.id) : revealed.add(account.id);
      render();
      break;
    case "delete":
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
          if (document.body.contains(btn)) {
            btn.classList.remove("confirm");
            btn.querySelector("span").textContent = t("delete");
          }
        }, 2500);
      }
      break;
  }
});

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

els.addBtn.addEventListener("click", () => {
  els.form.reset();
  els.customFields.innerHTML = "";
  els.emailInput.classList.remove("invalid");
  els.passwordInput.classList.remove("invalid");
  els.emailError.hidden = true;
  els.passwordError.hidden = true;
  setPasswordVisible(false);
  els.expiryInput.min = toISODate(todayStart());
  els.dialog.showModal();
});

function addCustomFieldRow() {
  const row = document.createElement("div");
  row.className = "custom-row";
  row.innerHTML = `
    <input class="cf-name" type="text" dir="auto" autocomplete="off" data-i18n-ph="fieldNamePh" placeholder="${t("fieldNamePh")}">
    <input class="cf-value" type="text" dir="auto" autocomplete="off" data-i18n-ph="fieldValuePh" placeholder="${t("fieldValuePh")}">
    <button type="button" class="icon-btn cf-remove" aria-label="${t("removeField")}">${ICONS.x}</button>
  `;
  els.customFields.appendChild(row);
  row.querySelector(".cf-name").focus();
}

els.addFieldBtn.addEventListener("click", addCustomFieldRow);

els.customFields.addEventListener("click", e => {
  const remove = e.target.closest(".cf-remove");
  if (remove) remove.closest(".custom-row").remove();
});

els.cancelBtn.addEventListener("click", () => els.dialog.close());
els.closeDialog.addEventListener("click", () => els.dialog.close());

els.dialog.addEventListener("click", e => {
  if (e.target === els.dialog) els.dialog.close();
});

function setPasswordVisible(visible) {
  els.passwordInput.type = visible ? "text" : "password";
  els.peekBtn.querySelector(".eye-open").hidden = visible;
  els.peekBtn.querySelector(".eye-closed").hidden = !visible;
  els.peekBtn.setAttribute("aria-label", visible ? t("hidePassword") : t("showPassword"));
}

els.peekBtn.addEventListener("click", () => {
  setPasswordVisible(els.passwordInput.type === "password");
});

els.form.addEventListener("submit", e => {
  e.preventDefault();

  const email = els.emailInput.value.trim();
  const password = els.passwordInput.value;

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordOk = password.length > 0;

  els.emailInput.classList.toggle("invalid", !emailOk);
  els.emailError.hidden = emailOk;
  els.passwordInput.classList.toggle("invalid", !passwordOk);
  els.passwordError.hidden = passwordOk;

  if (!emailOk) { els.emailInput.focus(); return; }
  if (!passwordOk) { els.passwordInput.focus(); return; }

  const expiry = els.expiryInput.value || toISODate(plusDays(todayStart(), 30));

  const fields = [...els.customFields.querySelectorAll(".custom-row")]
    .map(row => ({
      label: row.querySelector(".cf-name").value.trim(),
      value: row.querySelector(".cf-value").value.trim(),
    }))
    .filter(f => f.label && f.value);

  accounts.push({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
    type: els.typeInput.value,
    email,
    password,
    expiry,
    fields,
    createdAt: toISODate(todayStart()),
  });

  saveAccounts();
  els.dialog.close();
  render();
  showToast(t("saved"));
});

/* ============================== Language toggle ============================== */

els.langToggle.addEventListener("click", () => {
  lang = lang === "en" ? "ar" : "en";
  localStorage.setItem(LANG_KEY, lang);
  applyLang();
});

/* ============================== Init ============================== */

applyLang();
