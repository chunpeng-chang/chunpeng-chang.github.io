// Light / dark / system theme. Loaded in <head> so the page never flashes the wrong theme.

const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

// The saved setting: "light", "dark" or "system" (default).
function determineThemeSetting() {
  const setting = localStorage.getItem("theme");
  return ["light", "dark", "system"].includes(setting) ? setting : "system";
}

// The theme actually shown: "light" or "dark".
function determineComputedTheme() {
  const setting = determineThemeSetting();
  if (setting !== "system") return setting;
  return darkQuery.matches ? "dark" : "light";
}

function applyTheme() {
  const theme = determineComputedTheme();
  const root = document.documentElement;

  root.setAttribute("data-theme-setting", determineThemeSetting());
  root.setAttribute("data-theme", theme);
  document.getElementById("highlight_theme_light").media = theme === "dark" ? "none" : "";
  document.getElementById("highlight_theme_dark").media = theme === "dark" ? "" : "none";
  document.querySelectorAll("table").forEach((table) => table.classList.toggle("table-dark", theme === "dark"));
  document.querySelector("ninja-keys")?.classList.toggle("dark", theme === "dark");
}

function setThemeSetting(setting) {
  localStorage.setItem("theme", setting);
  document.documentElement.classList.add("transition");
  setTimeout(() => document.documentElement.classList.remove("transition"), 500);
  applyTheme();
}

function toggleThemeSetting() {
  const next = { system: "light", light: "dark", dark: "system" };
  setThemeSetting(next[determineThemeSetting()]);
}

applyTheme();
document.addEventListener("DOMContentLoaded", applyTheme); // tables and search exist only now
darkQuery.addEventListener("change", applyTheme);
