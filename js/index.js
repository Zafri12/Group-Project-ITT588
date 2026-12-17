'use strict';
const KEY = 'itt588.queue.v1';
let data = { selectedUserId: 'DEMO01', appointments: [] };

function readSaved() {
    let text = null;
    try {
        text = localStorage.getItem(KEY);
    } catch (e) {
        return null;
    }
    if (text === null) {
        return { selectedUserId: 'DEMO01', appointments: [] };
    }
    try {
        let saved = JSON.parse(text);
        if (saved.appointments === undefined) {
            saved.appointments = [];
        }
        if (saved.selectedUserId === undefined) {
            saved.selectedUserId = 'DEMO01';
        }
        return saved;
    } catch (e) {
        return null;
    }
}

function showHomeMessage(text, bad) {
    let box = document.getElementById('home-message');
    if (bad) {
        box.className = 'alert alert-danger';
    } else {
        box.className = 'alert alert-success';
    }
    box.textContent = text;
}

function showUser() {
    let saved = readSaved();
    if (saved === null) {
        showHomeMessage('Saved data is invalid, so nothing was changed. Press Reset Demo to clear it.', true);
        return;
    }
    saved.selectedUserId = document.getElementById('user').value;
    try {
        localStorage.setItem(KEY, JSON.stringify(saved));
    } catch (e) {
        showHomeMessage('Browser storage is unavailable. Changes will be lost when you reload.', true);
    }
    data = saved;
    display();
}

function resetDemo() {
    if (confirm('Reset Demo clears all appointments and settings of this app. Continue?')) {
        try {
            localStorage.removeItem(KEY);
        } catch (e) {
            showHomeMessage('Browser storage is unavailable.', true);
        }
        data = { selectedUserId: 'DEMO01', appointments: [] };
        document.documentElement.setAttribute('data-theme', 'light');
        document.getElementById('user').value = 'DEMO01';
        display();
        showHomeMessage('Demo reset.', false);
    }
}

function display() {
    document.getElementById('selected-user').textContent = 'Selected User: ' + data.selectedUserId;
    let active = 0;
    let completed = 0;
    let cancelled = 0;
    for (let i = 0; i < data.appointments.length; i++) {
        let a = data.appointments[i];
        if (a.userId === data.selectedUserId) {
            if (a.status === 'Booked' || a.status === 'Checked In') {
                active++;
            } else if (a.status === 'Completed') {
                completed++;
            } else if (a.status === 'Cancelled') {
                cancelled++;
            }
        }
    }
    document.getElementById('count_active').textContent = active;
    document.getElementById('count_completed').textContent = completed;
    document.getElementById('count_cancelled').textContent = cancelled;
}

window.onload = function () {
    let saved = readSaved();
    if (saved === null) {
        showHomeMessage('Saved data is invalid and was not loaded. Press Reset Demo to clear it.', true);
    } else {
        data = saved;
    }
    document.getElementById('user').value = data.selectedUserId;
    display();
};
