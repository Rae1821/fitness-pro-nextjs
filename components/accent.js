// The user's accent color, saved on this device and applied as
// data-accent on <html>. Emerald is the default (no attribute).
export const ACCENTS = [
  { value: "emerald", label: "Emerald", swatch: "#10b981" },
  { value: "blue", label: "Blue", swatch: "#2563eb" },
  { value: "violet", label: "Violet", swatch: "#7c3aed" },
  { value: "pink", label: "Pink", swatch: "#db2777" },
  { value: "orange", label: "Orange", swatch: "#e5461a" },
];

export const ACCENT_KEY = "fp:accent";

export const DEFAULT_ACCENT = "emerald";

// Runs in <head> before the page paints, so there's no flash of the default
export const accentBootScript = `try{var a=localStorage.getItem("${ACCENT_KEY}");if(a&&a!=="emerald")document.documentElement.setAttribute("data-accent",a)}catch(e){}`;

export const applyAccent = (value) => {
  const root = document.documentElement;
  if (value === DEFAULT_ACCENT) root.removeAttribute("data-accent");
  else root.setAttribute("data-accent", value);
  try {
    localStorage.setItem(ACCENT_KEY, value);
  } catch {
    // Storage blocked: the color still applies for this visit
  }
};

export const currentAccent = () =>
  (typeof document !== "undefined" &&
    document.documentElement.getAttribute("data-accent")) ||
  DEFAULT_ACCENT;
