const KEY = 'itt588.queue.v1';
let data = { selectedUserId: 'DEMO01', appointments: [] };

// runs when the dropdown changes
function showUser() {
    data.selectedUserId = document.getElementById('user').value;
    localStorage.setItem(KEY, JSON.stringify(data));
    display();
}

// shows the user and counts
function display() {
    document.getElementById('selected-user').textContent =
        'Selected User: ' + data.selectedUserId;

    let active = 0;
    let completed = 0;
    let cancelled = 0;

    for (const a of data.appointments) {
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

// runs when the page opens
window.onload = function () {
    const text = localStorage.getItem(KEY);

    if (text) {
        data = JSON.parse(text);
    }

    document.getElementById('user').value = data.selectedUserId;
    display();
};