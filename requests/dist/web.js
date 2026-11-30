(() => {
  (() => {
    "use strict";
    var _a, _b, _c, _d, _e;
    if (!Element.prototype.replaceChildren) Element.prototype.replaceChildren = function(...nodes) {
      while (this.firstChild) this.removeChild(this.firstChild);
      this.append(...nodes);
    };
    (_b = (_a = window.JellyfinRequestHub) == null ? void 0 : _a.stop) == null ? void 0 : _b.call(_a);
    let root = null, mainHost = null, pageTitleNode = null, searchInput = null, searchTimer = null, subviewActive = false, lastRouteView = "", hidden = [], generation = 0, dialogGen = 0, session = "", timer, observer, gridScrollHandler = null, permScope = "", permAllowed = null, permPending = null, ownedScope = "", ownedTmdb = /* @__PURE__ */ new Set(), ownedPending = null;
    const el = (tag, text = "", cls = "") => {
      const n = document.createElement(tag);
      if (text) n.textContent = text;
      if (cls) n.className = cls;
      return n;
    };
    const button = (text, fn, cls = "") => {
      const n = el("button", text, cls);
      n.type = "button";
      n.onclick = fn;
      return n;
    };
    const scope = () => {
      var _a2, _b2;
      const api2 = window.ApiClient;
      return ((_a2 = api2 == null ? void 0 : api2.getCurrentUserId) == null ? void 0 : _a2.call(api2)) ? `${(_b2 = api2.serverId) == null ? void 0 : _b2.call(api2)}:${api2.getCurrentUserId()}` : "";
    };
    function removeNavigation() {
      document.querySelectorAll("[data-rh-link],[data-rh-source]").forEach((n) => n.remove());
    }
    function updatePermission(own, canReq) {
      if (scope() !== own) return;
      permScope = own;
      permAllowed = Boolean(canReq);
      if (!permAllowed) removeNavigation();
      else ensureNavigation(isDiscoverHash());
    }
    function checkPermission(own) {
      if (!own) return;
      if (permScope === own && (permAllowed !== null || permPending)) return;
      permScope = own;
      permPending = api("Status").then((res) => {
        permPending = null;
        updatePermission(own, (res == null ? void 0 : res.canRequest) === true);
      }).catch(() => {
        permPending = null;
        updatePermission(own, false);
      });
    }
    async function api(path, query = {}, body = null) {
      const client = window.ApiClient, own = scope();
      if (!own) throw Error("Sign in to Jellyfin.");
      const result = body ? await client.ajax({ url: client.getUrl("RequestHub/" + path), type: "POST", contentType: "application/json", dataType: "json", data: JSON.stringify(body) }) : await client.getJSON(client.getUrl("RequestHub/" + path, query));
      if (scope() !== own) throw Error("Your account changed.");
      if (typeof (result == null ? void 0 : result.canRequest) === "boolean") updatePermission(own, result.canRequest);
      return result;
    }
    function clearGridScroll() {
      if (gridScrollHandler) {
        window.removeEventListener("scroll", gridScrollHandler, true);
        gridScrollHandler = null;
      }
    }
    function restoreHidden() {
      hidden.forEach((n) => n.removeAttribute("data-rh-hidden"));
      hidden = [];
      document.querySelectorAll("[data-rh-hidden]").forEach((n) => n.removeAttribute("data-rh-hidden"));
    }
    function closeAllOverlays() {
      dialogGen++;
      document.querySelectorAll(".rh-overlay").forEach((n) => n.remove());
    }
    function cleanup() {
      var _a2, _b2;
      generation++;
      clearTimeout(searchTimer);
      clearGridScroll();
      root == null ? void 0 : root.remove();
      root = null;
      mainHost = null;
      pageTitleNode = null;
      searchInput = null;
      subviewActive = false;
      (_a2 = document.documentElement) == null ? void 0 : _a2.removeAttribute("data-rh-active");
      (_b2 = document.documentElement) == null ? void 0 : _b2.removeAttribute("data-rh-subview");
      restoreHidden();
    }
    const STATUS_LABELS = { 2: "Pending", 3: "Processing", 4: "Partly available", 5: "Available", 6: "Unavailable" };
    const STATUS_CLASSES = { 2: "rh-status-pending", 3: "rh-status-processing", 4: "rh-status-partial", 5: "rh-status-available", 6: "rh-status-unavailable" };
    const GENRE_COLORS = {
      28: "801c13,e3968f",
      12: "5c1480,c068eb",
      16: "005580,82c7eb",
      35: "997700,f2d15a",
      80: "002b80,7aa3f5",
      99: "00663d,73e6b8",
      18: "471078,b47ae8",
      10751: "6e8000,d6ed47",
      14: "0f3f7a,78b0f5",
      36: "804000,f0a860",
      27: "262626,ababab",
      10402: "002b80,7aa3f5",
      9648: "520066,d46eed",
      10749: "991f5c,f57ab8",
      878: "2f5266,8bc2e0",
      10770: "8c1919,eb7373",
      53: "005c66,6edee8",
      10752: "731d17,e67f78",
      37: "803c10,e89b68",
      0: "1f2937,9ca3af"
    };
    const GENRE_DEFAULT_BACKDROPS = {
      28: "/wRxLAw4l17LqiFcPLkobriPTZAw.jpg",
      12: "/adkWjKeklbfVIw9y2KKPSCwZl9N.jpg",
      16: "/4fLZUr1e65hKPPVw0R3PmKFKxj1.jpg",
      35: "/cd8YDn7M0lfaHhZdU6MvCDxPalP.jpg",
      80: "/rSPw7tgCH9c6NqICZef4kZjFOQ5.jpg",
      99: "/nKyBbFSooRPTJVqjrDTeD1lF733.jpg",
      18: "/fb5f0f205f7d3a0c2a0400e89e2.jpg",
      10751: "/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",
      14: "/2u7zbn8EudG6kLlBzUYqP8RyFU4.jpg",
      36: "/rSPw7tgCH9c6NqICZef4kZjFOQ5.jpg",
      27: "/bvRnPaai6JLcaeKRZi\u0441\u043F\u04430UX8O.jpg",
      10402: "/dKqa850uvbNSCaQCV4Im1XlzEtQ.jpg",
      9648: "/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
      10749: "/6VmFqApQRyZZzmiGOQq2C92jyvH.jpg",
      878: "/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
      53: "/8ZTVqvKDQ8emSGUEMjsS4yHAwrp.jpg",
      10752: "/ddIkmH3TpR6XSc47jj0BrGK5HQbz.jpg",
      37: "/2oZklIzUbvZXXzIFzv7Hi68d6xf.jpg"
    };
    const STUDIOS = [
      [2, "Disney", "/wdrCwmRnLFJhEoH8GSfymY85KHT.png"],
      [127928, "20th Century Studios", "/h0rjX5vjW5r8yEnUBStFarjcLT4.png"],
      [34, "Sony Pictures", "/GagSvqWlyPdkFHMfQ3pNq6ix9P.png"],
      [174, "Warner Bros. Pictures", "/ky0xOc5OrhzkZ1N6KyUxacfQsCk.png"],
      [33, "Universal", "/8lvHyhjr8oUKOOy2dKXoALWKdp0.png"],
      [4, "Paramount", "/fycMZt242LVjagMByZOLUGbCvv3.png"],
      [3, "Pixar", "/1TjvGVDMYsj6JBxOAkUHpPEwLf7.png"],
      [521, "DreamWorks", "/kP7t6RwGz2AvvTkvnI1uteEwHet.png"],
      [420, "Marvel Studios", "/hUzeosd33nzE5MCNsZxCGEKTXaQ.png"],
      [9993, "DC", "/2Tc1P3Ac8M479naPp1kYT3izLS5.png"],
      [41077, "A24", "/1ZXsGaFPgrgS6ZZGS37AqD5uU12.png"]
    ];
    const NETWORKS = [
      [213, "Netflix", "/wwemzKWzjKYJFfCeiB57q3r4Bcm.png"],
      [2739, "Disney+", "/gJ8VX6JSu3ciXHuC2dDGAo2lvwM.png"],
      [1024, "Prime Video", "/ifhbNuuVnlwYy5oXA5VIb2YR8AZ.png"],
      [2552, "Apple TV+", "/4KAy34EHvRM25Ih8wb82AuGU7zJ.png"],
      [453, "Hulu", "/pqUTCleNUiTLAVlelGxUgWn1ELh.png"],
      [49, "HBO", "/tuomPhY2UtuPTqqFnKMVHvSb724.png"],
      [4353, "Discovery+", "/1D1bS3Dyw4ScYnFWTlBOvJXC3nb.png"],
      [2, "ABC", "/ndAvF4JLsliGreX87jAc9GdjmJY.png"],
      [19, "FOX", "/1DSpHrWyOORkL9N2QHX7Adt31mQ.png"],
      [174, "AMC", "/pmvRmATOCaDykE6JrVoeYxlFHw3.png"],
      [67, "Showtime", "/Allse9kbjiP6ExaQrnSpIhkurEi.png"],
      [318, "Starz", "/8GJjw3HHsAJYwIWKIPBPfqMxlEa.png"],
      [71, "The CW", "/ge9hzeaU7nMtQ4PjkFlc68dGAJ9.png"],
      [6, "NBC", "/o3OedEP0f9mfZr33jz2BfXOUK5.png"],
      [16, "CBS", "/nm8d7P7MJNiBLdgIzUK0gkuEA4r.png"],
      [4330, "Paramount+", "/fi83B1oztoS47xxcemFdPMhIzKMp.png"],
      [4, "BBC One", "/mVn7xESaTNmjBUyUtGNvDQd3CT1.png"],
      [56, "Cartoon Network", "/c5OC6oVCg6QP4eqzW6XIq17CQjI.png"],
      [80, "Adult Swim", "/9AKyspxVzywuaMuZ1Bvilu8sXly.png"],
      [13, "Nickelodeon", "/ikZXxg6GnwpzqiZbRPhJGaZapqB.png"],
      [3353, "Peacock", "/gIAcGTjKKr0KOHL5s4O36roJ8p7.png"]
    ];
    function ensureOwnedLibrary(own) {
      var _a2;
      const client = window.ApiClient, uid = (_a2 = client == null ? void 0 : client.getCurrentUserId) == null ? void 0 : _a2.call(client);
      if (!own || !uid || typeof (client == null ? void 0 : client.getItems) !== "function") return Promise.resolve();
      if (ownedScope === own && (ownedTmdb.size > 0 || ownedPending)) return ownedPending || Promise.resolve();
      ownedScope = own;
      ownedTmdb = /* @__PURE__ */ new Set();
      ownedPending = Promise.resolve(client.getItems(uid, { Recursive: true, IncludeItemTypes: "Movie,Series", Fields: "ProviderIds", Limit: 5e3 })).then((res) => {
        var _a3, _b2;
        ownedPending = null;
        if (scope() !== own) return;
        const next = /* @__PURE__ */ new Set();
        for (const it of (res == null ? void 0 : res.Items) || []) {
          const raw = ((_a3 = it == null ? void 0 : it.ProviderIds) == null ? void 0 : _a3.Tmdb) || ((_b2 = it == null ? void 0 : it.ProviderIds) == null ? void 0 : _b2.tmdb);
          const id = Number(raw);
          if (id > 0 && (it.Type === "Movie" || it.Type === "Series")) next.add(`${it.Type === "Movie" ? "movie" : "tv"}:${id}`);
        }
        ownedTmdb = next;
      }).catch(() => {
        ownedPending = null;
      });
      return ownedPending;
    }
    function isReleased(item, allowOwned = false) {
      if (!["movie", "tv"].includes(item == null ? void 0 : item.type)) return false;
      const includeOwned = allowOwned === true;
      const owned = item.id > 0 && !(item.type === "tv" && Number(item.status) === 4) && ownedTmdb.has(`${item.type}:${Number(item.id)}`);
      if (includeOwned) {
        if (Number(item.status) === 5 || owned) return true;
      } else {
        if (Number(item.status) === 5 || owned) return false;
      }
      if (item.status >= 4) return true;
      if (item.voteCount !== void 0 && Number(item.voteCount) <= 0) return false;
      if (item.releaseDate !== void 0) {
        const d = String(item.releaseDate || "").slice(0, 10);
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
        const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
        if (d > today) return false;
      }
      return true;
    }
    const loadedImages = /* @__PURE__ */ new Set();
    function poster(item) {
      const frame = el("div", "", "rh-poster");
      if (item.poster) {
        try {
          const u = new URL(item.poster);
          if (u.protocol === "https:" && u.hostname === "image.tmdb.org") {
            const img = el("img");
            img.src = u.href;
            img.alt = "";
            img.loading = "lazy";
            img.decoding = "async";
            if (!loadedImages.has(u.href) && !(img.complete && img.naturalWidth > 0)) {
              frame.classList.add("is-loading");
            }
            img.onload = () => {
              loadedImages.add(u.href);
              frame.classList.remove("is-loading");
            };
            img.onerror = () => {
              frame.classList.remove("is-loading");
              img.remove();
            };
            frame.append(img);
          }
        } catch {
        }
      }
      frame.append(el("span", item.type === "tv" ? "Series" : "Movie", "rh-type"));
      if (item.status >= 2) {
        frame.append(el("span", STATUS_LABELS[item.status] || "Requested", `rh-status ${STATUS_CLASSES[item.status] || ""}`.trim()));
      }
      return frame;
    }
    function skeletonCards(count = 8, media = false) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        if (media) {
          const wrap = el("div", "", "rh-media-card rh-skeleton-card");
          wrap.dataset.rhSkeleton = "true";
          wrap.append(el("div", "", "rh-media-frame rh-skeleton-box"));
          frag.append(wrap);
        } else {
          const wrap = el("div", "", "rh-card rh-skeleton-card");
          wrap.dataset.rhSkeleton = "true";
          wrap.append(el("div", "", "rh-poster rh-skeleton-box"), el("div", "", "rh-skeleton-line"));
          frag.append(wrap);
        }
      }
      return frag;
    }
    const RH_TOMATO_CERTIFIED_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="#f5c518" stroke="#c8960c" stroke-width="1.2"/><circle cx="12" cy="13.2" r="6.3" fill="#e53935"/><path d="M12 6.8c-1.4-1.8-3.6-1.9-4.5-1.1 1.6.4 2.5 1.1 3.1 2.1.4-.4.9-.7 1.4-.9.5.2 1 .5 1.4.9.6-1 1.5-1.7 3.1-2.1-.9-.8-3.1-.7-4.5 1.1Z" fill="#2e7d32"/><path d="M12 5.4v2.3" stroke="#1b5e20" stroke-width="1.3" stroke-linecap="round"/></svg>';
    const RH_TOMATO_FRESH_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><circle cx="12" cy="13.5" r="7.8" fill="#e53935"/><path d="M12 6c-1.8-2.2-4.6-2.4-5.8-1.4 2 .5 3.1 1.4 3.9 2.7.5-.5 1.2-.9 1.9-1.1.7.2 1.4.6 1.9 1.1.8-1.3 1.9-2.2 3.9-2.7-1.2-1-4-.8-5.8 1.4Z" fill="#2e7d32"/><path d="M12 4.2v2.8" stroke="#1b5e20" stroke-width="1.5" stroke-linecap="round"/></svg>';
    const RH_TOMATO_ROTTEN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3.5c1.5 2.4 4.1 1.5 5.4 3.2 1.3 1.6.1 3.9 2 5.3 1.7 1.2 1.4 3.8-.5 4.7-1.8.8-2.3 3.2-4.3 3.5-2 .3-3.1-1.7-5-1.4-2 .3-3.3 2.1-4.8.7-1.5-1.4-.2-3.7-1.2-5.4-1-1.7.3-4.1 2.2-4.4 1.9-.3 2.4-2.8 4.1-3.3 1.1-.3 1.6-1.7 2.1-2.9Z" fill="#689f38"/><circle cx="9.8" cy="12.5" r="1.4" fill="#33691e"/><circle cx="14.6" cy="14.2" r="1.1" fill="#33691e"/></svg>';
    const RH_POPCORN_FRESH_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M7.5 10.5h9l-1.3 10H8.8l-1.3-10Z" fill="#e53935"/><path d="M9.6 10.5h1.8l-.4 10H9.9l-.3-10Zm3 0h1.8l-.3 10h-1.1l-.4-10Z" fill="#fff"/><circle cx="8.8" cy="8.5" r="2.3" fill="#ffe082"/><circle cx="12" cy="7.2" r="2.6" fill="#ffca28"/><circle cx="15.2" cy="8.6" r="2.2" fill="#ffe082"/><circle cx="10.4" cy="9.4" r="1.8" fill="#fff8e1"/><circle cx="13.8" cy="9.4" r="1.8" fill="#fff8e1"/></svg>';
    const RH_POPCORN_ROTTEN_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M6 12.5l9.5-3.2 2.4 7.1-9.5 3.2L6 12.5Z" fill="#78909c"/><path d="M8.5 11.7l1.7-.6 2.4 7.1-1.7.6-2.4-7.1Zm3.1-1l1.7-.6 2.4 7.1-1.7.6-2.4-7.1Z" fill="#cfd8dc"/><circle cx="5.2" cy="17.8" r="1.7" fill="#dce775"/><circle cx="8.2" cy="20" r="1.4" fill="#c5e1a5"/><circle cx="18.6" cy="18.6" r="1.5" fill="#dce775"/></svg>';
    function formatRuntime(mins) {
      const total = Number(mins) || 0;
      if (total <= 0) return "";
      const h = Math.floor(total / 60), m = total % 60;
      if (h > 0 && m > 0) return `${h}h ${m}m`;
      if (h > 0) return `${h}h`;
      return `${m}m`;
    }
    function buildMovieRatingsRow(ratings) {
      if (!ratings) return null;
      const critics = Number(ratings.criticsScore) || 0;
      const audience = Number(ratings.audienceScore) || 0;
      if (critics <= 0 && audience <= 0) return null;
      const row = el("div", "", "rh-dialog-ratings");
      row.dataset.rhRatings = "true";
      if (critics > 0) {
        const certified = /certified/i.test(String(ratings.criticsRating || ""));
        const badge = el("span", "", "rh-rt-badge");
        badge.title = certified ? "Rotten Tomatoes Certified Fresh" : critics >= 60 ? "Rotten Tomatoes Fresh" : "Rotten Tomatoes Rotten";
        const icon = el("span", "", "rh-rt-icon");
        icon.innerHTML = certified ? RH_TOMATO_CERTIFIED_SVG : critics >= 60 ? RH_TOMATO_FRESH_SVG : RH_TOMATO_ROTTEN_SVG;
        badge.append(icon, el("strong", `${critics}%`, "rh-rt-score"), el("span", certified ? "Certified Fresh" : "Tomatometer", "rh-rt-label"));
        row.append(badge);
      }
      if (audience > 0) {
        const badge = el("span", "", "rh-rt-badge");
        badge.title = audience >= 60 ? "Rotten Tomatoes Popcornmeter (Fresh)" : "Rotten Tomatoes Popcornmeter (Spilled)";
        const icon = el("span", "", "rh-rt-icon");
        icon.innerHTML = audience >= 60 ? RH_POPCORN_FRESH_SVG : RH_POPCORN_ROTTEN_SVG;
        badge.append(icon, el("strong", `${audience}%`, "rh-rt-score"), el("span", "Popcornmeter", "rh-rt-label"));
        row.append(badge);
      }
      return row;
    }
    async function details(item, triggerEl = null) {
      var _a2, _b2, _c2, _d2;
      const originRect = typeof (triggerEl == null ? void 0 : triggerEl.getBoundingClientRect) === "function" ? triggerEl.getBoundingClientRect() : null;
      const token = ++dialogGen;
      document.querySelectorAll(".rh-overlay").forEach((n) => n.remove());
      const overlay = el("div", "", "rh-overlay"), dialog = el("section", "", "rh-dialog");
      if (originRect && (originRect.width > 0 || originRect.height > 0)) {
        const vw = window.innerWidth || ((_a2 = document.documentElement) == null ? void 0 : _a2.clientWidth) || 1280;
        const vh = window.innerHeight || ((_b2 = document.documentElement) == null ? void 0 : _b2.clientHeight) || 720;
        const dx = Math.round(originRect.left + originRect.width / 2 - vw / 2);
        const dy = Math.round(originRect.top + originRect.height / 2 - vh / 2);
        dialog.style.setProperty("--rh-origin-x", `${dx}px`);
        dialog.style.setProperty("--rh-origin-y", `${dy}px`);
        dialog.classList.add("rh-dialog-from-origin");
      }
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.tabIndex = -1;
      const previous = document.activeElement, close = () => {
        var _a3, _b3, _c3, _d3;
        if (token === dialogGen) dialogGen++;
        overlay.remove();
        if ((_b3 = (_a3 = document.documentElement) == null ? void 0 : _a3.classList) == null ? void 0 : _b3.contains("layout-tv")) (_c3 = previous == null ? void 0 : previous.focus) == null ? void 0 : _c3.call(previous);
        else (_d3 = previous == null ? void 0 : previous.blur) == null ? void 0 : _d3.call(previous);
      };
      overlay.onclick = (e) => {
        if (e.target === overlay) close();
      };
      overlay.onkeydown = (e) => {
        var _a3;
        if (e.key === "Escape" || [10009, 461].includes(e.keyCode)) {
          e.preventDefault();
          e.stopPropagation();
          close();
        }
        if (e.key === "Tab") {
          const controls = [...dialog.querySelectorAll("button,input,select")].filter((n) => !n.disabled), i = controls.indexOf(document.activeElement);
          if (controls.length && (e.shiftKey && i <= 0 || !e.shiftKey && i === controls.length - 1)) {
            e.preventDefault();
            (_a3 = controls[e.shiftKey ? controls.length - 1 : 0]) == null ? void 0 : _a3.focus();
          }
        }
      };
      const topBar = el("div", "", "rh-dialog-top");
      const kicker = el("span", item.type === "tv" ? "Series Request" : "Movie Request", "rh-dialog-kicker");
      const closeBtn = button("", close, "rh-btn rh-btn-ghost rh-dialog-close");
      closeBtn.setAttribute("aria-label", "Close");
      closeBtn.title = "Close";
      closeBtn.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg><span class="rh-sr-only">Close</span>';
      topBar.append(kicker, closeBtn);
      const body = el("div", "", "rh-dialog-body");
      const mediaCol = el("div", "", "rh-dialog-media");
      mediaCol.append(poster(item));
      const infoCol = el("div", "", "rh-dialog-info");
      infoCol.append(el("h2", item.title || "Loading\u2026", "rh-dialog-title"));
      const loadStatus = el("p", "Loading details\u2026", "rh-dialog-status rh-dialog-loading");
      loadStatus.setAttribute("role", "status");
      infoCol.append(loadStatus);
      body.append(mediaCol, infoCol);
      dialog.append(topBar, body);
      overlay.append(dialog);
      (document.body || document.documentElement).append(overlay);
      dialog.focus();
      let data;
      try {
        data = await api("Details", { type: item.type, id: item.id });
      } catch (e) {
        if (token !== dialogGen || !overlay.isConnected) return;
        loadStatus.classList.remove("rh-dialog-loading");
        loadStatus.classList.add("is-error");
        const errMsg = (e == null ? void 0 : e.status) === 403 ? "Could not load this title. Check your Request Hub account mapping." : (e == null ? void 0 : e.status) === 404 ? "This title could not be found in Jellyseerr." : ((_c2 = e == null ? void 0 : e.responseJSON) == null ? void 0 : _c2.error) || "Could not load details for this title right now. Please try again.";
        loadStatus.textContent = errMsg;
        if (root) {
          const st = root.querySelector('[role="status"]');
          if (st) st.textContent = errMsg;
        }
        return;
      }
      if (token !== dialogGen || !overlay.isConnected) return;
      const d = data.item || item;
      const mediaType = d.type || item.type;
      kicker.textContent = mediaType === "tv" ? "Series Request" : "Movie Request";
      mediaCol.replaceChildren(poster(d));
      infoCol.replaceChildren();
      infoCol.append(el("h2", d.title || item.title || "Untitled", "rh-dialog-title"));
      if (mediaType === "movie") {
        const ratingsRow = buildMovieRatingsRow(data.ratings);
        if (ratingsRow) infoCol.append(ratingsRow);
      }
      const metaItems = [];
      const yearStr = String(d.releaseDate || d.year || "").slice(0, 4);
      if (/^\d{4}$/.test(yearStr)) metaItems.push(el("span", yearStr, "rh-meta-item"));
      if (mediaType === "movie") {
        const rtText = formatRuntime(d.runtime);
        if (rtText) metaItems.push(el("span", rtText, "rh-meta-item"));
      } else {
        const seasonTotal = Number(d.numberOfSeasons) || (Array.isArray(data.seasons) ? data.seasons.filter((n) => n > 0).length : 0);
        if (seasonTotal > 0) metaItems.push(el("span", `${seasonTotal} ${seasonTotal === 1 ? "Season" : "Seasons"}`, "rh-meta-item"));
        if (Array.isArray(d.networks) && d.networks.length) metaItems.push(el("span", d.networks.join(", "), "rh-meta-item"));
        if (d.statusText) metaItems.push(el("span", d.statusText, "rh-meta-item"));
      }
      if (d.certification) metaItems.push(el("span", d.certification, "rh-meta-cert"));
      if (Number(d.voteAverage) > 0) metaItems.push(el("span", `\u2605 ${Number(d.voteAverage).toFixed(1)}`, "rh-meta-star"));
      if (metaItems.length) {
        const metaRow = el("div", "", "rh-dialog-meta");
        metaItems.forEach((node, idx) => {
          if (idx > 0) metaRow.append(el("span", "\xB7", "rh-meta-sep"));
          metaRow.append(node);
        });
        infoCol.append(metaRow);
      }
      if (Array.isArray(d.genres) && d.genres.length) {
        const genresRow = el("div", "", "rh-dialog-genres");
        d.genres.slice(0, 4).forEach((g) => genresRow.append(el("span", g, "rh-genre-pill")));
        infoCol.append(genresRow);
      }
      if (mediaType === "movie" && d.tagline) {
        infoCol.append(el("p", d.tagline, "rh-dialog-tagline"));
      }
      infoCol.append(el("p", d.overview || "No synopsis available.", "rh-dialog-overview"));
      const creditLines = [];
      if (mediaType === "movie" && d.director) creditLines.push(["Director", d.director]);
      if (Array.isArray(d.cast) && d.cast.length) creditLines.push(["Starring", d.cast.join(", ")]);
      if (creditLines.length) {
        const creditsBox = el("div", "", "rh-dialog-credits");
        creditLines.forEach(([lbl, val]) => {
          const line = el("div", "", "rh-credit-line");
          line.append(el("span", `${lbl}: `, "rh-credit-label"), el("span", val, "rh-credit-value"));
          creditsBox.append(line);
        });
        infoCol.append(creditsBox);
      }
      const seasons = [];
      let seasonGrid = null;
      let seasonSelectAllBtn = null;
      let seasonClearBtn = null;
      const syncSeasonBoxes = () => {
        if (!seasonGrid) return;
        seasons.length = 0;
        seasonGrid.querySelectorAll('input[type="checkbox"]').forEach((b) => {
          var _a3, _b3, _c3, _d3;
          const num = Number(b.dataset.seasonNumber);
          if (b.checked && !b.disabled && !seasons.includes(num)) seasons.push(num);
          (_b3 = (_a3 = b.closest("label")) == null ? void 0 : _a3.classList) == null ? void 0 : _b3.toggle("is-checked", Boolean(b.checked && !b.disabled));
          (_d3 = (_c3 = b.closest("label")) == null ? void 0 : _c3.classList) == null ? void 0 : _d3.toggle("is-requested", Boolean(b.disabled));
        });
      };
      if (mediaType === "tv") {
        const group = el("fieldset", "", "rh-seasons");
        const legend = el("legend", "Choose seasons to request");
        const quickRow = el("div", "", "rh-season-actions");
        seasonGrid = el("div", "", "rh-season-grid");
        seasonSelectAllBtn = button("Select all", () => {
          seasonGrid.querySelectorAll('input[type="checkbox"]').forEach((b) => {
            if (!b.disabled) b.checked = true;
          });
          syncSeasonBoxes();
        }, "rh-btn rh-btn-xs");
        seasonClearBtn = button("Clear", () => {
          seasonGrid.querySelectorAll('input[type="checkbox"]').forEach((b) => {
            if (!b.disabled) b.checked = false;
          });
          syncSeasonBoxes();
        }, "rh-btn rh-btn-xs");
        quickRow.append(seasonSelectAllBtn, seasonClearBtn);
        group.append(legend, quickRow, seasonGrid);
        (data.seasons || []).forEach((number) => {
          const label = el("label", number === 0 ? "Specials" : `Season ${number}`, "rh-season-chip");
          const box = el("input");
          box.type = "checkbox";
          box.dataset.seasonNumber = String(number);
          box.onchange = () => syncSeasonBoxes();
          label.prepend(box);
          seasonGrid.append(label);
        });
        infoCol.append(group);
      }
      const profiles = Array.isArray(data.profiles) ? data.profiles.filter((p) => p && Number(p.id) > 0 && p.name) : [];
      let profileSelect = null;
      if (profiles.length) {
        const field = el("div", "", "rh-quality-field");
        const selectId = `rh-quality-${mediaType}-${d.id}`;
        const lbl = el("label", "Quality profile", "rh-quality-label");
        lbl.setAttribute("for", selectId);
        profileSelect = el("select", "", "rh-select");
        profileSelect.id = selectId;
        profileSelect.name = "profileId";
        const defaultId = Number(data.defaultProfileId) || Number((_d2 = profiles.find((p) => p.isDefault)) == null ? void 0 : _d2.id) || Number(profiles[0].id);
        let defaultIdx = 0;
        profiles.forEach((p, idx) => {
          const opt = el("option", p.is4k ? `${p.name} (4K)` : p.name);
          opt.value = String(idx);
          if (Number(p.id) === defaultId) {
            opt.selected = true;
            opt.setAttribute("selected", "");
            defaultIdx = idx;
          }
          profileSelect.append(opt);
        });
        try {
          profileSelect.value = String(defaultIdx);
        } catch {
        }
        field.append(lbl, profileSelect);
        infoCol.append(field);
      }
      let currentStatus = Number(d.status || 0);
      let activeRequests = Array.isArray(data.requests) ? data.requests.filter((r) => r && Number(r.id) > 0).map((r) => ({ ...r, seasons: Array.isArray(r.seasons) ? r.seasons.map(Number) : [] })) : [];
      let busyAction = false;
      const status = el("p", "", "rh-dialog-status");
      status.setAttribute("role", "status");
      const actions = el("div", "", "rh-dialog-actions");
      const cancelWrap = el("div", "", "rh-cancel-actions");
      const syncVisibleCards = () => {
        const mediaKey = `${mediaType}:${Number(d.id || item.id)}`;
        document.querySelectorAll(`.rh-card[data-rh-media-key="${mediaKey}"] .rh-poster`).forEach((frame) => {
          var _a3;
          (_a3 = frame.querySelector(".rh-status")) == null ? void 0 : _a3.remove();
          if (currentStatus >= 2) {
            frame.append(el("span", STATUS_LABELS[currentStatus] || "Requested", `rh-status ${STATUS_CLASSES[currentStatus] || ""}`.trim()));
          }
        });
      };
      const syncRequestState = (keepStatusText = false) => {
        var _a3, _b3;
        mediaCol.replaceChildren(poster({ ...d, status: currentStatus }));
        syncVisibleCards();
        const isAvailable = currentStatus === 5;
        const requestedSeasons = /* @__PURE__ */ new Set();
        activeRequests.forEach((r) => (r.seasons || []).forEach((n) => requestedSeasons.add(Number(n))));
        if (seasonGrid) {
          seasonGrid.querySelectorAll('input[type="checkbox"]').forEach((b) => {
            const num = Number(b.dataset.seasonNumber);
            const locked = isAvailable || requestedSeasons.has(num);
            b.disabled = locked || busyAction;
            if (locked) b.checked = true;
          });
          syncSeasonBoxes();
          if (seasonSelectAllBtn) seasonSelectAllBtn.disabled = isAvailable || busyAction;
          if (seasonClearBtn) seasonClearBtn.disabled = isAvailable || busyAction;
        }
        const allSeasonsRequested = mediaType === "tv" && Array.isArray(data.seasons) && data.seasons.length > 0 && data.seasons.every((n) => requestedSeasons.has(Number(n)));
        const isMovieRequested = mediaType === "movie" && !isAvailable && (currentStatus === 2 || currentStatus === 3 || currentStatus === 4 || activeRequests.length > 0);
        const blockConfirm = !data.canRequest || isAvailable || isMovieRequested || allSeasonsRequested || busyAction;
        confirm.disabled = blockConfirm;
        confirm.textContent = isAvailable ? "Already available" : isMovieRequested || allSeasonsRequested ? "Already requested" : "Confirm request";
        if (profileSelect) {
          profileSelect.disabled = blockConfirm;
          if (isMovieRequested && ((_a3 = activeRequests[0]) == null ? void 0 : _a3.profileId)) {
            const idx = profiles.findIndex((p) => Number(p.id) === Number(activeRequests[0].profileId));
            if (idx >= 0) {
              [...profileSelect.querySelectorAll("option")].forEach((opt, i) => {
                opt.selected = i === idx;
                opt.toggleAttribute("selected", i === idx);
              });
              try {
                profileSelect.value = String(idx);
              } catch {
              }
            }
          }
        }
        cancelWrap.replaceChildren();
        const cancellable = !isAvailable && data.canRequest ? activeRequests.filter((r) => r.canCancel !== false && Number(r.id) > 0) : [];
        cancellable.forEach((req) => {
          var _a4;
          const seasonTag = mediaType === "tv" && ((_a4 = req.seasons) == null ? void 0 : _a4.length) ? ` (${req.seasons.map((n) => n === 0 ? "Specials" : `S${n}`).join(", ")})` : "";
          const cancelBtn = button(`Cancel request${seasonTag}`, async () => {
            if (busyAction) return;
            busyAction = true;
            syncRequestState(true);
            status.textContent = "Cancelling request\u2026";
            try {
              await api("Cancel", {}, { requestId: Number(req.id) });
              if (token !== dialogGen || !overlay.isConnected) return;
              const cancelledSeasons = new Set((req.seasons || []).map(Number));
              activeRequests = activeRequests.filter((r) => Number(r.id) !== Number(req.id));
              if (activeRequests.length === 0 && currentStatus !== 5) currentStatus = 0;
              if (seasonGrid && cancelledSeasons.size) {
                seasonGrid.querySelectorAll('input[type="checkbox"]').forEach((b) => {
                  if (cancelledSeasons.has(Number(b.dataset.seasonNumber))) {
                    b.disabled = false;
                    b.checked = false;
                  }
                });
              }
              busyAction = false;
              status.textContent = "Request cancelled. You can submit a new request anytime.";
              syncRequestState(true);
            } catch (e) {
              busyAction = false;
              if (overlay.isConnected) {
                status.textContent = (e == null ? void 0 : e.status) === 403 ? "You do not have permission to cancel this request." : (e == null ? void 0 : e.status) === 404 ? "Request was already cancelled." : "Could not cancel request. Try again later.";
                if ((e == null ? void 0 : e.status) === 404) {
                  activeRequests = activeRequests.filter((r) => Number(r.id) !== Number(req.id));
                  if (activeRequests.length === 0 && currentStatus !== 5) currentStatus = 0;
                }
                syncRequestState(true);
              }
            }
          }, "rh-btn rh-btn-danger");
          cancelBtn.dataset.rhCancelRequest = String(req.id);
          cancelBtn.disabled = busyAction;
          cancelWrap.append(cancelBtn);
        });
        cancelWrap.hidden = !cancellable.length;
        if (!keepStatusText) {
          if (isAvailable) status.textContent = "Already available in Jellyfin.";
          else if (isMovieRequested || allSeasonsRequested) {
            const reqProf = ((_b3 = activeRequests[0]) == null ? void 0 : _b3.profileId) ? profiles.find((p) => Number(p.id) === Number(activeRequests[0].profileId)) : null;
            status.textContent = reqProf ? `Already requested (${reqProf.name}). Cancel to change quality profile.` : "Already requested. Cancel this request to request again.";
          }
        }
      };
      const confirm = button("Confirm request", async () => {
        var _a3;
        if (busyAction) return;
        const submittedSeasons = seasons.slice();
        if (mediaType === "tv" && !submittedSeasons.length) {
          status.textContent = "Select at least one season.";
          return;
        }
        let chosenProfile = null;
        if (profileSelect && profiles.length) {
          chosenProfile = profiles[Number(profileSelect.value)] || profiles[0];
        }
        busyAction = true;
        syncRequestState(true);
        status.textContent = "Submitting request\u2026";
        try {
          const payload = { type: mediaType, id: Number(d.id || item.id), seasons: submittedSeasons };
          if (chosenProfile) {
            payload.profileId = Number(chosenProfile.id);
            if (Number.isFinite(Number(chosenProfile.serverId))) payload.serverId = Number(chosenProfile.serverId);
            payload.is4k = Boolean(chosenProfile.is4k);
          }
          const result = await api("Request", {}, payload);
          if (token !== dialogGen || !overlay.isConnected) return;
          if ((result == null ? void 0 : result.request) && Number(result.request.id) > 0) {
            const created = {
              ...result.request,
              profileId: (_a3 = result.request.profileId) != null ? _a3 : chosenProfile ? Number(chosenProfile.id) : null,
              seasons: Array.isArray(result.request.seasons) && result.request.seasons.length ? result.request.seasons.map(Number) : submittedSeasons,
              canCancel: true
            };
            activeRequests = [...activeRequests.filter((r) => Number(r.id) !== Number(created.id)), created];
          }
          if (currentStatus < 2) currentStatus = 2;
          busyAction = false;
          status.textContent = result.message || "Submitted for approval";
          syncRequestState(true);
        } catch (e) {
          busyAction = false;
          if (overlay.isConnected) {
            status.textContent = (e == null ? void 0 : e.status) === 403 ? "Request denied. Check permissions or quota." : (e == null ? void 0 : e.status) === 409 ? "Already requested." : (e == null ? void 0 : e.status) === 429 ? "Please wait before submitting another request." : "Request failed. Check Jellyseerr availability and try again.";
            syncRequestState(true);
          }
        }
      }, "rh-btn rh-btn-primary");
      actions.append(confirm, cancelWrap);
      infoCol.append(actions, status);
      syncRequestState(false);
      dialog.focus();
    }
    function card(item) {
      const n = button("", () => details(item, n), "rh-card");
      n.dataset.rhMediaKey = `${item.type}:${Number(item.id)}`;
      const meta = el("div", "", "rh-card-body");
      meta.append(el("strong", item.title));
      n.append(poster(item), meta);
      return n;
    }
    function seeMoreCard(title, onOpen) {
      const n = button("", onOpen, "rh-card rh-see-more");
      n.dataset.rhSeeMore = "true";
      n.setAttribute("aria-label", `See more ${title}`);
      const frame = el("div", "", "rh-poster rh-see-more-poster");
      const icon = el("span", "\u2192", "rh-see-more-arrow");
      const label = el("span", "See More", "rh-see-more-title");
      const sub = el("span", title, "rh-see-more-sub");
      frame.append(icon, label, sub);
      const meta = el("div", "", "rh-card-body");
      meta.append(el("strong", `All ${title}`));
      n.append(frame, meta);
      return n;
    }
    function scrollToTop() {
      try {
        window.scrollTo(0, 0);
      } catch {
      }
      if (document.scrollingElement) document.scrollingElement.scrollTop = 0;
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
      document.querySelectorAll(".page:not(.hide),#indexPage,.homePage").forEach((p) => {
        if (p.scrollTop) p.scrollTop = 0;
      });
    }
    function syncHeaderActive() {
      var _a2, _b2, _c2, _d2, _e2, _f, _g, _h;
      hideLeavingSoonNav();
      const active = isDiscoverHash();
      const highlight = active && !subviewActive;
      if (active) {
        if (((_a2 = document.documentElement) == null ? void 0 : _a2.getAttribute("data-rh-active")) !== "true") (_b2 = document.documentElement) == null ? void 0 : _b2.setAttribute("data-rh-active", "true");
        const wantSub = subviewActive ? "true" : "false";
        if (((_c2 = document.documentElement) == null ? void 0 : _c2.getAttribute("data-rh-subview")) !== wantSub) (_d2 = document.documentElement) == null ? void 0 : _d2.setAttribute("data-rh-subview", wantSub);
      } else {
        if ((_e2 = document.documentElement) == null ? void 0 : _e2.hasAttribute("data-rh-active")) (_f = document.documentElement) == null ? void 0 : _f.removeAttribute("data-rh-active");
        if ((_g = document.documentElement) == null ? void 0 : _g.hasAttribute("data-rh-subview")) (_h = document.documentElement) == null ? void 0 : _h.removeAttribute("data-rh-subview");
      }
      document.querySelectorAll("[data-rh-link],[data-rh-source]").forEach((n) => {
        if (highlight) {
          if (n.getAttribute("aria-current") !== "page") n.setAttribute("aria-current", "page");
          if (n.dataset.sleekfinCurrent !== "true") n.dataset.sleekfinCurrent = "true";
        } else {
          if (n.hasAttribute("aria-current")) n.removeAttribute("aria-current");
          if (n.dataset.sleekfinCurrent !== void 0) delete n.dataset.sleekfinCurrent;
        }
      });
      const proxy = document.querySelector("[data-sleekfin-header-proxy]");
      if (proxy && active) {
        proxy.querySelectorAll('[data-sleekfin-header-proxy-item="jellyfin:home"]').forEach((n) => {
          if (n.dataset.sleekfinCurrent !== void 0) delete n.dataset.sleekfinCurrent;
          if (n.hasAttribute("aria-current")) n.removeAttribute("aria-current");
        });
      }
    }
    function returnToOverview(clearSearch = true) {
      if (!root || !mainHost) return;
      clearTimeout(searchTimer);
      generation++;
      clearGridScroll();
      subviewActive = false;
      lastRouteView = "overview";
      if (clearSearch && searchInput) searchInput.value = "";
      if (pageTitleNode) pageTitleNode.textContent = "Discover";
      if (/[?&]rhView=/i.test(location.hash)) {
        try {
          history.replaceState(null, "", "#/home?requesthub=discover");
        } catch {
        }
      }
      scrollToTop();
      syncHeaderActive();
      setTimeout(syncHeaderActive, 50);
      mainHost.replaceChildren();
      home(mainHost);
    }
    async function gridView(host, title, kind, filter = null, query = null) {
      clearGridScroll();
      subviewActive = true;
      if (pageTitleNode) pageTitleNode.textContent = title;
      scrollToTop();
      if (typeof requestAnimationFrame === "function") requestAnimationFrame(scrollToTop);
      syncHeaderActive();
      setTimeout(syncHeaderActive, 50);
      const token = generation;
      const sec = el("section", "", "rh-grid-section");
      const grid = el("div", "", "rh-grid");
      grid.append(skeletonCards(12, false));
      const status = el("p", "", "rh-row-status");
      status.setAttribute("role", "status");
      const footer = el("div", "", "rh-grid-footer");
      footer.hidden = true;
      let page = 0, pages = 1, busy = false;
      const moreBtn = button("Load more", () => loadBatch(), "rh-btn");
      footer.append(moreBtn);
      sec.append(grid, status, footer);
      host.append(sec);
      async function loadBatch() {
        var _a2;
        const realCount = () => grid.querySelectorAll(".rh-card:not(.rh-skeleton-card)").length;
        if (busy || page >= pages || realCount() >= 300) return;
        busy = true;
        moreBtn.disabled = true;
        moreBtn.textContent = "Loading\u2026";
        try {
          let added = 0;
          const frag = document.createDocumentFragment();
          await ensureOwnedLibrary(scope());
          while (page < pages && added < 20 && realCount() + added < 300) {
            const data = await api("Browse", { kind, page: page + 1, ...filter ? { filter } : {}, ...query ? { query } : {} });
            if (token !== generation || !sec.isConnected) return;
            page++;
            pages = data.pages || 1;
            const allowOwned = kind === "search";
            const items = (data.results || []).filter((i) => isReleased(i, allowOwned)).map((i) => {
              if (allowOwned && i.id > 0 && !(i.type === "tv" && Number(i.status) === 4) && ownedTmdb.has(`${i.type}:${Number(i.id)}`) && Number(i.status) !== 5) {
                return { ...i, status: 5 };
              }
              return i;
            });
            items.forEach((i) => {
              frag.append(card(i));
              added++;
            });
            if (!((_a2 = data.results) == null ? void 0 : _a2.length)) break;
          }
          grid.querySelectorAll('[data-rh-skeleton="true"]').forEach((n) => n.remove());
          if (added > 0) grid.append(frag);
          status.textContent = realCount() ? "" : "No released titles found.";
          footer.hidden = page >= pages || realCount() >= 300;
        } catch {
          grid.querySelectorAll('[data-rh-skeleton="true"]').forEach((n) => n.remove());
          if (sec.isConnected) status.textContent = "Could not load titles. Check Request Hub configuration and your account mapping.";
        } finally {
          busy = false;
          if (sec.isConnected) {
            moreBtn.disabled = false;
            moreBtn.textContent = "Load more";
          }
        }
      }
      gridScrollHandler = () => {
        if (!sec.isConnected || token !== generation) {
          clearGridScroll();
          return;
        }
        const rect = footer.getBoundingClientRect();
        if (rect.top < window.innerHeight + 900) loadBatch();
      };
      window.addEventListener("scroll", gridScrollHandler, { passive: true, capture: true });
      await loadBatch();
    }
    function genreImageUrl(g) {
      const pair = GENRE_COLORS[g.id] || GENRE_COLORS[0];
      const path = typeof g.backdrop === "string" && /^\/[A-Za-z0-9_-]+\.(jpg|png|webp)$/i.test(g.backdrop) ? g.backdrop : GENRE_DEFAULT_BACKDROPS[g.id] || "";
      return path ? `https://image.tmdb.org/t/p/w1280_filter(duotone,${pair})${path}` : "";
    }
    function genreCard(g, onOpen) {
      const n = button("", onOpen, "rh-media-card rh-genre-card rh-chip");
      n.setAttribute("aria-label", g.name);
      const pair = (GENRE_COLORS[g.id] || GENRE_COLORS[0]).split(",");
      const frame = el("div", "", "rh-media-frame");
      frame.style.background = `linear-gradient(135deg, #${pair[0]} 0%, #${pair[1] || pair[0]} 100%)`;
      const url = genreImageUrl(g);
      if (url) {
        const img = el("img");
        img.src = url;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.onerror = () => img.remove();
        frame.append(img);
      }
      const shade = el("div", "", "rh-genre-shade");
      const label = el("span", g.name, "rh-genre-label");
      frame.append(shade, label);
      n.append(frame);
      return n;
    }
    function logoCard(name, logoPath, onOpen) {
      const n = button("", onOpen, "rh-media-card rh-logo-card rh-chip");
      n.setAttribute("aria-label", name);
      n.title = name;
      const frame = el("div", "", "rh-media-frame rh-logo-frame");
      const fallback = el("span", name, "rh-logo-fallback rh-sr-only");
      if (typeof logoPath === "string" && /^\/[A-Za-z0-9_-]+\.(jpg|png|webp)$/i.test(logoPath)) {
        const img = el("img");
        img.src = `https://image.tmdb.org/t/p/w780_filter(duotone,ffffff,bababa)${logoPath}`;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        img.onerror = () => {
          img.remove();
          fallback.classList.remove("rh-sr-only");
        };
        frame.append(img);
      } else {
        fallback.classList.remove("rh-sr-only");
      }
      frame.append(fallback);
      n.append(frame);
      return n;
    }
    function snapTrackScroll(track, direction) {
      var _a2;
      const step = Math.max(260, Math.round(track.clientWidth * 0.82));
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (maxScroll <= 0) {
        track.scrollBy({ left: direction * step, behavior: "smooth" });
        return;
      }
      if (direction > 0 && track.scrollLeft >= maxScroll - 4) {
        track.scrollBy({ left: -maxScroll, behavior: "smooth" });
        return;
      }
      if (direction < 0 && track.scrollLeft <= 4) {
        track.scrollBy({ left: maxScroll, behavior: "smooth" });
        return;
      }
      const children = [...track.children];
      const base = typeof ((_a2 = children[0]) == null ? void 0 : _a2.offsetLeft) === "number" ? children[0].offsetLeft : 0;
      const snaps = children.map((c) => typeof c.offsetLeft === "number" ? c.offsetLeft - base : 0);
      if (!snaps.some((x) => x > 0)) {
        track.scrollBy({ left: direction * step, behavior: "smooth" });
        return;
      }
      const current = track.scrollLeft;
      if (direction > 0 && current + step >= maxScroll - 8) {
        track.scrollBy({ left: maxScroll - current, behavior: "smooth" });
        return;
      }
      if (direction < 0 && current - step <= 8) {
        track.scrollBy({ left: -current, behavior: "smooth" });
        return;
      }
      const desired = current + direction * step;
      const candidates = snaps.filter((pos) => direction > 0 ? pos > current + 8 && pos <= maxScroll : pos < current - 8);
      if (!candidates.length) {
        track.scrollBy({ left: direction * step, behavior: "smooth" });
        return;
      }
      let best = candidates[0];
      for (const pos of candidates) {
        if (Math.abs(pos - desired) < Math.abs(best - desired)) best = pos;
      }
      track.scrollBy({ left: best - current, behavior: "smooth" });
    }
    function mediaRail(host, title, cardsPromiseOrArray) {
      const token = generation, row = el("section", "", "rh-row rh-media-row"), head = el("div", "", "rh-row-head"), controls = el("div", "", "rh-row-controls"), track = el("div", "", "rh-track rh-media-track"), status = el("p", "", "rh-row-status");
      status.setAttribute("role", "status");
      const prevBtn = button("\u2039", () => snapTrackScroll(track, -1), "rh-row-arrow");
      prevBtn.setAttribute("aria-label", `Previous ${title}`);
      const nextBtn = button("\u203A", () => snapTrackScroll(track, 1), "rh-row-arrow");
      nextBtn.setAttribute("aria-label", `More ${title}`);
      controls.append(prevBtn, nextBtn);
      const heading = el("h2", title);
      head.append(heading, controls);
      if (!Array.isArray(cardsPromiseOrArray)) track.append(skeletonCards(6, true));
      row.append(head, track, status);
      host.append(row);
      Promise.resolve(cardsPromiseOrArray).then((nodes) => {
        if (token !== generation || !row.isConnected) return;
        track.querySelectorAll('[data-rh-skeleton="true"]').forEach((n) => n.remove());
        if (nodes && nodes.length) {
          const frag = document.createDocumentFragment();
          nodes.forEach((n) => frag.append(n));
          track.append(frag);
          status.textContent = "";
        } else {
          status.textContent = `${title} are unavailable.`;
        }
      }).catch(() => {
        track.querySelectorAll('[data-rh-skeleton="true"]').forEach((n) => n.remove());
        if (row.isConnected) status.textContent = `${title} are unavailable.`;
      });
    }
    async function rail(host, title, kind, filter = null, query = null) {
      const token = generation, row = el("section", "", "rh-row"), head = el("div", "", "rh-row-head"), controls = el("div", "", "rh-row-controls"), track = el("div", "", "rh-track"), status = el("p", "", "rh-row-status");
      status.setAttribute("role", "status");
      track.append(skeletonCards(8, false));
      let page = 0, pages = 1, busy = false;
      const openFullGrid = () => {
        generation++;
        host.replaceChildren();
        gridView(host, title, kind, filter, query);
      };
      const tailCard = seeMoreCard(title, openFullGrid);
      const load = async () => {
        var _a2;
        if (busy || page >= pages || track.querySelectorAll(".rh-card:not(.rh-see-more):not(.rh-skeleton-card)").length >= 20) return;
        busy = true;
        try {
          let added = 0;
          const frag = document.createDocumentFragment();
          await ensureOwnedLibrary(scope());
          while (page < pages && added < 20 && page < 8) {
            const data = await api("Browse", { kind, page: page + 1, ...filter ? { filter } : {}, ...query ? { query } : {} });
            if (token !== generation || !row.isConnected) return;
            page++;
            pages = data.pages || 1;
            const valid = (data.results || []).filter(isReleased);
            for (const i of valid) {
              if (added >= 20) break;
              frag.append(card(i));
              added++;
            }
            if (!((_a2 = data.results) == null ? void 0 : _a2.length)) break;
          }
          track.querySelectorAll('[data-rh-skeleton="true"]').forEach((n) => n.remove());
          if (added > 0) {
            frag.append(tailCard);
            track.replaceChildren(frag);
          }
          const realCards = track.querySelectorAll(".rh-card:not(.rh-see-more):not(.rh-skeleton-card)").length;
          status.textContent = realCards ? "" : "No titles found.";
        } catch {
          track.querySelectorAll('[data-rh-skeleton="true"]').forEach((n) => n.remove());
          if (row.isConnected) status.textContent = "Could not load titles. Check Request Hub configuration and your account mapping.";
        } finally {
          busy = false;
        }
      };
      const prevBtn = button("\u2039", () => snapTrackScroll(track, -1), "rh-row-arrow");
      prevBtn.setAttribute("aria-label", `Previous ${title}`);
      const nextBtn = button("\u203A", () => snapTrackScroll(track, 1), "rh-row-arrow");
      nextBtn.setAttribute("aria-label", `More ${title}`);
      controls.append(prevBtn, nextBtn);
      const heading = el("h2", title);
      heading.onclick = openFullGrid;
      heading.title = `View all ${title}`;
      head.append(heading, controls);
      row.append(head, track, status);
      host.append(row);
      return load();
    }
    async function render() {
      const token = generation, toolbar = el("div", "", "rh-toolbar"), main = el("div", "", "rh-main"), search = el("form", "", "rh-search"), searchIcon = el("span", "", "material-icons search rh-search-icon"), input = el("input");
      mainHost = main;
      searchInput = input;
      searchIcon.setAttribute("aria-hidden", "true");
      input.type = "search";
      input.placeholder = "Search new content";
      input.setAttribute("aria-label", "Search new content");
      input.autocomplete = "off";
      search.append(searchIcon, input);
      const runSearch = () => {
        clearTimeout(searchTimer);
        if (!(root == null ? void 0 : root.isConnected) || !mainHost) return;
        const q2 = input.value.trim();
        if (!q2) {
          if (subviewActive) returnToOverview(false);
          return;
        }
        generation++;
        clearGridScroll();
        main.replaceChildren();
        gridView(main, `Search: "${q2}"`, "search", null, q2);
      };
      input.addEventListener("input", () => {
        clearTimeout(searchTimer);
        if (!input.value.trim()) {
          runSearch();
          return;
        }
        searchTimer = setTimeout(runSearch, 240);
      });
      search.onsubmit = (e) => {
        e.preventDefault();
        runSearch();
      };
      const titleH1 = el("h1", "Discover", "rh-page-title");
      pageTitleNode = titleH1;
      titleH1.onclick = () => {
        if (subviewActive) returnToOverview();
      };
      titleH1.title = "Return to Discover overview";
      const actionsWrap = el("div", "", "rh-toolbar-right");
      actionsWrap.append(search);
      toolbar.append(titleH1, actionsWrap);
      root.append(toolbar, main);
      const q = new URLSearchParams(location.hash.split("?")[1] || ""), rhView = (q.get("rhView") || "").toLowerCase(), type = q.get("mediaType"), id = Number(q.get("mediaId"));
      if (rhView === "movies") {
        lastRouteView = "movies";
        await gridView(main, "Popular Movies", "movies");
      } else if (rhView === "tv" || rhView === "series" || rhView === "shows") {
        lastRouteView = "tv";
        await gridView(main, "Popular Series", "tv");
      } else {
        lastRouteView = "overview";
        await home(main);
      }
      if (token !== generation) return;
      if (["movie", "tv"].includes(type) && id > 0) details({ type, id });
    }
    async function home(main) {
      subviewActive = false;
      if (pageTitleNode) pageTitleNode.textContent = "Discover";
      syncHeaderActive();
      clearGridScroll();
      const token = generation;
      const pTrending = rail(main, "Trending Now", "trending");
      const pMovies = rail(main, "Popular Movies", "movies");
      const pGenres = api("Browse", { kind: "genres" }).then((data) => {
        if (token !== generation) return [];
        return (data.results || []).map((g) => genreCard(g, () => {
          generation++;
          main.replaceChildren();
          gridView(main, g.name, "genre", g.id);
        }));
      }).catch(() => []);
      mediaRail(main, "Movie Genres", pGenres);
      mediaRail(main, "Studios", STUDIOS.map(([id, name, logo]) => logoCard(name, logo, () => {
        generation++;
        main.replaceChildren();
        gridView(main, name, "studio", id);
      })));
      const pSeries = rail(main, "Popular Series", "tv");
      mediaRail(main, "Networks", NETWORKS.map(([id, name, logo]) => logoCard(name, logo, () => {
        generation++;
        main.replaceChildren();
        gridView(main, name, "network", id);
      })));
      await Promise.all([pTrending, pMovies, pGenres, pSeries]);
    }
    function closeMobileDrawers() {
      const backdrop = document.querySelector("[data-sleekfin-header-overflow-backdrop]");
      if (backdrop && !backdrop.hidden && backdrop.getAttribute("aria-hidden") !== "true") {
        try {
          backdrop.click();
        } catch {
        }
      }
      const toggle = document.querySelector('[data-sleekfin-header-overflow-toggle][aria-expanded="true"]');
      if (toggle) {
        try {
          toggle.click();
        } catch {
        }
      }
    }
    function openDiscoverRoute(e) {
      var _a2;
      (_a2 = e == null ? void 0 : e.preventDefault) == null ? void 0 : _a2.call(e);
      closeMobileDrawers();
      scrollToTop();
      if (isDiscoverHash() && (root == null ? void 0 : root.isConnected) && subviewActive) {
        returnToOverview();
        return;
      }
      if (location.hash !== "#/home?requesthub=discover") {
        location.hash = "#/home?requesthub=discover";
      }
      reconcile();
      setTimeout(reconcile, 40);
      setTimeout(reconcile, 150);
    }
    const DISCOVER_COMPASS_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"></polygon></svg>';
    function createDiscoverIconSpan(asSourceIcon = false) {
      const icon = el("span", "", asSourceIcon ? "MuiButton-startIcon rh-compass-icon" : "rh-compass-icon");
      icon.setAttribute("aria-hidden", "true");
      if (asSourceIcon) icon.dataset.sleekfinHeaderSourceIcon = "true";
      icon.innerHTML = DISCOVER_COMPASS_SVG;
      return icon;
    }
    function findVisibleHeaderSourceHost() {
      const modern = document.querySelector("header.MuiAppBar-root");
      if (modern && !modern.classList.contains("hide") && !modern.hidden) {
        let vis = true;
        try {
          vis = getComputedStyle(modern).display !== "none";
        } catch {
        }
        if (vis) {
          const stack = modern.querySelector(".MuiToolbar-root .MuiStack-root");
          if (stack) return stack;
        }
      }
      const legacy = document.querySelector(".skinHeader:not(.hide)");
      if (legacy && !legacy.hidden) {
        let vis = true;
        try {
          vis = getComputedStyle(legacy).display !== "none";
        } catch {
        }
        if (vis) {
          const left = legacy.querySelector(".headerLeft");
          if (left) return left;
        }
      }
      return document.querySelector("header.MuiAppBar-root .MuiToolbar-root .MuiStack-root") || document.querySelector(".skinHeader .headerLeft");
    }
    function upgradeNativeDiscoverIcon(btn) {
      if (!btn) return;
      const legacyIcon = btn.querySelector(".material-icons.explore");
      if (legacyIcon) {
        legacyIcon.className = "rh-compass-icon";
        legacyIcon.innerHTML = DISCOVER_COMPASS_SVG;
      }
    }
    function ensureNavigation(active) {
      var _a2, _b2, _c2, _d2, _e2, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q;
      if (permAllowed !== true) {
        removeNavigation();
        return;
      }
      try {
        const cached = (_b2 = (_a2 = window.sessionStorage) == null ? void 0 : _a2.getItem) == null ? void 0 : _b2.call(_a2, "sleekfin:header-sources:v2");
        if (cached && cached.includes("material-icons explore")) {
          window.sessionStorage.removeItem("sleekfin:header-sources:v2");
        }
      } catch {
      }
      const sourceHost = findVisibleHeaderSourceHost();
      let addedSource = false;
      if (sourceHost) {
        document.querySelectorAll("[data-rh-source]").forEach((n) => {
          if (!sourceHost.contains(n)) n.remove();
        });
        if (!sourceHost.querySelector("[data-rh-source]")) {
          const src = el("button", "", "headerButton headerButtonLeft rh-source-btn");
          src.id = "requesthub-discover-tab";
          src.type = "button";
          src.dataset.rhSource = "true";
          src.dataset.headerLabel = "Discover";
          src.title = "Discover";
          src.setAttribute("aria-label", "Discover");
          const icon = createDiscoverIconSpan(true);
          const label = el("span", "Discover", "emby-button-foreground");
          src.append(icon, label);
          src.onclick = openDiscoverRoute;
          sourceHost.append(src);
          addedSource = true;
        }
      }
      if (addedSource) {
        if ((_d2 = (_c2 = window.SleekFinFeatures) == null ? void 0 : _c2.header) == null ? void 0 : _d2.refresh) {
          try {
            window.SleekFinFeatures.header.refresh();
          } catch {
          }
        }
        if (typeof Event === "function" && ((_f = (_e2 = document.documentElement) == null ? void 0 : _e2.getAttribute) == null ? void 0 : _f.call(_e2, "data-fx-header-managed")) !== "true") {
          try {
            (_g = window.dispatchEvent) == null ? void 0 : _g.call(window, new Event("resize"));
          } catch {
          }
        }
      }
      const proxy = document.querySelector("[data-sleekfin-header-proxy]");
      const overflowDrawer = document.querySelector("[data-sleekfin-header-overflow-drawer]");
      const overflowToggle = (_h = proxy == null ? void 0 : proxy.querySelector) == null ? void 0 : _h.call(proxy, "[data-sleekfin-header-overflow-toggle]");
      const headerManaged = ((_j = (_i = document.documentElement) == null ? void 0 : _i.getAttribute) == null ? void 0 : _j.call(_i, "data-fx-header-managed")) === "true";
      const overflowActive = !headerManaged && Boolean(overflowToggle && overflowToggle.getAttribute("data-sleekfin-header-overflow-hidden") !== "true");
      const isPhoneHeader = !headerManaged && Boolean((_l = (_k = window.matchMedia) == null ? void 0 : _k.call(window, "(max-width: 599px), ((max-width: 899px) and (hover: none) and (pointer: coarse))")) == null ? void 0 : _l.matches);
      const isMobileHeader = Boolean(isPhoneHeader || overflowActive && ((_n = (_m = window.matchMedia) == null ? void 0 : _m.call(window, "(max-width: 899px)")) == null ? void 0 : _n.matches));
      const ensureBeforeCollectionsOrLiveTv = (host, discoverNode, itemsSelector) => {
        if (!host || !discoverNode || discoverNode.parentElement !== host) return;
        const siblings = [...host.querySelectorAll(itemsSelector)];
        const lowerPriority = siblings.find((b) => {
          if (b === discoverNode) return false;
          const k = (b.getAttribute("data-sleekfin-header-proxy-item") || b.getAttribute("data-sleekfin-header-overflow-item") || "").toLowerCase();
          const txt = (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase();
          return k.includes("9d7ad6afe9afa2dab1a2f6e00ad28fa6") || k.includes("164f41b42f7a4221084a13ce51114045") || txt === "collections" || txt === "live tv";
        });
        if (lowerPriority && lowerPriority.parentElement === host) {
          const children = [...host.children];
          if (children.indexOf(discoverNode) > children.indexOf(lowerPriority)) {
            host.insertBefore(discoverNode, lowerPriority);
          }
        }
      };
      if (proxy) {
        document.querySelectorAll("[data-rh-link]").forEach((n) => {
          if (!proxy.contains(n) && !(overflowDrawer && overflowDrawer.contains(n))) n.remove();
        });
        const nativeProxyBtn = [...proxy.querySelectorAll("button[data-sleekfin-header-proxy-item]")].find((b) => {
          const itemKey = b.getAttribute("data-sleekfin-header-proxy-item") || "";
          if (itemKey === "requesthub:discover") return false;
          if (itemKey === "dom:toolbar-discover" || itemKey === "source:v1:96dd680085f8e0120c78fac6efbf540c") return true;
          const lbl = (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase();
          return itemKey.startsWith("source:") && lbl === "discover";
        });
        if (isMobileHeader) {
          proxy.querySelectorAll('button[data-sleekfin-header-proxy-item="requesthub:discover"]').forEach((n) => n.remove());
          if (nativeProxyBtn) {
            upgradeNativeDiscoverIcon(nativeProxyBtn);
            nativeProxyBtn.dataset.rhLink = "true";
            nativeProxyBtn.onclick = openDiscoverRoute;
          }
          if (overflowDrawer) {
            const existingOverflowItems = [...overflowDrawer.querySelectorAll("button[data-sleekfin-header-overflow-item],a[data-sleekfin-header-overflow-item]")];
            const nativeOverflowBtn = existingOverflowItems.find((b) => {
              const k = b.getAttribute("data-sleekfin-header-overflow-item") || "";
              if (k === "requesthub:discover") return false;
              if (k === "dom:toolbar-discover" || k === "source:v1:96dd680085f8e0120c78fac6efbf540c") return true;
              const lbl = (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase();
              return k.startsWith("source:") && lbl === "discover";
            });
            if (nativeOverflowBtn) {
              overflowDrawer.querySelectorAll('[data-sleekfin-header-overflow-item="requesthub:discover"]').forEach((n) => n.remove());
              upgradeNativeDiscoverIcon(nativeOverflowBtn);
              nativeOverflowBtn.dataset.rhLink = "true";
              nativeOverflowBtn.onclick = openDiscoverRoute;
              ensureBeforeCollectionsOrLiveTv(nativeOverflowBtn.parentElement, nativeOverflowBtn, "button[data-sleekfin-header-overflow-item],a[data-sleekfin-header-overflow-item]");
            } else if (existingOverflowItems.length && !overflowDrawer.querySelector('[data-sleekfin-header-overflow-item="requesthub:discover"]')) {
              const listHost = existingOverflowItems[0].parentElement;
              if (listHost) {
                const sample = existingOverflowItems.find((b) => (b.getAttribute("data-sleekfin-header-overflow-item") || "") !== "jellyfin:user-menu") || existingOverflowItems[0];
                const btn = button("", openDiscoverRoute, (sample == null ? void 0 : sample.className) || "rh-nav");
                btn.dataset.rhLink = "true";
                btn.setAttribute("data-sleekfin-header-overflow-item", "requesthub:discover");
                btn.setAttribute("data-sleekfin-header-overflow-full", "true");
                btn.title = "Discover";
                btn.setAttribute("aria-label", "Discover");
                const vis = el("span", "");
                vis.dataset.sleekfinHeaderOverflowVisual = "true";
                const icon = createDiscoverIconSpan(true);
                const label = el("span", "Discover");
                label.dataset.sleekfinHeaderSourceLabel = "true";
                vis.append(icon);
                btn.append(vis, label);
                const collectionsItem = existingOverflowItems.find((b) => /collections/i.test((b.getAttribute("aria-label") || b.textContent || "").trim()));
                const beforeFallback = listHost.querySelector('[data-sleekfin-header-overflow-item^="source:"],[data-fx-overflow-settings],[data-sleekfin-header-overflow-item="jellyfin:search"],[data-sleekfin-header-overflow-item="jellyfin:user-menu"]');
                if (collectionsItem && collectionsItem.parentElement === listHost) {
                  listHost.insertBefore(btn, collectionsItem);
                } else if (beforeFallback && beforeFallback.parentElement === listHost) {
                  listHost.insertBefore(btn, beforeFallback);
                } else {
                  listHost.append(btn);
                }
              }
            }
          }
        } else {
          (_p = (_o = overflowDrawer == null ? void 0 : overflowDrawer.querySelectorAll) == null ? void 0 : _o.call(overflowDrawer, '[data-sleekfin-header-overflow-item="requesthub:discover"]')) == null ? void 0 : _p.forEach((n) => n.remove());
          if (nativeProxyBtn) {
            proxy.querySelectorAll('button[data-sleekfin-header-proxy-item="requesthub:discover"]').forEach((n) => n.remove());
            upgradeNativeDiscoverIcon(nativeProxyBtn);
            nativeProxyBtn.dataset.rhLink = "true";
            nativeProxyBtn.onclick = openDiscoverRoute;
            ensureBeforeCollectionsOrLiveTv(proxy, nativeProxyBtn, "button[data-sleekfin-header-proxy-item]");
          } else if (!proxy.querySelector("[data-rh-link]")) {
            const sampleTab = proxy.querySelector('[data-sleekfin-header-proxy-item="jellyfin:home"],[data-sleekfin-header-proxy-item="jellyfin:movies"]');
            const btn = button("", openDiscoverRoute, "rh-nav");
            btn.dataset.rhLink = "true";
            btn.dataset.sleekfinHeaderProxyItem = "requesthub:discover";
            btn.dataset.sleekfinHeaderZone = "tabs";
            btn.dataset.sleekfinHeaderDisplay = ((_q = sampleTab == null ? void 0 : sampleTab.dataset) == null ? void 0 : _q.sleekfinHeaderDisplay) || "both";
            btn.title = "Discover";
            btn.setAttribute("aria-label", "Discover");
            const vis = el("span", "");
            vis.dataset.sleekfinHeaderSourceVisual = "true";
            const icon = createDiscoverIconSpan(true);
            const label = el("span", "Discover");
            label.dataset.sleekfinHeaderSourceLabel = "true";
            vis.append(icon, label);
            btn.append(vis);
            const collectionsProxy = [...proxy.querySelectorAll("button[data-sleekfin-header-proxy-item]")].find((b) => {
              const k = (b.getAttribute("data-sleekfin-header-proxy-item") || "").toLowerCase();
              const txt = (b.getAttribute("aria-label") || b.textContent || "").trim().toLowerCase();
              return k.includes("9d7ad6afe9afa2dab1a2f6e00ad28fa6") || k.includes("164f41b42f7a4221084a13ce51114045") || txt === "collections" || txt === "live tv";
            });
            const anchor = collectionsProxy || proxy.querySelector('[data-sleekfin-header-separator],[data-sleekfin-header-proxy-item="jellyfin:search"],[data-sleekfin-header-proxy-item="jellyfin:user-menu"],[data-sleekfin-header-overflow-toggle]');
            if (anchor && anchor.parentNode === proxy) proxy.insertBefore(btn, anchor);
            else proxy.append(btn);
          }
        }
      } else {
        const nav = document.querySelector(".headerTabs") || document.querySelector(".userPreferencesPage") || document.querySelector(".skinHeader");
        if (nav && !nav.querySelector("[data-rh-link]")) {
          const link = el("a", "Discover", "rh-nav");
          link.href = "#/home?requesthub=discover";
          link.dataset.rhLink = "true";
          link.onclick = openDiscoverRoute;
          nav.append(link);
        }
      }
      syncHeaderActive();
    }
    function isDiscoverHash() {
      const h = String(location.hash || "");
      return /[?&]requesthub=discover(?:&|$)/i.test(h) && (/^#!?(?:\/)?home(?:\.html)?(?:[?#]|$)/i.test(h) || h.startsWith("?requesthub=discover"));
    }
    function handleRemoteKey(e) {
      var _a2, _b2, _c2, _d2, _e2, _f, _g, _h, _i, _j;
      if (!(root == null ? void 0 : root.isConnected)) return;
      const key = { 37: "ArrowLeft", 38: "ArrowUp", 39: "ArrowRight", 40: "ArrowDown", 13: "Enter", 27: "Escape", 10009: "Escape", 461: "Escape" }[e.keyCode] || e.key;
      const overlay = document.querySelector(".rh-overlay");
      if (overlay) return;
      const target = e.target || document.activeElement;
      if (key === "Escape") {
        if (subviewActive) {
          e.preventDefault();
          e.stopPropagation();
          returnToOverview();
        }
        return;
      }
      if (((_a2 = target == null ? void 0 : target.matches) == null ? void 0 : _a2.call(target, "input,textarea,select")) && !["ArrowDown", "ArrowUp"].includes(key)) return;
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(key)) return;
      if (!root.contains(target) && target !== document.body) return;
      const focusables = [...root.querySelectorAll(".rh-toolbar input,.rh-toolbar button,.rh-back-btn,.rh-card,.rh-chip,.rh-grid-footer button")].filter((n) => !n.disabled && !n.closest("[hidden]"));
      if (!focusables.length) return;
      const current = focusables.includes(target) ? target : null;
      if (!current) {
        if (key === "ArrowDown") {
          e.preventDefault();
          const first = root.querySelector(".rh-card,.rh-chip") || focusables[0];
          (_b2 = first == null ? void 0 : first.focus) == null ? void 0 : _b2.call(first, { preventScroll: true });
          (_c2 = first == null ? void 0 : first.scrollIntoView) == null ? void 0 : _c2.call(first, { block: "nearest", inline: "nearest" });
        }
        return;
      }
      const track = (_d2 = current.closest) == null ? void 0 : _d2.call(current, ".rh-track");
      if (track && (key === "ArrowLeft" || key === "ArrowRight")) {
        const rowCards = [...track.querySelectorAll(".rh-card,.rh-chip")];
        const idx = rowCards.indexOf(current);
        if (idx >= 0) {
          e.preventDefault();
          const next = rowCards[Math.max(0, Math.min(rowCards.length - 1, idx + (key === "ArrowLeft" ? -1 : 1)))];
          (_e2 = next == null ? void 0 : next.focus) == null ? void 0 : _e2.call(next, { preventScroll: true });
          (_f = next == null ? void 0 : next.scrollIntoView) == null ? void 0 : _f.call(next, { block: "nearest", inline: "nearest", behavior: "smooth" });
          return;
        }
      }
      if (typeof current.getBoundingClientRect === "function") {
        const rect = current.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          const cx = (rect.left + rect.right) / 2, cy = (rect.top + rect.bottom) / 2;
          const ranked = focusables.filter((n) => n !== current).map((node) => {
            const r = node.getBoundingClientRect();
            const nx = (r.left + r.right) / 2 - cx, ny = (r.top + r.bottom) / 2 - cy;
            const primary = key === "ArrowLeft" ? -nx : key === "ArrowRight" ? nx : key === "ArrowUp" ? -ny : ny;
            const cross = Math.abs(key === "ArrowLeft" || key === "ArrowRight" ? ny : nx);
            return { node, primary, score: primary + cross * 2.6 };
          }).filter((x) => x.primary > 4).sort((a, b) => a.score - b.score);
          if (ranked.length) {
            e.preventDefault();
            (_h = (_g = ranked[0].node).focus) == null ? void 0 : _h.call(_g, { preventScroll: true });
            (_j = (_i = ranked[0].node).scrollIntoView) == null ? void 0 : _j.call(_i, { block: "nearest", inline: "nearest", behavior: "smooth" });
          }
        }
      }
    }
    function hideLeavingSoonNav() {
      var _a2, _b2;
      try {
        const raw = (_b2 = (_a2 = window.sessionStorage) == null ? void 0 : _a2.getItem) == null ? void 0 : _b2.call(_a2, "sleekfin:header-sources:v2");
        if (raw && /leaving\s+soon/i.test(raw)) {
          const parsed = JSON.parse(raw);
          const keep = (entry) => !/leaving\s+soon/i.test(String((entry == null ? void 0 : entry.caption) || (entry == null ? void 0 : entry.label) || (entry == null ? void 0 : entry.title) || (entry == null ? void 0 : entry.name) || ""));
          if (Array.isArray(parsed)) {
            window.sessionStorage.setItem("sleekfin:header-sources:v2", JSON.stringify(parsed.filter(keep)));
          } else if (parsed && typeof parsed === "object") {
            for (const k of Object.keys(parsed)) {
              if (Array.isArray(parsed[k])) parsed[k] = parsed[k].filter(keep);
            }
            window.sessionStorage.setItem("sleekfin:header-sources:v2", JSON.stringify(parsed));
          }
        }
      } catch {
      }
      let changed = false;
      document.querySelectorAll('[data-sleekfin-header-proxy] button,[data-sleekfin-header-proxy] a,[data-sleekfin-header-overflow-drawer] button,[data-sleekfin-header-overflow-drawer] a,header button,header a,.mainDrawer a,.mainDrawer button,.MuiDrawer-root a,.MuiDrawer-root button,#user-view-overflow-menu a,#user-view-overflow-menu li,#user-view-overflow-menu [role="menuitem"]').forEach((node) => {
        var _a3, _b3, _c2, _d2, _e2, _f, _g;
        const text = (node.getAttribute("aria-label") || node.getAttribute("title") || node.textContent || "").trim();
        if (!/leaving\s+soon/i.test(text)) return;
        if (node.getAttribute("data-fx-leaving-hidden") !== "true") {
          node.setAttribute("data-fx-leaving-hidden", "true");
          changed = true;
        }
        if (node.style && node.style.display !== "none") node.style.display = "none";
        if (!((_a3 = node.closest) == null ? void 0 : _a3.call(node, "[data-sleekfin-header-proxy],[data-sleekfin-header-overflow-drawer]"))) {
          if (!node.hidden) node.hidden = true;
          if (!((_b3 = node.classList) == null ? void 0 : _b3.contains("hide"))) (_d2 = (_c2 = node.classList) == null ? void 0 : _c2.add) == null ? void 0 : _d2.call(_c2, "hide");
          const listItem = (_e2 = node.closest) == null ? void 0 : _e2.call(node, ".MuiDrawer-root .MuiListItem-root");
          if (listItem && listItem.getAttribute("data-fx-leaving-hidden") !== "true") {
            listItem.setAttribute("data-fx-leaving-hidden", "true");
            listItem.hidden = true;
            (_g = (_f = listItem.classList) == null ? void 0 : _f.add) == null ? void 0 : _g.call(_f, "hide");
          }
        }
      });
      if (changed && typeof Event === "function") {
        const fire = () => {
          var _a3;
          try {
            (_a3 = window.dispatchEvent) == null ? void 0 : _a3.call(window, new Event("resize"));
          } catch {
          }
        };
        if (typeof requestAnimationFrame === "function") requestAnimationFrame(fire);
        else setTimeout(fire, 0);
      }
    }
    function reconcile() {
      var _a2, _b2;
      hideLeavingSoonNav();
      const own = scope();
      if (session && own !== session) {
        permScope = "";
        permAllowed = null;
        permPending = null;
        ownedScope = "";
        ownedTmdb = /* @__PURE__ */ new Set();
        ownedPending = null;
        closeAllOverlays();
        cleanup();
      }
      session = own;
      if (!own) {
        permScope = "";
        permAllowed = null;
        permPending = null;
        ownedScope = "";
        ownedTmdb = /* @__PURE__ */ new Set();
        ownedPending = null;
        removeNavigation();
        closeAllOverlays();
        cleanup();
        return;
      }
      checkPermission(own);
      const active = isDiscoverHash();
      ensureNavigation(active);
      if (!active) {
        if (root) cleanup();
        return;
      }
      (_b2 = (_a2 = document.documentElement) == null ? void 0 : _a2.classList) == null ? void 0 : _b2.remove("sleekfin-hero-boot-loading", "sleekfin-hero-loading");
      const candidates = [...document.querySelectorAll("#indexPage,.homePage")];
      const page = candidates.find((n) => !n.closest(".hide,.hidePage,[hidden]")) || candidates[0];
      if (!page) return;
      if ((root == null ? void 0 : root.isConnected) && root.parentNode === page) {
        [...page.children].forEach((n) => {
          if (n !== root && n.dataset.rhHidden !== "true") {
            n.dataset.rhHidden = "true";
            hidden.push(n);
          }
        });
        const q = new URLSearchParams(location.hash.split("?")[1] || ""), rhView = (q.get("rhView") || "").toLowerCase();
        const wantView = rhView === "movies" ? "movies" : rhView === "tv" || rhView === "series" || rhView === "shows" ? "tv" : "overview";
        if (mainHost && wantView !== lastRouteView) {
          lastRouteView = wantView;
          scrollToTop();
          if (wantView === "movies") {
            generation++;
            mainHost.replaceChildren();
            gridView(mainHost, "Popular Movies", "movies");
          } else if (wantView === "tv") {
            generation++;
            mainHost.replaceChildren();
            gridView(mainHost, "Popular Series", "tv");
          } else if (subviewActive) {
            returnToOverview();
          }
        }
        return;
      }
      cleanup();
      scrollToTop();
      root = el("div", "", "rh-root");
      [...page.children].forEach((n) => {
        n.dataset.rhHidden = "true";
        hidden.push(n);
      });
      page.append(root);
      render();
    }
    const css = el("style");
    css.textContent = `
[data-rh-hidden=true]{display:none!important}
[data-fx-leaving-hidden="true"],
html body [data-fx-leaving-hidden="true"],
html.sleekfin-header-mounted body [data-fx-leaving-hidden="true"],
html.sleekfin-header-mounted [data-sleekfin-header-proxy] [data-fx-leaving-hidden="true"],
[data-sleekfin-header-proxy] :is(button,a)[title*="Leaving Soon" i],
[data-sleekfin-header-proxy] :is(button,a)[aria-label*="Leaving Soon" i],
[data-sleekfin-header-overflow-drawer] :is(button,a)[title*="Leaving Soon" i],
[data-sleekfin-header-overflow-drawer] :is(button,a)[aria-label*="Leaving Soon" i]{display:none!important}
.rh-source-btn[data-sleekfin-header-source-hidden="true"]{display:none!important}
.rh-source-btn:not([data-sleekfin-header-source-hidden="true"]){position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;border:0!important;opacity:0!important;pointer-events:none!important}
html[data-rh-active="true"] #indexPage,
html[data-rh-active="true"] #indexPage.homePage.libraryPage,
#indexPage:has(.rh-root),
#indexPage.homePage.libraryPage:has(.rh-root){
 padding-top:0!important;
 margin-top:0!important;
}
html[data-rh-active="true"] header.MuiAppBar-root + div[aria-hidden="true"],
html[data-rh-active="true"] .sleekfin-hero,
html[data-rh-active="true"] .sleekfin-hero-skeleton,
#indexPage:has(.rh-root) .sleekfin-hero,
#indexPage:has(.rh-root) .sleekfin-hero-skeleton{
 display:none!important;
 height:0!important;
 min-height:0!important;
 margin:0!important;
 padding:0!important;
}
html[data-rh-active="true"] [data-sleekfin-header-proxy] > button[data-sleekfin-header-proxy-item="jellyfin:home"],
html[data-rh-active="true"][data-rh-subview="true"] [data-sleekfin-header-proxy] > button[data-rh-link="true"]{
 background:transparent!important;
 color:var(--sleekfin-header-item-text, rgba(255,255,255,0.7))!important;
 box-shadow:none!important;
}
[data-sleekfin-header-proxy] button[data-rh-link="true"] [data-sleekfin-header-source-visual="true"]{
 display:inline-flex!important;
 align-items:center!important;
 justify-content:center!important;
 gap:0.42rem!important;
 line-height:1!important;
 vertical-align:middle!important;
}
[data-sleekfin-header-proxy] button[data-rh-link="true"] [data-sleekfin-header-source-icon="true"]{
 display:inline-flex!important;
 align-items:center!important;
 justify-content:center!important;
 font-size:1.15rem!important;
 width:1.15rem!important;
 height:1.15rem!important;
 line-height:1!important;
 flex-shrink:0!important;
}
[data-sleekfin-header-proxy] button[data-rh-link="true"] [data-sleekfin-header-source-label="true"]{
 display:inline-block!important;
 line-height:1!important;
}
.rh-root,.rh-main,.rh-row,.rh-track,.rh-see-more,.rh-row-status,.rh-grid-section,.rh-grid,.rh-grid-footer{
 overflow-anchor:none;
}
.rh-compass-icon{
 display:inline-flex!important;
 align-items:center!important;
 justify-content:center!important;
 width:18px!important;
 height:18px!important;
 flex:0 0 18px!important;
 line-height:1!important;
}
.rh-compass-icon svg{
 width:18px!important;
 height:18px!important;
 display:block!important;
}
.rh-root{
 padding:calc(var(--sleekfin-header-height, 72px) + 18px) var(--sleekfin-page-gutter, clamp(16px, 4vw, 80px)) 48px;
 color:inherit;
 width:100%;
 clear:both;
 box-sizing:border-box;
 font-family:inherit;
}
.rh-toolbar{
 display:flex;
 flex-wrap:wrap;
 align-items:center;
 justify-content:space-between;
 gap:14px;
 min-height:48px;
 margin:0 0 18px;
 box-sizing:border-box;
}
.rh-page-title{
 font-size:28px;
 line-height:34px;
 font-weight:700;
 margin:0 auto 0 0;
 border-left:3px solid var(--sleekfin-accent, #e50914);
 padding-left:10px;
 color:#fff;
 cursor:pointer;
 user-select:none;
}
.rh-toolbar-right{
 display:flex;
 flex-wrap:wrap;
 align-items:center;
 gap:10px;
}
.rh-search{
 position:relative;
 display:flex;
 align-items:center;
}
.rh-search-icon{
 position:absolute;
 left:14px;
 font-size:1.2rem;
 line-height:1;
 color:rgba(255,255,255,0.45);
 pointer-events:none;
 user-select:none;
}
.rh-search input{
 width:clamp(240px, 26vw, 360px);
 font:inherit;
 font-size:0.92rem;
 color:#fff;
 background:#222;
 border:1px solid #555;
 border-radius:22px;
 padding:10px 16px 10px 40px;
 min-width:0;
}
.rh-search input::placeholder{
 color:rgba(255,255,255,0.48);
}
.rh-search input:focus{
 outline:none;
 border-color:#e50914;
}
.rh-root button:not(.rh-card):not(.rh-media-card):not(.rh-row-arrow),
.rh-overlay button{
 font:inherit;
 font-family:var(--sleekfin-font-family,Inter,"Noto Sans",sans-serif);
 color:var(--sleekfin-text,#f5f5f7);
 background:linear-gradient(180deg,rgba(255,255,255,0.06) 0%,rgba(255,255,255,0.012) 100%),rgba(22,22,24,0.84);
 border:var(--sleekfin-glass-border,1px solid rgba(255,255,255,0.09));
 box-shadow:var(--sleekfin-glass-shadow,inset 0 1px rgba(255,255,255,0.08),0 6px 14px -6px rgba(0,0,0,0.55));
 -webkit-backdrop-filter:var(--sleekfin-glass-filter,blur(18px) saturate(140%));
 backdrop-filter:var(--sleekfin-glass-filter,blur(18px) saturate(140%));
 border-radius:999px;
 min-height:42px;
 padding:0 18px;
 display:inline-flex;
 align-items:center;
 justify-content:center;
 gap:8px;
 font-weight:600;
 font-size:0.875rem;
 letter-spacing:-0.015em;
 cursor:pointer;
 touch-action:manipulation;
 box-sizing:border-box;
 transition:background .18s ease,border-color .18s ease,box-shadow .18s ease,color .18s ease,transform .15s ease;
}
.rh-root button:not(.rh-card):not(.rh-media-card):not(.rh-row-arrow):hover:not(:disabled),
.rh-overlay button:hover:not(:disabled){
 background:linear-gradient(180deg,rgba(255,255,255,0.11) 0%,rgba(255,255,255,0.03) 100%),rgba(36,36,40,0.92);
 border-color:rgba(255,255,255,0.18);
 box-shadow:inset 0 1px rgba(255,255,255,0.14),0 8px 18px -6px rgba(0,0,0,0.55);
 color:#fff;
}
.rh-root button:not(.rh-card):not(.rh-media-card):not(.rh-row-arrow):active:not(:disabled),
.rh-overlay button:active:not(:disabled){
 transform:scale(0.97);
}
.rh-root button:not(.rh-card):not(.rh-media-card):not(.rh-row-arrow):disabled,
.rh-overlay button:disabled{
 opacity:0.48;
 cursor:default;
}
.rh-root button.rh-btn-primary,
.rh-overlay button.rh-btn-primary{
 background:var(--sleekfin-text,#f5f5f7);
 border:1px solid rgba(255,255,255,0.92);
 box-shadow:0 8px 20px -8px rgba(0,0,0,0.62);
 color:#05070a;
 height:42px;
 padding:0 24px;
 font-weight:600;
}
.rh-root button.rh-btn-primary:hover:not(:disabled),
.rh-overlay button.rh-btn-primary:hover:not(:disabled){
 background:#ffffff;
 border-color:#ffffff;
 box-shadow:0 10px 24px -8px rgba(0,0,0,0.72);
 color:#05070a;
}
.rh-root button.rh-btn-primary:disabled,
.rh-overlay button.rh-btn-primary:disabled{
 background:linear-gradient(180deg,rgba(255,255,255,0.04) 0%,rgba(255,255,255,0.01) 100%),rgba(30,31,36,0.78);
 border:1px solid rgba(255,255,255,0.1);
 box-shadow:none;
 color:rgba(255,255,255,0.46);
 opacity:1;
 cursor:not-allowed;
}
.rh-root button.rh-btn-danger,
.rh-overlay button.rh-btn-danger{
 background:linear-gradient(180deg,rgba(220,38,38,0.22) 0%,rgba(220,38,38,0.10) 100%),rgba(22,22,24,0.84);
 border:1px solid rgba(248,113,113,0.34);
 box-shadow:inset 0 1px rgba(255,255,255,0.1),0 6px 14px -6px rgba(0,0,0,0.55);
 color:#fecaca;
 height:42px;
 padding:0 20px;
}
.rh-root button.rh-btn-danger:hover:not(:disabled),
.rh-overlay button.rh-btn-danger:hover:not(:disabled){
 background:linear-gradient(180deg,rgba(220,38,38,0.36) 0%,rgba(220,38,38,0.20) 100%),rgba(32,16,18,0.92);
 border-color:rgba(248,113,113,0.62);
 box-shadow:inset 0 1px rgba(255,255,255,0.14),0 8px 18px -6px rgba(0,0,0,0.6);
 color:#fff;
}
.rh-overlay button.rh-dialog-close{
 width:38px;
 height:38px;
 min-width:38px;
 min-height:38px;
 padding:0;
 border-radius:999px;
 color:rgba(255,255,255,0.78);
}
.rh-overlay button.rh-dialog-close:hover:not(:disabled){
 color:#fff;
}
.rh-root button.rh-btn-xs,
.rh-overlay button.rh-btn-xs{
 min-height:32px;
 height:32px;
 padding:0 13px;
 font-size:0.78rem;
 font-weight:600;
}
.rh-root :is(button,.rh-card,.rh-media-card,.rh-chip,.rh-row-arrow),
.rh-overlay :is(button,select),
.rh-nav{
 -webkit-tap-highlight-color:transparent;
}
html:not(.layout-tv) .rh-root :is(button,.rh-card,.rh-media-card,.rh-chip,.rh-row-arrow):is(:focus,:focus-visible,:active),
html:not(.layout-tv) .rh-nav:is(:focus,:focus-visible,:active){
 outline:none!important;
 box-shadow:none!important;
}
html:not(.layout-tv) .rh-overlay :is(button,select):is(:focus,:focus-visible,:active){
 outline:none!important;
}
html.layout-tv .rh-root :is(button,.rh-card,.rh-media-card):focus-visible,
html.layout-tv .rh-overlay :is(button,select):focus-visible,
html.layout-tv .rh-nav:focus-visible{
 outline:3px solid #fff;
 outline-offset:3px;
 box-shadow:0 0 0 5px rgba(229,9,20,0.5);
}
a.rh-nav{
 color:inherit;
 text-decoration:none;
 padding:8px 14px;
 border-radius:999px;
 display:inline-flex;
 align-items:center;
 gap:6px;
 font-weight:600;
}
a.rh-nav[aria-current=page]{
 background:rgba(255,255,255,0.16);
 color:#fff;
 font-weight:700;
}
.rh-row{margin:0 0 24px;min-width:0}
.rh-row-head{
 display:flex;
 align-items:center;
 gap:10px;
 margin-bottom:14px;
}
.rh-row-head h2,.rh-pill-section h2,.rh-grid-heading{
 border-left:3px solid var(--sleekfin-accent, #e50914);
 padding-left:10px;
 margin:0 auto 0 0;
 font-size:24px;
 line-height:32px;
 font-weight:600;
 color:#fff;
}
.rh-row-head h2{cursor:pointer}
.rh-row-head h2:hover{text-decoration:underline}
.rh-media-row .rh-row-head h2{cursor:default}
.rh-media-row .rh-row-head h2:hover{text-decoration:none}
.rh-row-controls{
 display:flex;
 align-items:center;
 gap:10px;
}
.rh-root button.rh-row-arrow{
 appearance:none;
 font:inherit;
 font-weight:400;
 color:#fff;
 width:34px;
 height:34px;
 min-width:34px;
 min-height:34px;
 padding:0;
 font-size:19px;
 line-height:1;
 border:var(--sleekfin-glass-border,1px solid rgba(255,255,255,0.1));
 background:linear-gradient(180deg,rgba(255,255,255,0.06) 0%,rgba(255,255,255,0.012) 100%),rgba(22,22,24,0.84);
 box-shadow:var(--sleekfin-glass-shadow,inset 0 1px rgba(255,255,255,0.08),0 6px 14px -6px rgba(0,0,0,0.55));
 border-radius:999px;
 display:inline-flex;
 align-items:center;
 justify-content:center;
 cursor:pointer;
 transition:background .16s ease,border-color .16s ease;
}
.rh-root button.rh-row-arrow:hover:not(:disabled){
 background:linear-gradient(180deg,rgba(255,255,255,0.12) 0%,rgba(255,255,255,0.03) 100%),rgba(36,36,40,0.94);
 border-color:rgba(255,255,255,0.2);
}
.rh-root button.rh-row-arrow:disabled{
 opacity:0.28;
 cursor:default;
}
.rh-track{
 display:flex;
 gap:14px;
 overflow-x:auto!important;
 overflow-y:hidden!important;
 padding:4px 3px 14px;
 min-height:calc(clamp(135px, 14vw, 205px) * 1.5 + 43px);
 box-sizing:border-box;
 scrollbar-width:none;
 -ms-overflow-style:none;
 -webkit-overflow-scrolling:touch;
 overscroll-behavior-x:contain;
 overscroll-behavior-y:auto;
 touch-action:pan-x pan-y;
}
.rh-track.rh-media-track{
 min-height:calc(clamp(210px, 18.5vw, 268px) * 0.5 + 16px);
}
.rh-track::-webkit-scrollbar{display:none;width:0;height:0}
.rh-root button.rh-card,
.rh-card{
 appearance:none;
 position:relative;
 display:flex!important;
 flex-direction:column!important;
 align-items:stretch!important;
 justify-content:flex-start!important;
 gap:0!important;
 flex:0 0 clamp(135px, 14vw, 205px);
 width:clamp(135px, 14vw, 205px);
 max-width:clamp(135px, 14vw, 205px);
 text-align:left;
 border:0!important;
 padding:0!important;
 margin:0!important;
 background:transparent!important;
 box-shadow:none!important;
 -webkit-backdrop-filter:none!important;
 backdrop-filter:none!important;
 border-radius:9px!important;
 min-height:0!important;
 min-width:0;
 color:var(--sleekfin-text,#f5f5f7);
 cursor:pointer;
}
.rh-root button.rh-media-card,
.rh-media-card{
 appearance:none;
 position:relative;
 display:block!important;
 flex:0 0 clamp(210px, 18.5vw, 268px);
 width:clamp(210px, 18.5vw, 268px);
 max-width:clamp(210px, 18.5vw, 268px);
 border:0!important;
 padding:0!important;
 margin:0!important;
 background:transparent!important;
 box-shadow:none!important;
 -webkit-backdrop-filter:none!important;
 backdrop-filter:none!important;
 border-radius:12px!important;
 min-height:0!important;
 min-width:0;
 cursor:pointer;
}
.rh-media-frame{
 position:relative;
 width:100%;
 aspect-ratio:2/1;
 border-radius:12px;
 overflow:hidden;
 display:flex;
 align-items:center;
 justify-content:center;
 box-sizing:border-box;
 border:1px solid rgba(255,255,255,0.12);
 transition:transform .16s ease, border-color .16s ease, background .16s ease;
}
.rh-media-card:hover .rh-media-frame{
 transform:scale(1.025);
 border-color:rgba(255,255,255,0.34);
}
.rh-genre-card .rh-media-frame{
 border:2px solid rgba(255,255,255,0.24);
}
.rh-genre-card .rh-media-frame::after{
 content:"";
 position:absolute;
 inset:0;
 border-radius:inherit;
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,0.22);
 pointer-events:none;
 z-index:3;
 transition:box-shadow .16s ease;
}
.rh-genre-card:hover .rh-media-frame{
 border-color:rgba(255,255,255,0.46);
}
.rh-genre-card:hover .rh-media-frame::after{
 box-shadow:inset 0 0 0 1.5px rgba(255,255,255,0.38);
}
.rh-genre-card .rh-media-frame img{
 position:absolute;
 inset:0;
 width:100%;
 height:100%;
 object-fit:cover;
 display:block;
 z-index:0;
}
.rh-genre-shade{
 position:absolute;
 inset:0;
 background:linear-gradient(180deg, rgba(16,17,19,0.18) 0%, rgba(16,17,19,0.52) 100%);
 transition:background .16s ease;
 z-index:1;
}
.rh-genre-card:hover .rh-genre-shade{
 background:linear-gradient(180deg, rgba(16,17,19,0.08) 0%, rgba(16,17,19,0.36) 100%);
}
.rh-genre-label{
 position:relative;
 z-index:2;
 padding:0 14px;
 text-align:center;
 font-size:clamp(1.08rem, 1.35vw, 1.38rem);
 font-weight:800;
 color:#fff;
 text-shadow:0 2px 10px rgba(0,0,0,0.65);
 white-space:nowrap;
 overflow:hidden;
 text-overflow:ellipsis;
 max-width:100%;
}
.rh-logo-frame{
 background:linear-gradient(180deg, rgba(35,38,43,0.55) 0%, rgba(16,17,19,0.96) 100%);
 padding:18px 24px;
}
.rh-logo-card:hover .rh-logo-frame{
 background:linear-gradient(180deg, rgba(50,53,58,0.68) 0%, rgba(22,24,27,0.98) 100%);
}
.rh-logo-frame img{
 position:relative;
 z-index:1;
 max-width:78%;
 max-height:66%;
 width:auto;
 height:auto;
 object-fit:contain;
 display:block;
 filter:drop-shadow(0 2px 8px rgba(0,0,0,0.35));
}
.rh-logo-fallback{
 font-size:1.1rem;
 font-weight:800;
 color:#fff;
 text-align:center;
}
.rh-sr-only{
 position:absolute!important;
 width:1px!important;
 height:1px!important;
 padding:0!important;
 margin:-1px!important;
 overflow:hidden!important;
 clip:rect(0,0,0,0)!important;
 white-space:nowrap!important;
 border:0!important;
}
@keyframes rh-shimmer-wave{0%{transform:translate3d(-100%,0,0)}100%{transform:translate3d(100%,0,0)}}
.rh-poster{
 position:relative;
 width:100%;
 flex:0 0 auto;
 aspect-ratio:2/3;
 background:#101113;
 border-radius:9px;
 overflow:hidden;
}
.rh-poster.is-loading,.rh-skeleton-box,.rh-skeleton-line{
 position:relative;
 overflow:hidden;
 background:#15171c!important;
}
.rh-poster.is-loading::after,.rh-skeleton-box::after,.rh-skeleton-line::after{
 content:"";
 position:absolute;
 inset:0;
 pointer-events:none;
 z-index:1;
 background:linear-gradient(108deg,transparent 18%,rgba(255,255,255,0.04) 36%,rgba(255,255,255,0.11) 50%,rgba(255,255,255,0.04) 64%,transparent 82%);
 transform:translate3d(-100%,0,0);
 will-change:transform;
 animation:rh-shimmer-wave 1.85s cubic-bezier(0.4,0,0.2,1) infinite;
}
.rh-poster img{
 height:100%;
 width:100%;
 object-fit:cover;
 display:block;
 transition:opacity .18s ease;
}
.rh-poster.is-loading img,.rh-poster.is-loading .rh-type,.rh-poster.is-loading .rh-status{
 opacity:0;
}
.rh-skeleton-card{
 pointer-events:none;
}
.rh-skeleton-line{
 width:70%;
 height:14px;
 border-radius:4px;
 margin:8px 2px 0;
}
.rh-see-more-poster{
 display:flex;
 flex-direction:column;
 align-items:center;
 justify-content:center;
 gap:10px;
 padding:16px;
 box-sizing:border-box;
 text-align:center;
 background:linear-gradient(155deg, rgba(229,9,20,0.22) 0%, rgba(22,24,27,0.95) 100%);
 border:1px solid rgba(255,255,255,0.14);
 transition:background .15s ease, border-color .15s ease;
}
.rh-see-more:hover .rh-see-more-poster{
 background:linear-gradient(155deg, rgba(229,9,20,0.36) 0%, rgba(30,33,38,0.98) 100%);
 border-color:#e50914;
}
.rh-see-more-arrow{
 width:48px;
 height:48px;
 border-radius:50%;
 display:grid;
 place-items:center;
 font-size:24px;
 font-weight:700;
 background:rgba(229,9,20,0.85);
 color:#fff;
}
.rh-see-more-title{
 font-size:1rem;
 font-weight:800;
 color:#fff;
}
.rh-see-more-sub{
 font-size:0.8rem;
 color:rgba(255,255,255,0.68);
}
.rh-type,.rh-status{
 position:absolute;
 left:8px;
 border-radius:999px;
 padding:3px 9px;
 font-size:11px;
 font-weight:700;
 letter-spacing:0.03em;
 backdrop-filter:blur(8px);
 box-shadow:0 4px 10px rgba(0,0,0,0.45);
}
.rh-type{
 top:8px;
 background:rgba(22,22,24,0.84);
 border:1px solid rgba(255,255,255,0.16);
 color:#e5e7eb;
}
.rh-status{
 bottom:8px;
 background:rgba(22,101,52,0.92);
 border:1px solid rgba(74,222,128,0.35);
 color:#ecfdf5;
}
.rh-status-pending,.rh-status-processing{
 background:rgba(161,98,7,0.92);
 border-color:rgba(250,204,21,0.4);
 color:#fef9c3;
}
.rh-status-unavailable{
 background:rgba(153,27,27,0.92);
 border-color:rgba(248,113,113,0.4);
 color:#fee2e2;
}
.rh-card-body{padding:8px 2px 0;width:100%;min-width:0;box-sizing:border-box}
.rh-card strong{
 display:block;
 font-size:14px;
 font-weight:700;
 color:inherit;
 white-space:nowrap;
 overflow:hidden;
 text-overflow:ellipsis;
}
.rh-card:hover strong{
 color:#fff;
 text-decoration:underline;
}
.rh-row-status{
 margin:6px 0 0;
 font-size:0.88rem;
 color:#ccc;
}
.rh-row-status:empty{display:none}
.rh-grid-section{margin-bottom:36px}
.rh-grid-head{
 display:flex;
 flex-wrap:wrap;
 align-items:center;
 gap:14px;
 margin-bottom:20px;
}
.rh-grid{
 display:grid;
 grid-template-columns:repeat(auto-fill, minmax(clamp(135px, 13vw, 195px), 1fr));
 gap:22px 16px;
}
.rh-root .rh-grid button.rh-card,
.rh-grid .rh-card{
 width:100%;
 max-width:none;
 flex:none;
}
.rh-grid-footer{
 text-align:center;
 padding:28px 0 12px;
}
.rh-filter-sections{
 display:grid;
 grid-template-columns:repeat(auto-fit,minmax(280px,1fr));
 gap:20px;
 margin:12px 0 26px;
}
.rh-pill-section{
 background:rgba(22,22,24,0.82);
 border:1px solid rgba(255,255,255,0.09);
 border-radius:12px;
 padding:18px 20px;
}
.rh-pills{
 display:flex;
 flex-wrap:wrap;
 gap:8px;
 margin-top:14px;
}
.rh-root button.rh-chip{
 min-height:38px;
 padding:7px 15px;
 font-size:0.86rem;
 background:#242429;
 border:1px solid #4a4a52;
}
.rh-root button.rh-chip:hover{
 background:rgba(229,9,20,0.22);
 border-color:#e50914;
 color:#fff;
}
@keyframes rh-overlay-in{
 from{opacity:0}
 to{opacity:1}
}
@keyframes rh-dialog-in{
 from{opacity:0;transform:translate3d(var(--rh-origin-x,0px),var(--rh-origin-y,14px),0) scale(0.965)}
 to{opacity:1;transform:translate3d(0,0,0) scale(1)}
}
@keyframes rh-dialog-from-origin{
 from{opacity:0;transform:translate3d(var(--rh-origin-x,0px),var(--rh-origin-y,18px),0) scale(0.24)}
 to{opacity:1;transform:translate3d(0,0,0) scale(1)}
}
.rh-overlay{
 position:fixed;
 inset:0;
 background:rgba(6,7,10,0.74);
 backdrop-filter:blur(10px);
 -webkit-backdrop-filter:blur(10px);
 z-index:100002;
 display:grid;
 place-items:center;
 padding:20px;
 animation:rh-overlay-in 190ms cubic-bezier(0.22,1,0.36,1) both;
}
.rh-dialog{
 background:linear-gradient(180deg,rgba(255,255,255,0.055) 0%,rgba(255,255,255,0.012) 100%),var(--sleekfin-surface,#101113);
 backdrop-filter:var(--sleekfin-glass-filter,blur(18px) saturate(140%));
 -webkit-backdrop-filter:var(--sleekfin-glass-filter,blur(18px) saturate(140%));
 color:var(--sleekfin-text,#f5f5f7);
 font-family:var(--sleekfin-font-family,Inter,"Noto Sans",sans-serif);
 max-width:760px;
 width:min(92vw,760px);
 max-height:88vh;
 overflow:auto;
 padding:22px 26px 26px;
 border-radius:20px;
 border:1px solid rgba(255,255,255,0.09);
 box-shadow:inset 0 1px rgba(255,255,255,0.08),0 28px 80px rgba(0,0,0,0.68);
 box-sizing:border-box;
 animation:rh-dialog-in 240ms cubic-bezier(0.22,1,0.36,1) both;
}
.rh-dialog.rh-dialog-from-origin{
 animation:rh-dialog-from-origin 260ms cubic-bezier(0.22,1,0.36,1) both;
}
@media(prefers-reduced-motion:reduce){
 .rh-overlay,.rh-dialog,.rh-poster.is-loading::after,.rh-skeleton-box::after,.rh-skeleton-line::after{animation:none}
}
.rh-dialog-top{
 display:flex;
 align-items:center;
 justify-content:space-between;
 gap:12px;
 margin-bottom:18px;
}
.rh-dialog-kicker{
 font-size:0.75rem;
 font-weight:700;
 text-transform:uppercase;
 letter-spacing:0.1em;
 color:rgba(255,255,255,0.74);
 border-left:3px solid var(--sleekfin-accent,#dc2626);
 padding-left:9px;
 line-height:1.25;
}
.rh-dialog-body{
 display:grid;
 grid-template-columns:196px minmax(0,1fr);
 gap:24px;
 align-items:start;
}
.rh-dialog .rh-poster{
 width:100%;
 border-radius:12px;
 border:1px solid rgba(255,255,255,0.1);
 box-shadow:0 14px 34px rgba(0,0,0,0.52);
}
.rh-dialog-title{
 margin:0 0 8px;
 font-size:1.6rem;
 font-weight:700;
 letter-spacing:-0.02em;
 line-height:1.18;
 color:#fff;
}
.rh-dialog-meta{
 display:flex;
 flex-wrap:wrap;
 align-items:center;
 gap:7px;
 font-size:0.86rem;
 color:rgba(255,255,255,0.7);
 margin-bottom:11px;
}
.rh-meta-sep{
 color:rgba(255,255,255,0.32);
 user-select:none;
}
.rh-meta-cert{
 display:inline-flex;
 align-items:center;
 padding:1px 7px;
 border-radius:6px;
 background:rgba(255,255,255,0.05);
 border:1px solid rgba(255,255,255,0.18);
 font-size:0.73rem;
 font-weight:600;
 color:rgba(255,255,255,0.88);
 line-height:1.4;
}
.rh-meta-star{
 color:#fbbf24;
 font-weight:700;
}
.rh-dialog-ratings{
 display:flex;
 flex-wrap:wrap;
 align-items:center;
 gap:10px;
 margin:2px 0 12px;
}
.rh-rt-badge{
 display:inline-flex;
 align-items:center;
 gap:6px;
 padding:5px 11px;
 border-radius:999px;
 background:linear-gradient(180deg,rgba(255,255,255,0.055) 0%,rgba(255,255,255,0.015) 100%),rgba(22,22,24,0.78);
 border:1px solid rgba(255,255,255,0.09);
 box-shadow:inset 0 1px rgba(255,255,255,0.07);
 font-size:0.85rem;
 font-variant-numeric:tabular-nums;
}
.rh-rt-icon{
 display:inline-flex;
 align-items:center;
 justify-content:center;
 width:16px;
 height:16px;
 flex-shrink:0;
}
.rh-rt-score{
 font-weight:700;
 color:#fff;
}
.rh-rt-label{
 font-size:0.74rem;
 color:rgba(255,255,255,0.58);
}
.rh-dialog-genres{
 display:flex;
 flex-wrap:wrap;
 gap:6px;
 margin:0 0 12px;
}
.rh-genre-pill{
 padding:3px 10px;
 border-radius:999px;
 background:rgba(255,255,255,0.055);
 border:1px solid rgba(255,255,255,0.1);
 font-size:0.76rem;
 font-weight:500;
 color:rgba(255,255,255,0.8);
}
.rh-dialog-tagline{
 margin:0 0 9px;
 font-style:italic;
 font-size:0.88rem;
 color:rgba(255,255,255,0.58);
}
.rh-dialog-overview{
 margin:0 0 14px;
 line-height:1.55;
 color:rgba(255,255,255,0.82);
 font-size:0.92rem;
}
.rh-dialog-credits{
 display:flex;
 flex-direction:column;
 gap:4px;
 margin:0 0 16px;
 font-size:0.83rem;
 line-height:1.45;
}
.rh-credit-label{
 color:rgba(255,255,255,0.48);
 font-weight:600;
}
.rh-credit-value{
 color:rgba(255,255,255,0.86);
}
.rh-quality-field{
 display:flex;
 flex-direction:column;
 gap:6px;
 margin:0 0 18px;
}
.rh-quality-label{
 font-size:0.8rem;
 font-weight:600;
 letter-spacing:0.01em;
 color:rgba(255,255,255,0.76);
}
.rh-select{
 appearance:none;
 -webkit-appearance:none;
 width:100%;
 max-width:340px;
 font:inherit;
 font-size:0.88rem;
 font-weight:500;
 color:var(--sleekfin-text,#f5f5f7);
 background-color:rgba(22,22,24,0.86);
 background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.72)' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E"),linear-gradient(180deg,rgba(255,255,255,0.055) 0%,rgba(255,255,255,0.012) 100%);
 background-repeat:no-repeat,no-repeat;
 background-position:right 12px center,0 0;
 background-size:15px 15px,100% 100%;
 border:1px solid rgba(255,255,255,0.1);
 box-shadow:inset 0 1px rgba(255,255,255,0.08),0 6px 14px -6px rgba(0,0,0,0.45);
 border-radius:12px;
 padding:10px 36px 10px 14px;
 box-sizing:border-box;
 cursor:pointer;
 transition:background-color .18s ease,border-color .18s ease,box-shadow .18s ease;
}
.rh-select:hover:not(:disabled){
 background-color:rgba(34,34,38,0.92);
 border-color:rgba(255,255,255,0.18);
}
.rh-select:focus{
 outline:none;
 border-color:rgba(255,255,255,0.28);
 box-shadow:inset 0 1px rgba(255,255,255,0.12),0 0 0 2px rgba(220,38,38,0.35);
}
.rh-select:disabled{
 opacity:0.5;
 cursor:not-allowed;
}
.rh-select option{
 background:#16171a;
 color:#f5f5f7;
}
.rh-dialog-loading{
 color:rgba(255,255,255,0.65);
}
.rh-seasons{
 border:1px solid rgba(255,255,255,0.08);
 border-radius:14px;
 padding:14px 16px;
 margin:0 0 18px;
 background:rgba(255,255,255,0.025);
 box-shadow:inset 0 1px rgba(255,255,255,0.04);
}
.rh-seasons legend{
 padding:0 8px;
 font-weight:600;
 font-size:0.84rem;
 color:rgba(255,255,255,0.88);
}
.rh-season-actions{
 display:flex;
 gap:8px;
 margin-bottom:10px;
}
.rh-season-grid{
 display:flex;
 flex-wrap:wrap;
 gap:8px;
}
.rh-season-chip{
 display:inline-flex;
 align-items:center;
 gap:8px;
 padding:7px 13px;
 border-radius:999px;
 background:linear-gradient(180deg,rgba(255,255,255,0.055) 0%,rgba(255,255,255,0.012) 100%),rgba(22,22,24,0.82);
 border:1px solid rgba(255,255,255,0.09);
 box-shadow:inset 0 1px rgba(255,255,255,0.07);
 font-size:0.83rem;
 font-weight:600;
 color:rgba(255,255,255,0.84);
 cursor:pointer;
 user-select:none;
 transition:background .16s ease,border-color .16s ease,color .16s ease;
}
.rh-season-chip:hover:not(.is-requested){
 border-color:rgba(255,255,255,0.2);
 color:#fff;
}
.rh-season-chip input[type="checkbox"]{
 accent-color:var(--sleekfin-accent,#dc2626);
}
.rh-season-chip.is-checked{
 background:linear-gradient(180deg,rgba(220,38,38,0.24) 0%,rgba(220,38,38,0.12) 100%),rgba(22,22,24,0.88);
 border-color:rgba(220,38,38,0.75);
 color:#fff;
}
.rh-season-chip.is-requested{
 opacity:0.52;
 cursor:default;
}
.rh-dialog-actions{
 display:flex;
 flex-wrap:wrap;
 align-items:center;
 gap:10px;
}
.rh-cancel-actions{
 display:inline-flex;
 flex-wrap:wrap;
 align-items:center;
 gap:8px;
}
.rh-cancel-actions[hidden]{display:none}
.rh-dialog-status{
 margin:12px 0 0;
 font-size:0.86rem;
 font-weight:500;
 color:rgba(255,255,255,0.72);
 line-height:1.45;
}
.rh-dialog-status.is-error{
 color:#fca5a5;
}
.rh-dialog-status:empty{display:none}
@supports not (aspect-ratio:2/3){
 .rh-poster{height:0;padding-bottom:150%}
 .rh-poster img{position:absolute;top:0;left:0}
}
@media(max-width:599px),((max-width:899px) and (hover:none) and (pointer:coarse)){
 .rh-root{
  padding:calc(24px + env(safe-area-inset-top, 0px)) 14px calc(100px + env(safe-area-inset-bottom, 0px));
  max-width:100vw;
  overflow-x:hidden;
 }
}
@media(max-width:599px),((max-width:768px) and (hover:none) and (pointer:coarse)){
 .rh-page-title{font-size:22px;line-height:28px}
 .rh-row{margin-bottom:20px}
 .rh-row-head{margin-bottom:10px}
 .rh-row-head h2,.rh-pill-section h2,.rh-grid-heading{font-size:18.5px;line-height:25px}
 .rh-track{gap:10px;padding:2px 2px 10px;min-height:calc(clamp(98px, 28vw, 136px) * 1.5 + 36px)}
 .rh-track.rh-media-track{min-height:calc(clamp(144px, 42vw, 196px) * 0.5 + 14px)}
 .rh-root button.rh-card,.rh-card{flex:0 0 clamp(98px, 28vw, 136px);width:clamp(98px, 28vw, 136px);max-width:clamp(98px, 28vw, 136px)}
 .rh-card strong{font-size:12.5px}
 .rh-type,.rh-status{font-size:10px;padding:2px 7px;left:6px}
 .rh-see-more-arrow{width:38px;height:38px;font-size:19px}
 .rh-see-more-title{font-size:0.88rem}
 .rh-see-more-sub{font-size:0.72rem}
 .rh-root button.rh-media-card,.rh-media-card{flex:0 0 clamp(144px, 42vw, 196px);width:clamp(144px, 42vw, 196px);max-width:clamp(144px, 42vw, 196px)}
 .rh-genre-label{font-size:0.95rem;padding:0 10px}
 .rh-logo-frame{padding:12px 16px}
 .rh-grid{grid-template-columns:repeat(3, minmax(0, 1fr));gap:14px 10px}
 .rh-toolbar-right,.rh-search{width:100%}
 .rh-search input{width:100%;box-sizing:border-box}
 .rh-dialog{padding:18px 16px 22px}
 .rh-dialog-body{grid-template-columns:1fr;gap:16px}
 .rh-dialog .rh-poster{max-width:140px}
}
`;
    document.head.append(css);
    observer = new MutationObserver((records) => {
      if (records.some((r) => {
        var _a2, _b2;
        return r.type === "childList" && ((_b2 = (_a2 = r.target) == null ? void 0 : _a2.closest) == null ? void 0 : _b2.call(_a2, "[data-sleekfin-header-proxy],[data-sleekfin-header-overflow-drawer],header,.skinHeader,.MuiDrawer-root,#user-view-overflow-menu"));
      })) {
        hideLeavingSoonNav();
        if (permAllowed === true && !records.every((r) => [...r.addedNodes, ...r.removedNodes].every((n) => {
          var _a2;
          return ((_a2 = n == null ? void 0 : n.dataset) == null ? void 0 : _a2.rhLink) === "true";
        }))) {
          ensureNavigation(isDiscoverHash());
        }
      }
      if (records.some((r) => {
        var _a2, _b2;
        return !((_b2 = (_a2 = r.target) == null ? void 0 : _a2.closest) == null ? void 0 : _b2.call(_a2, ".rh-root,.rh-overlay,[data-rh-link],[data-rh-source],[data-sleekfin-header-proxy],[data-sleekfin-header-overflow-drawer],.skinHeader,header.MuiAppBar-root,.fx-discovery,.fx-dialog,.fx-inline-studio,#searchPage,.MuiPopover-root,.sleekfin-popup-layer,.sleekfin-menu-popup,.sleekfin-details-dropdown-menu"));
      })) {
        clearTimeout(timer);
        timer = setTimeout(reconcile, 120);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden"] });
    const onWindowResize = () => {
      if (permAllowed === true) ensureNavigation(isDiscoverHash());
    };
    window.addEventListener("hashchange", reconcile);
    window.addEventListener("popstate", reconcile);
    window.addEventListener("resize", onWindowResize);
    window.addEventListener("sleekfin:header-catalog-changed", hideLeavingSoonNav);
    (_c = document.addEventListener) == null ? void 0 : _c.call(document, "viewshow", reconcile);
    (_d = document.addEventListener) == null ? void 0 : _d.call(document, "pageshow", reconcile);
    (_e = document.addEventListener) == null ? void 0 : _e.call(document, "keydown", handleRemoteKey, true);
    const heartbeat = setInterval(reconcile, 3e3);
    window.JellyfinRequestHub = {
      openDetails(item, triggerEl = null) {
        if (!item || !["movie", "tv"].includes(item.type) || !(Number(item.id) > 0)) return false;
        details({
          id: Number(item.id),
          type: item.type,
          title: item.title || "",
          overview: item.overview || "",
          poster: item.poster || "",
          releaseDate: item.releaseDate || "",
          status: Number(item.status || 0)
        }, triggerEl);
        return true;
      },
      stop() {
        var _a2, _b2, _c2;
        closeAllOverlays();
        cleanup();
        observer.disconnect();
        clearTimeout(timer);
        clearInterval(heartbeat);
        window.removeEventListener("hashchange", reconcile);
        window.removeEventListener("popstate", reconcile);
        window.removeEventListener("resize", onWindowResize);
        window.removeEventListener("sleekfin:header-catalog-changed", hideLeavingSoonNav);
        (_a2 = document.removeEventListener) == null ? void 0 : _a2.call(document, "viewshow", reconcile);
        (_b2 = document.removeEventListener) == null ? void 0 : _b2.call(document, "pageshow", reconcile);
        (_c2 = document.removeEventListener) == null ? void 0 : _c2.call(document, "keydown", handleRemoteKey, true);
        document.querySelectorAll("[data-rh-link],[data-rh-source]").forEach((n) => n.remove());
        css.remove();
      }
    };
    reconcile();
  })();
})();
