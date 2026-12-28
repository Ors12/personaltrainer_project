/* =========================================================
   Sütikezelés / hozzájárulás-kezelő
   - Szükséges: a beállítás megjegyzése (localStorage, mindig aktív)
   - Külső tartalmak: Google Térkép (csak hozzájárulással töltődik be)
   ========================================================= */
(() => {
  const KEY = "bsz_consent";
  const VERSION = 1;
  const MAX_AGE = 1000 * 60 * 60 * 24 * 182; // kb. 6 hónap

  const read = () => {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!v || v.v !== VERSION || Date.now() - v.t > MAX_AGE) return null;
      return v;
    } catch { return null; }
  };
  const write = maps => {
    const v = { v: VERSION, t: Date.now(), maps: !!maps };
    try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* privát mód: csak erre a látogatásra él */ }
    state = v;
    apply();
    return v;
  };
  let state = read();

  /* ----- Google Térkép betöltése hozzájárulás esetén ----- */
  const loadMaps = () => {
    document.querySelectorAll("[data-consent-map]").forEach(box => {
      if (box.querySelector("iframe")) return;
      const f = document.createElement("iframe");
      f.src = box.dataset.src;
      f.title = box.dataset.title || "Térkép";
      f.loading = "lazy";
      f.allowFullscreen = true;
      f.referrerPolicy = "strict-origin-when-cross-origin";
      box.querySelector(".map-consent")?.remove();
      box.prepend(f);
    });
  };
  const unloadMaps = () => {
    document.querySelectorAll("[data-consent-map] iframe").forEach(f => f.remove());
    document.querySelectorAll("[data-consent-map]").forEach(box => {
      if (!box.querySelector(".map-consent")) box.prepend(placeholder());
    });
  };
  const placeholder = () => {
    const d = document.createElement("div");
    d.className = "map-consent";
    d.innerHTML =
      '<p>A térkép a Google szolgáltatása. Betöltéskor a Google megkapja az IP-címedet, és sütiket helyezhet el. ' +
      '<a href="adatvedelem.html#sutik">Részletek</a></p>' +
      '<button type="button" class="btn btn-lime btn-sm" data-consent-load-map>Térkép betöltése</button>';
    return d;
  };
  const apply = () => (state && state.maps ? loadMaps() : unloadMaps());

  /* ----- A felugró ablak ----- */
  const banner = document.createElement("div");
  banner.className = "cookie-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-live", "polite");
  banner.setAttribute("aria-label", "Sütibeállítások");
  banner.innerHTML = `
    <div class="cb-head">
      <span class="cb-icon" aria-hidden="true">🍪</span>
      <strong>Sütik és külső tartalmak</strong>
    </div>
    <p class="cb-text">Az oldal saját maga nem használ követő sütit. A beágyazott Google Térkép azonban sütiket helyezhet el, ezért csak a hozzájárulásoddal töltjük be. <a href="adatvedelem.html#sutik">Adatkezelési tájékoztató</a></p>
    <div class="cb-prefs" hidden>
      <label class="cb-row">
        <span><strong>Szükséges</strong><small>A beállításod megjegyzése. Mindig aktív.</small></span>
        <input type="checkbox" checked disabled>
      </label>
      <label class="cb-row">
        <span><strong>Külső tartalmak</strong><small>Google Térkép a Kapcsolat részben.</small></span>
        <input type="checkbox" class="cb-maps">
      </label>
    </div>
    <div class="cb-actions">
      <button type="button" class="btn btn-lime btn-sm" data-cb="all">Elfogadom</button>
      <button type="button" class="btn btn-cb-outline btn-sm" data-cb="necessary">Csak a szükséges</button>
      <button type="button" class="btn btn-cb-link btn-sm" data-cb="settings">Beállítások</button>
      <button type="button" class="btn btn-lime btn-sm" data-cb="save" hidden>Mentés</button>
    </div>`;

  const prefs = banner.querySelector(".cb-prefs");
  const mapsBox = banner.querySelector(".cb-maps");
  const btn = k => banner.querySelector(`[data-cb="${k}"]`);

  const open = (showPrefs = false) => {
    if (!banner.isConnected) document.body.appendChild(banner);
    mapsBox.checked = !!(state && state.maps);
    prefs.hidden = !showPrefs;
    btn("settings").hidden = showPrefs;
    btn("save").hidden = !showPrefs;
    requestAnimationFrame(() => banner.classList.add("show"));
  };
  const close = () => {
    banner.classList.remove("show");
    setTimeout(() => banner.remove(), 400);
  };

  banner.addEventListener("click", e => {
    const k = e.target.closest("[data-cb]")?.dataset.cb;
    if (!k) return;
    if (k === "all") { write(true); close(); }
    if (k === "necessary") { write(false); close(); }
    if (k === "settings") open(true);
    if (k === "save") { write(mapsBox.checked); close(); }
  });

  document.addEventListener("click", e => {
    if (e.target.closest("[data-cookie-settings]")) { e.preventDefault(); open(true); }
    if (e.target.closest("[data-consent-load-map]")) {
      write(true);
      if (banner.isConnected) close();
    }
  });

  const init = () => {
    apply();
    if (!state) setTimeout(() => open(false), 700);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
