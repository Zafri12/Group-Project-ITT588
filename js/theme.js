const THEME_KEY = "itt588.queue.v1";

function readThemeState() {
    try {
        let text = localStorage.getItem(THEME_KEY);
        if (text) {
            return JSON.parse(text);
        }
        return {};
    } catch (e) {
        return null;
    }
}

function applySavedTheme() {
    let s = readThemeState();
    let theme = "light";
    if (s !== null && s.theme === "high-contrast") {
        theme = "high-contrast";
    }
    document.documentElement.setAttribute("data-theme", theme);
}

function toggleTheme() {
    let s = readThemeState();
    if (s === null) {
        return;
    }
    if (s.theme === "high-contrast") {
        s.theme = "light";
    } else {
        s.theme = "high-contrast";
    }
    try {
        localStorage.setItem(THEME_KEY, JSON.stringify(s));
    } catch (e) {
        return;
    }
    applySavedTheme();
}

window.addEventListener("DOMContentLoaded", function () {
    applySavedTheme();
    let button = document.getElementById("theme-button");
    if (button) {
        button.addEventListener("click", toggleTheme);
    }
});
