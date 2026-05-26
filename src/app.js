// ============================================================
// Myanmar 2D / 3D — Single Page App
// ============================================================
import { MM_DATA } from "./data.js";

let view;
let appTitle;

const state = {
  route: "home",
  filterDate: "",
  filterSession: "all",
  calMonth: new Date(2019, 3, 1), // April 2019
  settings: load("mm2d.settings", {
    dark: false,
    notifications: true,
    language: "EN", // EN or MM
    soundOnUpdate: true,
  }),
};

// ============================================================
// Router
// ============================================================
function navigate(route) {
  state.route = route;
  render();
  // update bottom nav
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.route === route);
  });
  // update header title
  appTitle.textContent = ROUTE_TITLES[route] || "Myanmar 2D";
  window.scrollTo({ top: 0, behavior: "instant" });
}

const ROUTE_TITLES = {
  home: "Myanmar 2D",
  history: "2D History",
  chart: "Statistics",
  threed: "Myanmar 3D",
  live: "Live Result",
  calendar: "Calendar",
  more: "More",
  settings: "Settings",
  about: "About",
  notifications: "Notifications",
  search: "Search",
  community: "Community",
};

// ============================================================
// Renderer
// ============================================================
function render() {
  switch (state.route) {
    case "home":          return renderHome();
    case "history":       return renderHistory();
    case "chart":         return renderChart();
    case "threed":        return renderThreeD();
    case "live":          return renderLive();
    case "calendar":      return renderCalendar();
    case "more":          return renderMore();
    case "settings":      return renderSettings();
    case "about":         return renderAbout();
    case "notifications": return renderNotifications();
    case "search":        return renderSearch();
    case "community":     return renderCommunity();
    default:              return renderHome();
  }
}

// ============================================================
// HOME — matches the reference screenshot
// ============================================================
function renderHome() {
  const { latest, sessions, prelim } = MM_DATA;
  view.innerHTML = `
    <section class="big-number">
      <div class="num">${latest.number}</div>
      <div class="updated">Updated: ${latest.updated}</div>
    </section>

    <div class="results-stack">
      ${sessions.map(resultCard).join("")}
    </div>

    <div class="section-title">
      Pre-result (Modern / Internet)
      <small>Today</small>
    </div>
    ${prelim.map(miCard).join("")}

    <div class="section-title">Quick Actions <small></small></div>
    <div class="menu-list">
      ${menuItem("🔔", "Notifications", "notifications")}
      ${menuItem("🔍", "Search by date / number", "search")}
      ${menuItem("📊", "Statistics & Hot/Cold", "chart")}
      ${menuItem("💬", "Community Chat", "community")}
    </div>
  `;
}

function resultCard(s) {
  return `
    <article class="result-card">
      <div class="date">${s.date}</div>
      <div class="time">${s.time}</div>
      <div class="row">
        <div class="cell">
          <div class="label">Set</div>
          <div class="val">${s.set}</div>
        </div>
        <div class="cell">
          <div class="label">Value</div>
          <div class="val">${s.value}</div>
        </div>
        <div class="cell">
          <div class="label">2D</div>
          <div class="val big">${s.twoD}</div>
        </div>
      </div>
    </article>
  `;
}

function miCard(m) {
  return `
    <div class="mi-card">
      <div class="time">${m.time}</div>
      <div class="cell">
        <div class="label">Modern</div>
        <div class="val">${m.modern}</div>
      </div>
      <div class="cell">
        <div class="label">Internet</div>
        <div class="val">${m.internet}</div>
      </div>
    </div>
  `;
}

function menuItem(icon, text, route, extra = "") {
  return `
    <button class="menu-item" data-route="${route}">
      <span class="left"><span class="icon">${icon}</span>${text}</span>
      <span class="chev">${extra || "›"}</span>
    </button>
  `;
}

// ============================================================
// HISTORY
// ============================================================
function renderHistory() {
  const filtered = MM_DATA.history.filter((h) => {
    if (state.filterDate && h.date !== state.filterDate) return false;
    if (state.filterSession !== "all" && h.time !== state.filterSession) return false;
    return true;
  });

  view.innerHTML = `
    <div class="history-toolbar">
      <input type="date" id="filterDate" value="${state.filterDate}" />
      <select id="filterSession">
        <option value="all"      ${state.filterSession === "all" ? "selected" : ""}>All sessions</option>
        <option value="12:00 PM" ${state.filterSession === "12:00 PM" ? "selected" : ""}>12:00 PM</option>
        <option value="4:30 PM"  ${state.filterSession === "4:30 PM" ? "selected" : ""}>4:30 PM</option>
      </select>
      <button class="chip" id="clearFilter">Clear</button>
    </div>

    <div class="section-title">
      Results
      <small>${filtered.length} entries</small>
    </div>

    <div class="history-list">
      ${filtered.length === 0
        ? `<div class="empty">No results found.</div>`
        : filtered.map((h) => `
          <div class="history-item">
            <span class="h-date">${h.date}</span>
            <span class="h-time">${h.time}</span>
            <span class="h-set">${h.set}</span>
            <span class="h-num">${h.twoD}</span>
          </div>
        `).join("")}
    </div>
  `;

  document.getElementById("filterDate").addEventListener("change", (e) => {
    state.filterDate = e.target.value;
    render();
  });
  document.getElementById("filterSession").addEventListener("change", (e) => {
    state.filterSession = e.target.value;
    render();
  });
  document.getElementById("clearFilter").addEventListener("click", () => {
    state.filterDate = "";
    state.filterSession = "all";
    render();
  });
}

// ============================================================
// CHART / STATISTICS
// ============================================================
function renderChart() {
  const counts = new Array(100).fill(0);
  MM_DATA.history.forEach((h) => counts[parseInt(h.twoD, 10)]++);

  const max = Math.max(...counts);
  const min = Math.min(...counts.filter((c) => c > 0));

  const total = MM_DATA.history.length;
  const hottest = counts.indexOf(max);
  const coldest = counts.indexOf(min);

  let cells = "";
  for (let i = 0; i < 100; i++) {
    const cls = counts[i] === max ? "hot" : (counts[i] === 0 ? "cold" : "");
    cells += `<div class="freq-cell ${cls}"><b>${i.toString().padStart(2,"0")}</b>${counts[i]}</div>`;
  }

  view.innerHTML = `
    <div class="stat-grid">
      <div class="stat-box"><div class="stat-label">Total Draws</div><div class="stat-val">${total}</div></div>
      <div class="stat-box"><div class="stat-label">Unique Numbers</div><div class="stat-val">${counts.filter(c=>c>0).length}</div></div>
      <div class="stat-box"><div class="stat-label">Hottest 2D</div><div class="stat-val" style="color:#E53935">${hottest.toString().padStart(2,"0")}</div></div>
      <div class="stat-box"><div class="stat-label">Coldest 2D</div><div class="stat-val" style="color:#1976D2">${coldest.toString().padStart(2,"0")}</div></div>
    </div>

    <div class="section-title">Frequency (00–99) <small>red = hot · blue = unseen</small></div>
    <div class="freq-grid">${cells}</div>
  `;
}

// ============================================================
// 3D PAGE
// ============================================================
function renderThreeD() {
  const t = MM_DATA.threeD;
  view.innerHTML = `
    <div class="threed-hero">
      <div class="label">LATEST 3D RESULT</div>
      <div class="num">${t.number}</div>
      <div>${t.drawDate}</div>
      <div class="next">Next draw: ${t.nextDraw}</div>
    </div>

    <div class="section-title">3D History <small>${MM_DATA.threeDHistory.length} draws</small></div>
    <div class="history-list">
      ${MM_DATA.threeDHistory.map((h) => `
        <div class="history-item" style="grid-template-columns: 1fr 80px;">
          <span class="h-date">${h.date}</span>
          <span class="h-num">${h.num}</span>
        </div>
      `).join("")}
    </div>
  `;
}

// ============================================================
// LIVE — countdown to next draw
// ============================================================
function renderLive() {
  view.innerHTML = `
    <div class="live-banner">
      <span class="pulse"></span>
      <div>
        <div style="font-weight:700">LIVE</div>
        <div style="font-size:12px;opacity:0.9">Updates every 30 seconds</div>
      </div>
    </div>

    <div class="countdown">
      <div class="label">Next draw at 4:30 PM</div>
      <div class="time" id="cd">--:--:--</div>
    </div>

    <div class="big-number">
      <div class="num" id="liveNum">${MM_DATA.latest.number}</div>
      <div class="updated">Updated: ${MM_DATA.latest.updated}</div>
    </div>

    <div class="results-stack">
      ${MM_DATA.sessions.map(resultCard).join("")}
    </div>
  `;

  startCountdown();
}

let cdTimer = null;
function startCountdown() {
  clearInterval(cdTimer);
  const update = () => {
    const el = document.getElementById("cd");
    if (!el) { clearInterval(cdTimer); return; }
    const now = new Date();
    const target = new Date();
    target.setHours(16, 30, 0, 0);
    if (target < now) target.setDate(target.getDate() + 1);
    const diff = target - now;
    const h = Math.floor(diff / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    el.textContent = `${pad(h)}:${pad(m)}:${pad(s)}`;
  };
  update();
  cdTimer = setInterval(update, 1000);
}
function pad(n) { return n.toString().padStart(2, "0"); }

// ============================================================
// CALENDAR
// ============================================================
function renderCalendar() {
  const month = state.calMonth;
  const y = month.getFullYear();
  const m = month.getMonth();
  const monthName = month.toLocaleString("default", { month: "long" });

  // Build result lookup
  const byDate = {};
  MM_DATA.history.forEach((h) => {
    if (h.time === "4:30 PM") byDate[h.date] = h.twoD;
  });

  const first = new Date(y, m, 1);
  const last = new Date(y, m + 1, 0);
  const days = ["S","M","T","W","T","F","S"];

  let cells = days.map((d) => `<div class="cal-cell head">${d}</div>`).join("");
  for (let i = 0; i < first.getDay(); i++) cells += `<div></div>`;
  const todayStr = new Date().toISOString().slice(0, 10);

  for (let d = 1; d <= last.getDate(); d++) {
    const ds = `${y}-${pad(m+1)}-${pad(d)}`;
    const isHoliday = MM_DATA.holidays.includes(ds);
    const isToday = ds === todayStr;
    const res = byDate[ds];
    cells += `
      <div class="cal-cell ${isHoliday ? "holiday" : ""} ${isToday ? "today" : ""}">
        <span class="dnum">${d}</span>
        ${res ? `<span class="res">${res}</span>` : (isHoliday ? `<span style="font-size:9px">Holiday</span>` : "")}
      </div>`;
  }

  view.innerHTML = `
    <div class="cal-head">
      <button id="prevM">‹</button>
      <strong>${monthName} ${y}</strong>
      <button id="nextM">›</button>
    </div>
    <div class="cal-grid">${cells}</div>

    <div style="margin-top:14px">
      <span class="chip" style="background:#fef3c7;color:#92400e">Holiday</span>
      <span class="chip">Result shown = 4:30 PM</span>
    </div>
  `;

  document.getElementById("prevM").addEventListener("click", () => {
    state.calMonth = new Date(y, m - 1, 1); render();
  });
  document.getElementById("nextM").addEventListener("click", () => {
    state.calMonth = new Date(y, m + 1, 1); render();
  });
}

// ============================================================
// MORE
// ============================================================
function renderMore() {
  view.innerHTML = `
    <div class="menu-list">
      ${menuItem("🔔", "Notifications", "notifications")}
      ${menuItem("🔍", "Search", "search")}
      ${menuItem("📅", "Calendar", "calendar")}
      ${menuItem("📊", "Statistics", "chart")}
      ${menuItem("💬", "Community Chat", "community")}
      ${menuItem("⚙️", "Settings", "settings")}
      ${menuItem("ℹ️", "About", "about")}
    </div>

    <div class="section-title">Share <small></small></div>
    <div class="menu-list">
      <button class="menu-item" id="shareBtn">
        <span class="left"><span class="icon">📤</span>Share this app</span>
        <span class="chev">›</span>
      </button>
      <button class="menu-item" id="copyBtn">
        <span class="left"><span class="icon">📋</span>Copy latest result</span>
        <span class="chev">›</span>
      </button>
    </div>
  `;

  document.getElementById("shareBtn").addEventListener("click", async () => {
    const text = `Myanmar 2D latest: ${MM_DATA.latest.number} (${MM_DATA.latest.updated})`;
    if (navigator.share) {
      try { await navigator.share({ title: "Myanmar 2D", text }); } catch {}
    } else {
      copy(text);
    }
  });
  document.getElementById("copyBtn").addEventListener("click", () => {
    copy(`Myanmar 2D ${MM_DATA.latest.number} — ${MM_DATA.latest.updated}`);
  });
}

// ============================================================
// SETTINGS
// ============================================================
function renderSettings() {
  const s = state.settings;
  view.innerHTML = `
    <div class="menu-list">
      <div class="menu-item">
        <span class="left"><span class="icon">🌙</span>Dark Mode</span>
        <span class="switch ${s.dark ? "on" : ""}" data-toggle="dark"></span>
      </div>
      <div class="menu-item">
        <span class="left"><span class="icon">🔔</span>Push Notifications</span>
        <span class="switch ${s.notifications ? "on" : ""}" data-toggle="notifications"></span>
      </div>
      <div class="menu-item">
        <span class="left"><span class="icon">🔊</span>Sound on result update</span>
        <span class="switch ${s.soundOnUpdate ? "on" : ""}" data-toggle="soundOnUpdate"></span>
      </div>
      <button class="menu-item" id="langBtn">
        <span class="left"><span class="icon">🌐</span>Language</span>
        <span class="chev">${s.language === "MM" ? "မြန်မာ" : "English"} ›</span>
      </button>
    </div>

    <div class="section-title">Data <small></small></div>
    <div class="menu-list">
      <button class="menu-item" id="clearCacheBtn">
        <span class="left"><span class="icon">🧹</span>Clear cached data</span>
        <span class="chev">›</span>
      </button>
      <button class="menu-item" id="refreshBtn">
        <span class="left"><span class="icon">🔄</span>Refresh now</span>
        <span class="chev">›</span>
      </button>
    </div>
  `;

  view.querySelectorAll("[data-toggle]").forEach((sw) => {
    sw.addEventListener("click", () => {
      const k = sw.dataset.toggle;
      state.settings[k] = !state.settings[k];
      save("mm2d.settings", state.settings);
      if (k === "dark") document.body.classList.toggle("dark", state.settings.dark);
      render();
    });
  });
  document.getElementById("langBtn").addEventListener("click", () => {
    state.settings.language = state.settings.language === "EN" ? "MM" : "EN";
    save("mm2d.settings", state.settings);
    toast(state.settings.language === "MM" ? "မြန်မာဘာသာ" : "English");
    render();
  });
  document.getElementById("clearCacheBtn").addEventListener("click", () => {
    localStorage.clear();
    toast("Cache cleared");
  });
  document.getElementById("refreshBtn").addEventListener("click", () => {
    toast("Refreshed");
  });
}

// ============================================================
// NOTIFICATIONS
// ============================================================
function renderNotifications() {
  const items = [
    { t: "16:30", title: "4:30 PM Result", msg: "Today's 2D result: 09", new: true },
    { t: "12:00", title: "12:00 PM Result", msg: "Today's 2D result: 26", new: true },
    { t: "09:30", title: "Modern / Internet", msg: "Modern 43 · Internet 31" },
    { t: "Yest.", title: "Daily summary", msg: "Yesterday's results are in." },
  ];
  view.innerHTML = `
    <div class="history-list">
      ${items.map((n) => `
        <div class="history-item" style="grid-template-columns: 50px 1fr auto;">
          <span class="h-time">${n.t}</span>
          <div>
            <div style="font-weight:600">${n.title} ${n.new ? '<span class="chip" style="background:#fee2e2;color:#991b1b">new</span>' : ""}</div>
            <div style="color:var(--muted);font-size:12px">${n.msg}</div>
          </div>
          <span class="chev">›</span>
        </div>
      `).join("")}
    </div>
  `;
}

// ============================================================
// SEARCH
// ============================================================
function renderSearch() {
  view.innerHTML = `
    <div class="history-toolbar">
      <input type="text" id="searchQ" placeholder="Search 2D number (00–99)…" />
    </div>
    <div id="searchResults" class="history-list"></div>
  `;
  const input = document.getElementById("searchQ");
  const out = document.getElementById("searchResults");
  input.addEventListener("input", () => {
    const q = input.value.trim();
    if (!q) { out.innerHTML = `<div class="empty">Type a 2D number…</div>`; return; }
    const matches = MM_DATA.history.filter((h) => h.twoD.includes(q));
    out.innerHTML = matches.length === 0
      ? `<div class="empty">No matches.</div>`
      : matches.map((h) => `
        <div class="history-item">
          <span class="h-date">${h.date}</span>
          <span class="h-time">${h.time}</span>
          <span class="h-set">${h.set}</span>
          <span class="h-num">${h.twoD}</span>
        </div>`).join("");
  });
  input.focus();
}

// ============================================================
// COMMUNITY (mock chat)
// ============================================================
function renderCommunity() {
  const messages = load("mm2d.chat", [
    { u: "Aung",  m: "Today's number: 09 🎉", t: "16:32" },
    { u: "Hla",   m: "I had 09 too!",        t: "16:33" },
    { u: "Khin",  m: "Tomorrow predictions?",  t: "16:35" },
  ]);

  view.innerHTML = `
    <div id="chatList" style="display:flex;flex-direction:column;gap:8px;margin-bottom:80px">
      ${messages.map((c) => `
        <div style="background:var(--card-bg);border:1px solid var(--border);border-radius:12px;padding:10px 12px">
          <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--muted)"><b style="color:inherit">${c.u}</b><span>${c.t}</span></div>
          <div style="margin-top:4px">${escapeHtml(c.m)}</div>
        </div>`).join("")}
    </div>
    <div style="position:fixed;bottom:64px;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:var(--card-bg);border-top:1px solid var(--border);padding:8px;display:flex;gap:6px">
      <input id="chatInput" placeholder="Message…" style="flex:1;padding:9px 12px;border-radius:999px;border:1px solid var(--border);background:transparent;color:inherit" />
      <button id="chatSend" style="padding:9px 14px;background:var(--primary);color:#fff;border-radius:999px;font-weight:600">Send</button>
    </div>
  `;

  document.getElementById("chatSend").addEventListener("click", () => {
    const i = document.getElementById("chatInput");
    if (!i.value.trim()) return;
    messages.push({ u: "You", m: i.value.trim(), t: new Date().toTimeString().slice(0,5) });
    save("mm2d.chat", messages);
    i.value = "";
    renderCommunity();
  });
}

// ============================================================
// ABOUT
// ============================================================
function renderAbout() {
  view.innerHTML = `
    <div style="text-align:center;padding:30px 16px">
      <div style="width:80px;height:80px;background:var(--header-bg);border-radius:18px;margin:0 auto 14px;display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:800;color:var(--header-text)">2D</div>
      <h2>Myanmar 2D 3D</h2>
      <p style="color:var(--muted);margin-top:6px;font-size:13px">Version 1.0.0</p>
      <p style="margin-top:14px;font-size:13px;line-height:1.5">
        Live results, history, statistics, and a calendar for the Myanmar 2D and 3D lottery. Data shown is for demonstration only.
      </p>
    </div>

    <div class="menu-list">
      ${menuItem("📜", "Terms of Service", "about")}
      ${menuItem("🔒", "Privacy Policy", "about")}
      ${menuItem("⭐", "Rate this app", "about")}
      ${menuItem("✉️", "Contact support", "about")}
    </div>
    <div style="text-align:center;color:var(--muted);font-size:11px;padding:20px">
      Made with care · ${new Date().getFullYear()}
    </div>
  `;
}

// ============================================================
// Helpers
// ============================================================
function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
function load(k, def) {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : def; }
  catch { return def; }
}
function escapeHtml(s) { return s.replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function copy(text) {
  if (navigator.clipboard) navigator.clipboard.writeText(text);
  toast("Copied");
}
function toast(msg) {
  let t = document.querySelector(".toast");
  if (!t) { t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1400);
}

// ============================================================
// Init
// ============================================================
export function initApp() {
  view = document.getElementById("view");
  appTitle = document.getElementById("appTitle");

  // Apply persisted settings now that the DOM is available.
  if (state.settings.dark) document.body.classList.add("dark");

  // Delegated click handler for any element carrying `data-route`.
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-route]");
    if (!t) return;
    navigate(t.dataset.route);
  });

  render();
}
