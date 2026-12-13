const KEY = "itt588.queue.v1";
const USERS = ["DEMO01", "DEMO02", "DEMO03"];
const STATUSES = ["Booked", "Checked In", "Completed", "Cancelled"];
let state = null;
let services = [];
let slots = [];
let offices = [];
let badData = false;
let storageProblem = false;

function freshState() {
    return { selectedUserId: "DEMO01", theme: "light", appointments: [] };
}

function loadState() {
    state = freshState();
    let text = null;
    try {
        text = localStorage.getItem(KEY);
    } catch (e) {
        storageProblem = true;
    }
    if (text === null) {
        return;
    }
    let saved = null;
    try {
        saved = JSON.parse(text);
    } catch (e) {
        badData = true;
        return;
    }
    if (saved.appointments === undefined) {
        saved.appointments = [];
    }
    if (saved.selectedUserId === undefined) {
        saved.selectedUserId = "DEMO01";
    }
    if (saved.theme === undefined) {
        saved.theme = "light";
    }
    state = saved;
}

function checkState() {
    if (!USERS.includes(state.selectedUserId)) {
        return false;
    }
    for (let i = 0; i < state.appointments.length; i++) {
        let a = state.appointments[i];
        if (getSlot(a.slotId) === null || !USERS.includes(a.userId) || !STATUSES.includes(a.status)) {
            return false;
        }
    }
    return true;
}

function saveState() {
    if (badData) {
        return;
    }
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
        storageProblem = true;
    }
}

function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
}

function changeTheme() {
    if (state.theme === "light") {
        state.theme = "high-contrast";
    } else {
        state.theme = "light";
    }
    saveState();
    applyTheme();
}

async function loadData() {
    let response = await fetch("js/services.json");
    services = await response.json();
    response = await fetch("js/slots.json");
    slots = await response.json();
    response = await fetch("js/offices.json");
    offices = await response.json();
}

function getService(id) {
    for (let i = 0; i < services.length; i++) {
        if (services[i].id === id) {
            return services[i];
        }
    }
    return null;
}

function getSlot(id) {
    for (let i = 0; i < slots.length; i++) {
        if (slots[i].id === id) {
            return slots[i];
        }
    }
    return null;
}

function getOffice(id) {
    for (let i = 0; i < offices.length; i++) {
        if (offices[i].id === id) {
            return offices[i];
        }
    }
    return null;
}

function officeOf(appointment) {
    return getService(getSlot(appointment.slotId).serviceId).officeId;
}

function statusText(status) {
    if (status === "Booked") {
        return "○ Booked";
    } else if (status === "Checked In") {
        return "✓ Checked In";
    } else if (status === "Completed") {
        return "✓✓ Completed";
    } else {
        return "✕ Cancelled";
    }
}

function showMessage(text, bad) {
    let box = document.getElementById("message");
    if (bad) {
        box.className = "alert alert-danger";
    } else {
        box.className = "alert alert-success";
    }
    box.innerHTML = text;
}

function getQueue(officeId) {
    let list = [];
    for (let i = 0; i < state.appointments.length; i++) {
        let a = state.appointments[i];
        if (a.status === "Checked In" && officeOf(a) === officeId) {
            list.push(a);
        }
    }
    for (let i = 0; i < list.length; i++) {
        for (let j = 0; j < list.length - 1 - i; j++) {
            if (list[j].checkInSeq > list[j + 1].checkInSeq) {
                let temp = list[j];
                list[j] = list[j + 1];
                list[j + 1] = temp;
            }
        }
    }
    return list;
}

function appointmentsFor(userId) {
    let list = [];
    for (let i = 0; i < state.appointments.length; i++) {
        if (state.appointments[i].userId === userId) {
            list.push(state.appointments[i]);
        }
    }
    return list;
}

function countsFor(userId) {
    let counts = { active: 0, completed: 0, cancelled: 0 };
    let list = appointmentsFor(userId);
    for (let i = 0; i < list.length; i++) {
        if (list[i].status === "Booked" || list[i].status === "Checked In") {
            counts.active = counts.active + 1;
        } else if (list[i].status === "Completed") {
            counts.completed = counts.completed + 1;
        } else {
            counts.cancelled = counts.cancelled + 1;
        }
    }
    return counts;
}

function showQueue() {
    let queue = getQueue(document.getElementById("office").value);
    let html = "";
    if (queue.length === 0) {
        html = "<p>The queue is empty. Check in an appointment to create a ticket.</p>";
    } else {
        html = '<table class="table"><thead><tr><th>Position</th><th>Ticket</th><th>User</th><th>Service</th></tr></thead><tbody>';
        for (let i = 0; i < queue.length; i++) {
            let service = getService(getSlot(queue[i].slotId).serviceId);
            html += "<tr><td>" + (i + 1) + "</td><td>" + queue[i].ticketNumber + "</td><td>" + queue[i].userId + "</td><td>" + service.title + "</td></tr>";
        }
        html += "</tbody></table>";
    }
    document.getElementById("queue-list").innerHTML = html;
}

function showSummary() {
    let user = state.selectedUserId;
    let list = appointmentsFor(user);
    let counts = countsFor(user);
    let html = "<p><strong>Campus Service Queue and Appointment Planner</strong><br>";
    html += "Generated: " + new Date().toLocaleString() + "<br>";
    html += "Demo user: " + user + "<br>";
    html += "Simulation date: 7 December 2026</p>";
    if (list.length === 0) {
        html += "<p>No appointments recorded for " + user + ".</p>";
    } else {
        html += '<table class="table"><thead><tr><th>Service</th><th>Office</th><th>Time</th><th>Status</th><th>Ticket</th></tr></thead><tbody>';
        for (let i = 0; i < list.length; i++) {
            let slot = getSlot(list[i].slotId);
            let service = getService(slot.serviceId);
            let ticket = "None";
            if (list[i].ticketNumber) {
                ticket = list[i].ticketNumber;
            }
            html += "<tr><td>" + service.title + "</td><td>" + getOffice(service.officeId).name + "</td><td>" + slot.startTime + "</td><td>" + statusText(list[i].status) + "</td><td>" + ticket + "</td></tr>";
        }
        html += "</tbody></table>";
    }
    html += "<p>Active " + counts.active + ", Completed " + counts.completed + ", Cancelled " + counts.cancelled + "</p>";
    html += '<p class="summary-notice">Classroom simulation only. No real booking was made.</p>';
    document.getElementById("summary").innerHTML = html;
}

function serveNext() {
    if (state === null || services.length === 0) {
        return;
    }
    let queue = getQueue(document.getElementById("office").value);
    if (queue.length === 0) {
        showMessage("The queue is empty. Nothing changed.", true);
    } else {
        queue[0].status = "Completed";
        queue[0].updatedAt = new Date().toISOString();
        saveState();
        showMessage(queue[0].ticketNumber + " (" + queue[0].userId + ") is now Completed.", false);
    }
    showQueue();
    showSummary();
}

async function startPage() {
    badData = false;
    loadState();
    applyTheme();
    document.getElementById("current-user").innerHTML = state.selectedUserId;
    try {
        await loadData();
    } catch (e) {
        showMessage('Could not load the service data. Open the page with Live Server. <button class="btn btn-sm btn-outline-danger" type="button" onclick="startPage()">Retry</button>', true);
        return;
    }
    if (!badData && !checkState()) {
        badData = true;
    }
    if (badData) {
        state = freshState();
        applyTheme();
        showMessage("Saved data is invalid and was not loaded. Ask the group to clear it.", true);
    } else if (storageProblem) {
        showMessage("Browser storage is unavailable. Changes will be lost when you reload.", true);
    }
    showQueue();
    showSummary();
}
