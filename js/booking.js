const BOOKING_KEY = "itt588.queue.v1";
const BOOKING_USERS = ["DEMO01", "DEMO02", "DEMO03"];
let bookingReady = true;

function readBookingState() {
    let text = null;
    try {
        text = localStorage.getItem(BOOKING_KEY);
    } catch (e) {
        return null;
    }
    if (text === null) {
        return { selectedUserId: "DEMO01", theme: "light", appointments: [] };
    }
    try {
        let saved = JSON.parse(text);
        if (saved.appointments === undefined) {
            saved.appointments = [];
        }
        return saved;
    } catch (e) {
        return null;
    }
}

function writeBookingState(s) {
    try {
        localStorage.setItem(BOOKING_KEY, JSON.stringify(s));
        return true;
    } catch (e) {
        return false;
    }
}

function findBookingSlot(id) {
    for (let i = 0; i < SLOTS.length; i++) {
        if (SLOTS[i].id === id) {
            return SLOTS[i];
        }
    }
    return null;
}

function findBookingService(id) {
    for (let i = 0; i < SERVICES.length; i++) {
        if (SERVICES[i].id === id) {
            return SERVICES[i];
        }
    }
    return null;
}

function toMinutes(time) {
    return Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
}

function bookingRemaining(slotId, s) {
    let slot = findBookingSlot(slotId);
    let left = slot.capacity - slot.otherReserved;
    for (let i = 0; i < s.appointments.length; i++) {
        if (s.appointments[i].slotId === slotId && s.appointments[i].status !== "Cancelled") {
            left = left - 1;
        }
    }
    return left;
}

function bookingOverlaps(s, userId, slot, skipId) {
    for (let i = 0; i < s.appointments.length; i++) {
        let a = s.appointments[i];
        let aId = a.id || a.appointmentId;
        if (a.userId === userId && a.status !== "Cancelled" && aId !== skipId) {
            let other = findBookingSlot(a.slotId);
            if (other !== null && other.date === slot.date && toMinutes(slot.startTime) < toMinutes(other.endTime) && toMinutes(other.startTime) < toMinutes(slot.endTime)) {
                return true;
            }
        }
    }
    return false;
}

function nextAppointmentId(s) {
    let highest = 0;
    for (let i = 0; i < s.appointments.length; i++) {
        let number = Number(String(s.appointments[i].id || s.appointments[i].appointmentId).slice(4));
        if (number > highest) {
            highest = number;
        }
    }
    let next = highest + 1;
    if (next < 10) {
        return "APT_00" + next;
    } else if (next < 100) {
        return "APT_0" + next;
    }
    return "APT_" + next;
}

function bookAppointment(userId, slotId) {
    if (!bookingReady) {
        return { ok: false, message: "Service data is still loading. Please try again." };
    }
    let s = readBookingState();
    if (s === null) {
        return { ok: false, message: "Saved data could not be read. Nothing was changed." };
    }
    let slot = findBookingSlot(slotId);
    if (slot === null || !BOOKING_USERS.includes(userId)) {
        return { ok: false, message: "Unknown user or slot." };
    }
    if (bookingRemaining(slotId, s) < 1) {
        return { ok: false, message: "That slot is full. Please choose another time." };
    }
    for (let i = 0; i < s.appointments.length; i++) {
        let a = s.appointments[i];
        if (a.userId === userId && a.status !== "Cancelled") {
            let other = findBookingSlot(a.slotId);
            if (other !== null && other.serviceId === slot.serviceId) {
                return { ok: false, message: "You already have an active booking for this service." };
            }
        }
    }
    if (bookingOverlaps(s, userId, slot, "")) {
        return { ok: false, message: "That time overlaps another appointment of yours." };
    }
    let id = nextAppointmentId(s);
    let now = new Date().toISOString();
    s.appointments.push({ id: id, appointmentId: id, userId: userId, slotId: slotId, status: "Booked", createdAt: now, updatedAt: now });
    if (!writeBookingState(s)) {
        return { ok: false, message: "Could not save. Browser storage is unavailable." };
    }
    let service = findBookingService(slot.serviceId);
    return { ok: true, message: "Booked " + service.title + " at " + slot.startTime + " on " + slot.date + "." };
}

function rescheduleAppointment(userId, appointmentId, newSlotId) {
    if (!bookingReady) {
        return { ok: false, message: "Service data is still loading. Please try again." };
    }
    let s = readBookingState();
    if (s === null) {
        return { ok: false, message: "Saved data could not be read. Nothing was changed." };
    }
    let appointment = null;
    for (let i = 0; i < s.appointments.length; i++) {
        let a = s.appointments[i];
        if ((a.id || a.appointmentId) === appointmentId && a.userId === userId) {
            appointment = a;
        }
    }
    if (appointment === null) {
        return { ok: false, message: "That is not your appointment." };
    }
    if (appointment.status !== "Booked") {
        return { ok: false, message: "Only Booked appointments can be rescheduled." };
    }
    let current = findBookingSlot(appointment.slotId);
    let newSlot = findBookingSlot(newSlotId);
    if (newSlot === null || newSlot.serviceId !== current.serviceId || newSlot.id === current.id) {
        return { ok: false, message: "Choose a different slot of the same service." };
    }
    if (bookingRemaining(newSlotId, s) < 1) {
        return { ok: false, message: "That slot is full." };
    }
    if (bookingOverlaps(s, userId, newSlot, appointmentId)) {
        return { ok: false, message: "That time overlaps another appointment of yours." };
    }
    appointment.slotId = newSlotId;
    appointment.updatedAt = new Date().toISOString();
    if (!writeBookingState(s)) {
        return { ok: false, message: "Could not save. Browser storage is unavailable." };
    }
    return { ok: true, message: "Rescheduled to " + newSlot.startTime + "." };
}

function remainingFor(slotId) {
    let s = readBookingState();
    if (!bookingReady || s === null || findBookingSlot(slotId) === null) {
        return 0;
    }
    return bookingRemaining(slotId, s);
}

window.CampusBooking = { bookAppointment: bookAppointment, rescheduleAppointment: rescheduleAppointment, remainingFor: remainingFor };
