"use strict";

// ==========================================
// MY APPOINTMENTS - PART 3
// ==========================================

const STORAGE_KEY = "itt588.queue.v1";

const USERS = ["DEMO01", "DEMO02", "DEMO03"];

const VALID_STATUSES = [
    "Booked",
    "Checked In",
    "Completed",
    "Cancelled"
];

let state = {
    selectedUserId: "DEMO01",
    theme: "light",
    appointments: []
};

let services = [];
let slots = [];
let offices = [];

let activeTab = "upcoming";


// ==========================================
// 1. LOAD SHARED DATA
// ==========================================

function loadData() {
    if (typeof SERVICES === "undefined" || typeof SLOTS === "undefined" || typeof OFFICES === "undefined") {
        console.error("data.js was not loaded.");
        showMessage("Unable to load appointment information. Check that data.js is loaded before my_appointments.js.", "danger");
        return;
    }
    services = SERVICES;
    slots = SLOTS;
    offices = OFFICES;
}


// ==========================================
// 2. LOAD SHARED LOCAL STORAGE
// ==========================================

function loadState() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (savedData) {
            const parsedData = JSON.parse(savedData);

            state = {
                ...parsedData,
                appointments: Array.isArray(parsedData.appointments)
                    ? parsedData.appointments
                    : [],
                selectedUserId: USERS.includes(parsedData.selectedUserId)
                    ? parsedData.selectedUserId
                    : "DEMO01",
                theme: parsedData.theme || "light"
            };
        }

    } catch (error) {
        console.error("Storage loading error:", error);
        showMessage("Unable to read appointment data.", "danger");
    }
}


function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;

    } catch (error) {
        console.error("Storage saving error:", error);
        showMessage("Unable to save changes.", "danger");
        return false;
    }
}


// ==========================================
// 3. GET APPOINTMENT INFORMATION
// ==========================================

function getService(serviceId) {
    return services.find(service => service.id === serviceId);
}


function getSlot(slotId) {
    return slots.find(slot => slot.id === slotId);
}


function getOffice(officeId) {
    return offices.find(office => office.id === officeId);
}


function getAppointmentOffice(appointment) {
    const slot = getSlot(appointment.slotId);

    if (!slot) return null;

    const service = getService(slot.serviceId);

    if (!service) return null;

    return getOffice(service.officeId);
}


// ==========================================
// 4. FILTER APPOINTMENTS
// ==========================================

function getUserAppointments() {
    return state.appointments.filter(appointment =>
        appointment.userId === state.selectedUserId
    );
}


function getAppointmentsByTab() {
    const appointments = getUserAppointments();

    if (activeTab === "upcoming") {
        return appointments.filter(appointment =>
            appointment.status === "Booked" ||
            appointment.status === "Checked In"
        );
    }

    if (activeTab === "completed") {
        return appointments.filter(appointment =>
            appointment.status === "Completed"
        );
    }

    if (activeTab === "cancelled") {
        return appointments.filter(appointment =>
            appointment.status === "Cancelled"
        );
    }

    return [];
}


// ==========================================
// 5. UPDATE APPOINTMENT COUNTS
// ==========================================

function updateSummary() {
    const appointments = getUserAppointments();

    const upcoming = appointments.filter(appointment =>
        appointment.status === "Booked" ||
        appointment.status === "Checked In"
    ).length;

    const completed = appointments.filter(appointment =>
        appointment.status === "Completed"
    ).length;

    const cancelled = appointments.filter(appointment =>
        appointment.status === "Cancelled"
    ).length;

    document.getElementById("upcoming-count").textContent = upcoming;
    document.getElementById("completed-count").textContent = completed;
    document.getElementById("cancelled-count").textContent = cancelled;
}


// ==========================================
// 6. DISPLAY APPOINTMENTS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}


function formatDate(dateText) {
    if (!dateText) return "Date unavailable";

    const date = new Date(dateText + "T00:00:00");

    if (Number.isNaN(date.getTime())) return escapeHTML(dateText);

    return date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


function displayAppointments() {
    const appointmentList =
        document.getElementById("appointment-list");

    const appointments = getAppointmentsByTab();

    updateSummary();

    if (appointments.length === 0) {
        appointmentList.innerHTML = `
            <div class="text-center p-5 bg-white rounded shadow-sm">
                <h5>No appointments found</h5>
                <p class="text-muted mb-0">
                    There are no appointments in this category.
                </p>
            </div>
        `;

        return;
    }

    appointments.sort((a, b) =>
        String(a.createdAt || "").localeCompare(
            String(b.createdAt || "")
        )
    );

    appointmentList.innerHTML = appointments.map(appointment => {
        const slot = getSlot(appointment.slotId);
        const service = slot ? getService(slot.serviceId) : null;
        const office = getAppointmentOffice(appointment);

        const serviceName = service
            ? service.title
            : "Unknown service";

        const officeName = office
            ? office.name
            : "Unknown office";

        const date = slot
            ? formatDate(slot.date)
            : "Date unavailable";

        const time = slot
            ? `${escapeHTML(slot.startTime)} - ${escapeHTML(slot.endTime)}`
            : "Time unavailable";

        let statusClass = "secondary";

        if (appointment.status === "Booked") {
            statusClass = "primary";
        } else if (appointment.status === "Checked In") {
            statusClass = "warning";
        } else if (appointment.status === "Completed") {
            statusClass = "success";
        } else if (appointment.status === "Cancelled") {
            statusClass = "danger";
        }

        let actionButtons = "";

        if (appointment.status === "Booked") {
            actionButtons = `
                <button class="btn btn-success btn-sm check-in-button"
                    data-id="${escapeHTML(appointment.appointmentId)}">
                    Check In
                </button>

                <button class="btn btn-outline-danger btn-sm cancel-button"
                    data-id="${escapeHTML(appointment.appointmentId)}">
                    Cancel
                </button>

                <select class="form-select form-select-sm w-auto reschedule-select"
                    id="new-${escapeHTML(appointment.appointmentId)}"
                    aria-label="New time for ${escapeHTML(serviceName)}">
                    ${rescheduleOptions(appointment)}
                </select>

                <button class="btn btn-outline-primary btn-sm reschedule-button"
                    data-id="${escapeHTML(appointment.appointmentId)}">
                    Reschedule
                </button>
            `;
        }

        if (appointment.status === "Checked In") {
            actionButtons = `
                <p class="text-success fw-bold mb-0">
                    Ticket: ${escapeHTML(appointment.ticketNumber || "Assigned")}
                </p>

                <button class="btn btn-outline-danger btn-sm cancel-button"
                    data-id="${escapeHTML(appointment.appointmentId)}">
                    Cancel
                </button>
            `;
        }

        return `
            <div class="card appointment-card mb-3 shadow-sm">
                <div class="card-body">

                    <div class="d-flex justify-content-between
                        align-items-start flex-wrap gap-2">

                        <div>
                            <h5 class="fw-bold">
                                ${escapeHTML(serviceName)}
                            </h5>

                            <p class="text-muted mb-1">
                                ${escapeHTML(officeName)}
                            </p>
                        </div>

                        <span class="badge bg-${statusClass}">
                            ${escapeHTML(appointment.status)}
                        </span>

                    </div>

                    <hr>

                    <div class="row g-3">

                        <div class="col-md-4">
                            <strong>Date</strong>
                            <p>${date}</p>
                        </div>

                        <div class="col-md-4">
                            <strong>Time</strong>
                            <p>${time}</p>
                        </div>

                        <div class="col-md-4">
                            <strong>Appointment ID</strong>
                            <p>${escapeHTML(appointment.appointmentId || "Not assigned")}</p>
                        </div>

                    </div>

                    <div class="d-flex flex-wrap gap-2 mt-2">
                        ${actionButtons}
                    </div>

                </div>
            </div>
        `;
    }).join("");
}


// ==========================================
// 7. CHECK IN APPOINTMENT
// ==========================================

function checkInAppointment(appointmentId) {
    const appointment = state.appointments.find(item =>
        item.appointmentId === appointmentId &&
        item.userId === state.selectedUserId
    );

    if (!appointment || appointment.status !== "Booked") {
        showMessage("This appointment cannot be checked in.", "warning");
        return;
    }

    const office = getAppointmentOffice(appointment);

    if (!office) {
        showMessage("Unable to identify the appointment office.", "danger");
        return;
    }

    // Find the next sequence number for this office.
    const officeAppointments = state.appointments.filter(item => {
        const itemOffice = getAppointmentOffice(item);

        return itemOffice &&
            itemOffice.id === office.id &&
            Number.isInteger(item.checkInSeq);
    });

    const highestSequence = officeAppointments.reduce(
        (highest, item) => Math.max(highest, item.checkInSeq),
        0
    );

    const nextSequence = highestSequence + 1;

    // Update appointment information.
    appointment.status = "Checked In";
    appointment.checkInSeq = nextSequence;
    appointment.ticketNumber =
        `${office.prefix}-${String(nextSequence).padStart(3, "0")}`;

    appointment.updatedAt = new Date().toISOString();

    if (saveState()) {
        showMessage(
            `Check-in successful! Your ticket number is ${appointment.ticketNumber}.`,
            "success"
        );

        displayAppointments();
    }
}


// ==========================================
// 8. CANCEL APPOINTMENT
// ==========================================

function cancelAppointment(appointmentId) {
    const appointment = state.appointments.find(item =>
        item.appointmentId === appointmentId &&
        item.userId === state.selectedUserId
    );

    if (!appointment || (appointment.status !== "Booked" && appointment.status !== "Checked In")) {
        showMessage("This appointment cannot be cancelled.", "warning");
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to cancel this appointment?"
    );

    if (!confirmation) return;

    appointment.status = "Cancelled";
    appointment.updatedAt = new Date().toISOString();

    if (saveState()) {
        showMessage("Appointment cancelled successfully.", "success");
        displayAppointments();
    }
}


// ==========================================
// 9. SWITCH APPOINTMENT TABS
// ==========================================

function setupTabs() {
    const tabs = document.querySelectorAll(".appointment-tab");

    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            activeTab = tab.dataset.status;

            tabs.forEach(item => {
                item.classList.remove("active", "btn-primary");
                item.classList.add("btn-outline-primary");
            });

            tab.classList.add("active", "btn-primary");
            tab.classList.remove("btn-outline-primary");

            displayAppointments();
        });
    });
}


// ==========================================
// 10. SELECT DEMO USER
// ==========================================

function setupUserSelection() {
    const userSelect = document.getElementById("user-select");

    userSelect.value = state.selectedUserId;

    userSelect.addEventListener("change", () => {
        if (!USERS.includes(userSelect.value)) return;

        state.selectedUserId = userSelect.value;

        if (saveState()) {
            displayAppointments();
            showMessage(
                `Showing appointments for ${state.selectedUserId}.`,
                "info"
            );
        }
    });
}


// ==========================================
// 11. CHANGE THEME
// ==========================================

function applyTheme() {
    document.body.dataset.theme = state.theme;

    document.body.classList.toggle(
        "high-contrast",
        state.theme === "high-contrast"
    );

    document.documentElement.dataset.theme = state.theme;
}


function setupThemeButton() {
    const themeButton = document.getElementById("theme-button");

    themeButton.addEventListener("click", () => {
        state.theme = state.theme === "light"
            ? "high-contrast"
            : "light";

        if (saveState()) {
            applyTheme();
        }
    });
}


// ==========================================
// 12. DISPLAY MESSAGES
// ==========================================

function showMessage(message, type) {
    const messageArea =
        document.getElementById("appointment-message");

    messageArea.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${escapeHTML(message)}
        </div>
    `;
}


// ==========================================
// 13. APPOINTMENT BUTTON EVENTS
// ==========================================

function setupAppointmentButtons() {
    const appointmentList =
        document.getElementById("appointment-list");

    appointmentList.addEventListener("click", event => {
        const checkInButton = event.target.closest(".check-in-button");
        const cancelButton = event.target.closest(".cancel-button");

        if (checkInButton) {
            checkInAppointment(checkInButton.dataset.id);
        }

        if (cancelButton) {
            cancelAppointment(cancelButton.dataset.id);
        }

        const rescheduleButton = event.target.closest(".reschedule-button");

        if (rescheduleButton) {
            rescheduleAppointmentNow(rescheduleButton.dataset.id);
        }
    });
}


// ==========================================
// 14. SYNC CHANGES FROM OTHER PAGES
// ==========================================

window.addEventListener("storage", event => {
    if (event.key === STORAGE_KEY && event.newValue) {
        loadState();
        applyTheme();
        displayAppointments();
    }
});


// ==========================================
// 15. START PAGE
// ==========================================

async function startPage() {
    loadState();

    applyTheme();

    await loadData();

    setupTabs();
    setupUserSelection();
    setupThemeButton();
    setupAppointmentButtons();

    displayAppointments();
}

document.addEventListener("DOMContentLoaded", startPage);


function rescheduleOptions(appointment) {
    const current = getSlot(appointment.slotId);
    let html = "";

    for (const slot of slots) {
        if (current && slot.serviceId === current.serviceId && slot.id !== current.id &&
            window.CampusBooking && window.CampusBooking.remainingFor(slot.id) > 0) {
            html += `<option value="${slot.id}">${slot.startTime}</option>`;
        }
    }

    if (html === "") {
        html = '<option value="">None free</option>';
    }

    return html;
}


function rescheduleAppointmentNow(appointmentId) {
    const select = document.getElementById("new-" + appointmentId);

    if (!select || select.value === "") {
        showMessage("No free slot to move to.", "warning");
        return;
    }

    if (!window.CampusBooking) {
        showMessage("Booking module is not loaded.", "danger");
        return;
    }

    const result = window.CampusBooking.rescheduleAppointment(state.selectedUserId, appointmentId, select.value);

    loadState();
    displayAppointments();
    showMessage(result.message, result.ok ? "success" : "warning");
}
