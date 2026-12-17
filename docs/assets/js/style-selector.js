/**
 * bilism.org-style HUD style / skin selector.
 * Sets data-skin on <html>, persists to localStorage, syncs across same-origin tabs.
 * Skin ids match framekit `themes` keys (gis, grid, neon, terminal, harbor, …).
 */
const STORAGE_KEY = "framekit-site-skin";

/** @typedef {{ id: string, label: string, hint?: string }} Skin */

/** @type {Skin[]} */
export const SKINS = [
  { id: "grid", label: "// GRID", hint: "TRON cyan / pink" },
  { id: "neon", label: "// NEON", hint: "Pages cyan HUD" },
  { id: "gis", label: "// GIS", hint: "warm light terracotta" },
  { id: "terminal", label: "// 3270", hint: "amber phosphor" },
  { id: "harbor", label: "// HARBOR", hint: "navy / seafoam" },
  { id: "ember", label: "// EMBER", hint: "charcoal / copper" },
  { id: "glacier", label: "// GLACIER", hint: "ice / steel blue" },
  { id: "meadow", label: "// MEADOW", hint: "sage / moss" },
  { id: "volt", label: "// VOLT", hint: "electric lime" },
];

const LIGHT_SKINS = new Set(["gis", "glacier", "meadow"]);

const DEFAULT_SKIN = "grid";

export function getStoredSkin() {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v && SKINS.some((s) => s.id === v)) return v;
  } catch {
    /* private mode */
  }
  return DEFAULT_SKIN;
}

export function applySkin(id, persist = true) {
  const skin = SKINS.some((s) => s.id === id) ? id : DEFAULT_SKIN;
  document.documentElement.setAttribute("data-skin", skin);
  document.documentElement.style.colorScheme = LIGHT_SKINS.has(skin)
    ? "light"
    : "dark";
  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, skin);
    } catch {
      /* ignore */
    }
  }
  document.querySelectorAll("[data-style-selector]").forEach((root) => {
    root.querySelectorAll("[data-skin-id]").forEach((btn) => {
      const on = btn.getAttribute("data-skin-id") === skin;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-pressed", String(on));
    });
  });
  window.dispatchEvent(
    new CustomEvent("framekit-skin-change", { detail: { skin } }),
  );
  return skin;
}

/**
 * Mount a bilism-style tab bar into `host`.
 * @param {HTMLElement} host
 * @param {{ label?: string }} [opts]
 */
export function mountStyleSelector(host, opts = {}) {
  if (!host || host.dataset.mounted === "1") return;
  host.dataset.mounted = "1";
  host.setAttribute("data-style-selector", "");
  host.classList.add("style-selector");
  host.setAttribute("role", "group");
  host.setAttribute("aria-label", opts.label ?? "Site style");

  const label = document.createElement("span");
  label.className = "style-selector-label";
  label.textContent = opts.label ?? "STYLE";
  host.appendChild(label);

  for (const skin of SKINS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "style-tab";
    btn.setAttribute("data-skin-id", skin.id);
    btn.title = skin.hint ?? skin.label;
    const sw = document.createElement("span");
    sw.className = "style-swatch";
    sw.setAttribute("aria-hidden", "true");
    sw.appendChild(document.createElement("i"));
    const txt = document.createElement("span");
    txt.textContent = skin.label;
    btn.append(sw, txt);
    btn.addEventListener("click", () => applySkin(skin.id));
    host.appendChild(btn);
  }

  applySkin(getStoredSkin(), false);
}

export function bootStyleSelectors(selector = "[data-style-selector-mount]") {
  applySkin(getStoredSkin(), false);
  document.querySelectorAll(selector).forEach((el) => {
    if (el instanceof HTMLElement) mountStyleSelector(el);
  });
}

if (typeof document !== "undefined" && !globalThis.__framekitSkinBooted) {
  globalThis.__framekitSkinBooted = true;
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => bootStyleSelectors());
  } else {
    bootStyleSelectors();
  }
  window.addEventListener("storage", (e) => {
    if (e.key === STORAGE_KEY && e.newValue) applySkin(e.newValue, false);
  });
}
