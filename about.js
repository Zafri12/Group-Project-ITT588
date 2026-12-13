const KEY = "itt588.queue.v1";
let state = { selectedUserId: "DEMO01", theme: "light", appointments: [] };

function loadState() {
    let text = null;
    try {
        text = localStorage.getItem(KEY);
    } catch (e) {
        return;
    }
    if (text === null) {
        return;
    }
    try {
        let saved = JSON.parse(text);
        if (saved.theme === undefined) {
            saved.theme = "light";
        }
        state = saved;
    } catch (e) {
        state = { selectedUserId: "DEMO01", theme: "light", appointments: [] };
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
    try {
        localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
        state.theme = state.theme;
    }
    applyTheme();
}

function startPage() {
    loadState();
    applyTheme();
}
