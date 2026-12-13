// Person 2: Service and Slot Details view (service_details.html)
// URL: service_details.html?id=SV_001  (optional: &slot=T003 to preselect a slot)

const STORAGE_KEY = "itt588.queue.v1";
const SIM_DATE_TEXT = "7 December 2026";
const THEMES = [
  { id: "light", label: "Light" },
  { id: "high-contrast", label: "High contrast" },
];

const $ = (id) => document.getElementById(id);
let data = null;          // { services, slots, offices, categories }
let service = null;       // current service
let selectedSlotId = null;

/* ---------- Data loading ---------- */
async function loadJSON(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
  return res.json();
}

function validateCatalogue(d) {
  const ids = (arr) => new Set(arr.map((x) => x.id));
  const catIds = ids(d.categories), offIds = ids(d.offices), svcIds = ids(d.services);
  if (svcIds.size !== d.services.length || ids(d.slots).size !== d.slots.length) throw new Error("Duplicate IDs in catalogue.");
  for (const s of d.services) {
    if (!catIds.has(s.category) || !offIds.has(s.officeId)) throw new Error(`Service ${s.id} has an unknown category or office.`);
    if (!Array.isArray(s.checklist) || s.checklist.length === 0) throw new Error(`Service ${s.id} has no checklist.`);
  }
  for (const sl of d.slots) {
    if (!svcIds.has(sl.serviceId)) throw new Error(`Slot ${sl.id} refers to an unknown service.`);
    if (sl.capacity !== 1 || ![0, 1].includes(sl.otherReserved)) throw new Error(`Slot ${sl.id} has invalid capacity.`);
  }
}

/* ---------- Shared state (localStorage) ----------
   Expected shape (agree with person 3): { appointments: [{id,userId,slotId,status,...}], selectedUserId, theme, ... } */
function readState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { appointments: [], selectedUserId: "DEMO01", theme: "light" };
    const s = JSON.parse(raw);
    return { appointments: [], selectedUserId: "DEMO01", theme: "light", ...s };
  } catch {
    return { appointments: [], selectedUserId: "DEMO01", theme: "light", broken: true };
  }
}
function writeTheme(theme) {          // read-modify-write so we never wipe other fields
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const s = raw ? JSON.parse(raw) : {};
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...s, theme }));
    return true;
  } catch { return false; }
}

/* ---------- Rules ---------- */
function remainingPlaces(slot, appointments) {
  const taken = appointments.filter((a) => a.slotId === slot.id && a.status !== "Cancelled").length;
  return Math.max(0, slot.capacity - slot.otherReserved - taken);
}
const lookup = (arr, id) => arr.find((x) => x.id === id);
const announce = (msg) => { $("status").textContent = ""; setTimeout(() => ($("status").textContent = msg), 50); };

/* ---------- Theme ---------- */
function applyTheme(id) {
  const theme = THEMES.find((t) => t.id === id) || THEMES[0];
  document.documentElement.setAttribute("data-theme", theme.id);
  const btn = $("theme-toggle");
  btn.textContent = `Theme: ${theme.label}`;
  btn.setAttribute("aria-pressed", String(theme.id !== "light"));
  return theme.id;
}

/* ---------- Rendering ---------- */
function showProblem(title, text, canRetry) {
  $("loading").classList.add("d-none");
  $("detail").classList.add("d-none");
  $("problem-title").textContent = title;
  $("problem-text").textContent = text;
  $("retry-btn").classList.toggle("d-none", !canRetry);
  $("problem").classList.remove("d-none");
  document.title = `${title} | Campus Service Queue`;
  announce(title);
}

function renderService() {
  const office = lookup(data.offices, service.officeId);
  const category = lookup(data.categories, service.category);
  const state = readState();
  const first = data.slots.find((s) => s.serviceId === service.id);

  document.title = `${service.title} | Campus Service Queue`;
  $("svc-title").textContent = service.title;
  $("svc-category").textContent = category.name;
  $("svc-office").textContent = office.name;
  $("svc-date").textContent = `Date: ${SIM_DATE_TEXT} (${first.date})`;
  $("svc-desc").textContent = service.description;
  $("svc-user").textContent = `Booking as: ${state.selectedUserId}`;

  const img = $("svc-image");
  img.src = service.imagePath;
  img.alt = `Illustration for ${service.title}`;
  img.addEventListener("error", () => { img.hidden = true; }, { once: true });

  const ul = $("svc-checklist");
  ul.replaceChildren(...service.checklist.map((t) => { const li = document.createElement("li"); li.textContent = t; return li; }));
}

function renderSlots() {
  const state = readState();
  const list = $("slot-list");
  const slots = data.slots.filter((s) => s.serviceId === service.id);

  list.replaceChildren(...slots.map((slot) => {
    const left = remainingPlaces(slot, state.appointments);
    const full = left === 0;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.dataset.slotId = slot.id;
    btn.className = `btn slot-btn ${full ? "btn-outline-secondary is-full" : "btn-outline-primary"}`;
    btn.setAttribute("aria-pressed", String(slot.id === selectedSlotId && !full));
    btn.disabled = full;
    const time = document.createElement("span");
    time.textContent = `${slot.startTime}-${slot.endTime}`;
    const st = document.createElement("span");
    st.className = "slot-state";
    st.textContent = full ? "\u2716 Full" : "\u2714 Available";
    btn.append(time, st);
    btn.setAttribute("aria-label", `${slot.startTime} to ${slot.endTime}, ${full ? "full" : "available"}`);
    return btn;
  }));

  const stillValid = slots.some((s) => s.id === selectedSlotId && remainingPlaces(s, state.appointments) > 0);
  if (!stillValid) selectedSlotId = null;
  updateBookButton();
}

function updateBookButton() {
  $("book-btn").disabled = !selectedSlotId;
  $("book-hint").textContent = selectedSlotId
    ? `Selected slot ${lookup(data.slots, selectedSlotId).startTime}-${lookup(data.slots, selectedSlotId).endTime}.`
    : "Select an available slot to enable booking.";
}

/* ---------- Booking flow ---------- */
let modal;
function openConfirm() {
  const slot = lookup(data.slots, selectedSlotId);
  const office = lookup(data.offices, service.officeId);
  $("cf-user").textContent = readState().selectedUserId;
  $("cf-service").textContent = service.title;
  $("cf-office").textContent = office.name;
  $("cf-date").textContent = `${SIM_DATE_TEXT} (${slot.date})`;
  $("cf-time").textContent = `${slot.startTime}-${slot.endTime}`;
  $("cf-error").classList.add("d-none");
  $("cf-confirm").disabled = false;
  if (!modal) { showProblem("Bootstrap did not load", "The booking dialog needs Bootstrap's JavaScript. Check your internet connection or the vendor/ path.", true); return; }
  modal.show();
}

function confirmBooking() {
  const btn = $("cf-confirm");
  if (btn.disabled) return;
  btn.disabled = true;                       // blocks double-click duplicates (F04)
  const userId = readState().selectedUserId;
  const slotId = selectedSlotId;

  // Contract with person 3's booking.js:
  //   window.CampusBooking.bookAppointment(userId, slotId) -> { ok: boolean, message: string }
  const api = window.CampusBooking;
  let result;
  if (api && typeof api.bookAppointment === "function") {
    result = api.bookAppointment(userId, slotId);
  } else {
    result = { ok: false, message: "Booking module is not connected yet (waiting for booking.js)." };
  }

  if (!result.ok) {
    const err = $("cf-error");
    err.textContent = result.message || "Booking failed. Nothing was changed.";
    err.classList.remove("d-none");
    btn.disabled = false;
    announce(err.textContent);
    return;
  }
  modal?.hide();
  $("book-result-text").textContent = result.message || "Appointment booked.";
  $("book-result").classList.remove("d-none");
  announce(result.message || "Appointment booked.");
  selectedSlotId = null;
  renderSlots();
}

/* ---------- Init ---------- */
async function init() {
  $("loading").classList.remove("d-none");
  $("problem").classList.add("d-none");
  try {
    const [services, slots, offices, categories] = await Promise.all([
      loadJSON("data/services.json"), loadJSON("data/slots.json"),
      loadJSON("data/offices.json"), loadJSON("data/categories.json"),
    ]);
    data = { services, slots, offices, categories };
    validateCatalogue(data);
  } catch (err) {
    console.error(err);
    return showProblem("Could not load service data", "Please check your connection or that the app is running from a local server, then try again.", true);
  }

  const params = new URLSearchParams(location.search);
  service = lookup(data.services, params.get("id"));
  if (!service) {
    return showProblem("Service not found", "That service link is not valid. Please choose a service from the directory.", false);
  }

  renderService();
  const wanted = params.get("slot");
  if (wanted) {
    const s = data.slots.find((x) => x.id === wanted && x.serviceId === service.id);
    const warn = $("slot-warning");
    if (!s) { warn.textContent = `Slot ${wanted} does not belong to this service. Please choose a slot below.`; warn.classList.remove("d-none"); }
    else if (remainingPlaces(s, readState().appointments) === 0) { warn.textContent = `Slot ${wanted} is full. Please choose another slot.`; warn.classList.remove("d-none"); }
    else selectedSlotId = s.id;
  }
  renderSlots();
  $("loading").classList.add("d-none");
  $("detail").classList.remove("d-none");
  announce(`${service.title} details loaded. Booking as ${readState().selectedUserId}.`);
}

document.addEventListener("DOMContentLoaded", () => {
  init();   // start loading data first, so a Bootstrap failure cannot block the page
  modal = window.bootstrap ? new window.bootstrap.Modal($("confirm-modal")) : null;
  let theme = applyTheme(readState().theme);
  $("theme-toggle").addEventListener("click", () => {
    const next = THEMES[(THEMES.findIndex((t) => t.id === theme) + 1) % THEMES.length].id;
    theme = applyTheme(next);
    const ok = writeTheme(next);
    announce(ok ? `Theme changed to ${next}.` : `Theme changed to ${next}, but it cannot be saved in this browser.`);
  });
  $("slot-list").addEventListener("click", (e) => {
    const btn = e.target.closest(".slot-btn");
    if (!btn || btn.disabled) return;
    selectedSlotId = btn.dataset.slotId;
    $("slot-warning").classList.add("d-none");
    renderSlots();
    document.querySelector(`[data-slot-id="${selectedSlotId}"]`)?.focus();   // keep keyboard focus after re-render
    announce(`Selected ${btn.getAttribute("aria-label")}.`);
  });
  $("book-btn").addEventListener("click", openConfirm);
  $("cf-confirm").addEventListener("click", confirmBooking);
  $("retry-btn").addEventListener("click", init);
  window.addEventListener("storage", () => { if (data && service) { renderService(); renderSlots(); } });
});