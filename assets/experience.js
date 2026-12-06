(() => {
  const root = document.documentElement;
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "pixel3d-theme";
  let chosen;
  let button;

  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === "light" || saved === "dark") chosen = saved;
  } catch {
    // Respect the device theme when storage is blocked.
  }

  function applyTheme() {
    const dark = (chosen ?? (preference.matches ? "dark" : "light")) === "dark";
    root.dataset.theme = dark ? "dark" : "light";
    if (button) button.querySelector("[data-theme-label]").textContent = dark ? "Light mode" : "Dark mode";
  }

  applyTheme();
  preference.addEventListener("change", applyTheme);

  document.addEventListener("DOMContentLoaded", () => {
    button = document.querySelector("[data-theme-toggle]");
    if (button) {
      applyTheme();
      button.hidden = false;
      button.addEventListener("click", () => {
        chosen = root.dataset.theme === "dark" ? "light" : "dark";
        applyTheme();
        try {
          localStorage.setItem(storageKey, chosen);
        } catch {
          // The current page can still switch themes.
        }
      });
    }

    for (const scene of document.querySelectorAll("[data-depth-scene]")) {
      const reset = () => {
        scene.style.removeProperty("--tilt-x");
        scene.style.removeProperty("--tilt-y");
      };
      scene.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse" || motion.matches) return;
        const rect = scene.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        scene.style.setProperty("--tilt-x", (-y * 14).toFixed(2) + "deg");
        scene.style.setProperty("--tilt-y", (x * 16).toFixed(2) + "deg");
      });
      scene.addEventListener("pointerleave", reset);
      motion.addEventListener("change", reset);
    }
  });
})();
