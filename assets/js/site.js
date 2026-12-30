// All page behaviour. Loaded with "defer", so the page is already parsed.

const navbar = document.getElementById("navbar");
const navMenu = document.getElementById("navbarNav");
const navToggler = document.querySelector(".navbar-toggler");

// Theme button
document.getElementById("light-toggle").addEventListener("click", toggleThemeSetting);

// Menu button on small screens
function setMenu(open) {
  navMenu.classList.toggle("show", open);
  navToggler.classList.toggle("collapsed", !open);
  navToggler.setAttribute("aria-expanded", open);
}
navToggler.addEventListener("click", () => setMenu(!navMenu.classList.contains("show")));

// Career timeline: click a logo (or use the arrow keys) to show its details
const timelineTabs = [...document.querySelectorAll(".timeline-item")];
function selectTimeline(tab) {
  timelineTabs.forEach((other) => {
    const selected = other === tab;
    other.setAttribute("aria-selected", selected);
    other.tabIndex = selected ? 0 : -1;
    document.getElementById(other.getAttribute("aria-controls")).classList.toggle("active", selected);
  });
  // slide the row (not the page) so the entry is centered
  const track = tab.parentElement;
  track.scrollTo({ left: tab.offsetLeft - (track.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
}
// start at the newest entry, on the right
const timelineTrack = document.querySelector(".timeline-track");
if (timelineTrack) timelineTrack.scrollLeft = timelineTrack.scrollWidth;

timelineTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTimeline(tab));
  tab.addEventListener("keydown", (event) => {
    const last = timelineTabs.length - 1;
    const target = { ArrowRight: Math.min(index + 1, last), ArrowLeft: Math.max(index - 1, 0), Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    timelineTabs[target].focus({ preventScroll: true });
    selectTimeline(timelineTabs[target]);
  });
});

// Publications: the Abs / Bib / award buttons each open one block and close the others
document.querySelectorAll(".links a.abstract, .links a.award, .links a.bibtex").forEach((button) => {
  const kind = ["abstract", "award", "bibtex"].find((name) => button.classList.contains(name));
  const toggle = () => {
    button
      .closest(".links")
      .parentElement.querySelectorAll(".hidden")
      .forEach((block) => block.classList.toggle("open", block.classList.contains(kind) && !block.classList.contains("open")));
  };
  button.tabIndex = 0;
  button.addEventListener("click", toggle);
  button.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggle();
    }
  });
});

// Publications: "N more authors" expands to the full list
document.querySelectorAll(".more-authors").forEach((element) => {
  const short = element.innerHTML;
  element.addEventListener("click", () => {
    element.innerHTML = element.innerHTML === short ? element.dataset.authors : short;
  });
});

// Copy button on code blocks
const copyIcons = document.getElementById("copy-icons");
document.querySelectorAll("figure.highlight > pre").forEach((block) => {
  const wrapper = document.createElement("div");
  wrapper.className = "code-display-wrapper";
  const button = document.createElement("button");
  button.className = "copy";
  button.type = "button";
  button.ariaLabel = "Copy code to clipboard";
  const setIcon = (name) => button.replaceChildren(copyIcons.content.querySelector(`[data-icon="${name}"]`).cloneNode(true));
  setIcon("copy");
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(block.innerText.trim());
    setIcon("copied");
    setTimeout(() => setIcon("copy"), 3000);
  });
  block.replaceWith(wrapper);
  wrapper.append(block, button);
});

// Scroll progress bar below the navbar
const progress = document.getElementById("progress");
function updateProgress() {
  progress.max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
  progress.value = window.scrollY;
}
function layoutNavbar() {
  const height = navbar.offsetHeight;
  document.body.style.paddingTop = `${height}px`;
  progress.style.top = `${height}px`;
  updateProgress();
}
window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", layoutNavbar);
window.addEventListener("load", layoutNavbar);

// Click to zoom on publication previews
if (window.mediumZoom) {
  mediumZoom("[data-zoomable]", { background: "color-mix(in srgb, var(--global-bg-color) 93%, transparent)" });
}

addBackToTop();

// Search. The search box library is only downloaded the first time it is opened.
const ninja = document.querySelector("ninja-keys");
const searchData = document.getElementById("search-data");
async function openSearch() {
  setMenu(false);
  if (!customElements.get("ninja-keys")) {
    await import(searchData.dataset.src);
    ninja.data = JSON.parse(searchData.textContent).map(({ url, theme, ...item }) => ({
      ...item,
      handler: () => {
        if (theme) setThemeSetting(theme);
        else if (url.startsWith("/")) window.location.href = url;
        else window.open(url, "_blank", "noopener");
      },
    }));
    await ninja.updateComplete;
  }
  ninja.open();
}
document.getElementById("search-toggle").addEventListener("click", openSearch);
document.addEventListener("keydown", (event) => {
  // once loaded, ninja-keys listens for the shortcut itself
  if ((event.ctrlKey || event.metaKey) && event.key === "k" && !customElements.get("ninja-keys")) {
    event.preventDefault();
    openSearch();
  }
});
if (/mac|iphone|ipad/i.test(navigator.platform)) {
  document.getElementById("search-shortcut").textContent = "⌘ k";
}
