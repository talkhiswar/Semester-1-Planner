/*
  File: script.js
  Deskripsi: Logika Semester 1 Planner. Bagian-bagiannya:
  - Data: jadwal kuliah (COURSES), contoh tugas, dan contoh target.
  - Penyimpanan: helper store yang aman untuk localStorage.
  - Mode tampilan: tombol Biru Navy / Abu-abu Tua.
  - Tab: berpindah menu dan mengingat tab terakhir.
  - Jadwal: kelas per hari, kelas yang sedang berlangsung, dan kelas berikutnya.
  - Tugas: tambah, centang selesai, hapus, dan progres.
  - Hitung mundur: jumlah hari menuju target.
  - Catatan: teks disimpan otomatis.
*/

/* ---------- Data ---------- */

// Jadwal dari SEMESTER_1.docx. day: 1 = Senin ... 5 = Jumat.
const COURSES = [
  { name: "Design Thinking (A)", lecturers: ["Dr. Mesra Betty Yel, MM., DBA., M.Kom", "Dr. Supriyatin SY"], day: 1, start: "08:00", end: "09:40" },
  { name: "Teknologi Informasi (A)", lecturers: ["Kiki Setiawan, M.Kom", "Rizki Ananda Pratama, M.Kom"], day: 1, start: "10:30", end: "13:00" },
  { name: "Pemrograman Dasar (A)", lecturers: ["Imam Santoso"], day: 2, start: "08:00", end: "10:30" },
  { name: "Bahasa Inggris (A)", lecturers: ["Umroh Susanti, M.Pd", "Sopan Adrianto"], day: 2, start: "10:30", end: "12:10" },
  { name: "Pancasila (A)", lecturers: ["Untung Surapati"], day: 3, start: "13:00", end: "14:40" },
  { name: "Agama (A)", lecturers: ["Agus Tanti Rahayu, S.Kom, MM"], day: 3, start: "08:00", end: "09:40" },
  { name: "Logika Matematika (A)", lecturers: ["Muhammad Harun, M.Pd."], day: 4, start: "08:00", end: "10:30" },
  { name: "Aljabar Linier (A)", lecturers: ["Tatinia Arda Rizqi Amalia", "Rasiban, M.Kom"], day: 5, start: "09:30", end: "12:00" }
];

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

// Contoh tugas, hanya dipakai jika belum ada data tersimpan.
const DEFAULT_TASKS = [
  { text: "Kumpulkan laporan Design Thinking", course: "Design Thinking (A)", done: false },
  { text: "Latihan soal Aljabar Linier bab 1", course: "Aljabar Linier (A)", done: false },
  { text: "Baca materi Pemrograman Dasar minggu ini", course: "Pemrograman Dasar (A)", done: false },
  { text: "Siapkan presentasi Bahasa Inggris", course: "Bahasa Inggris (A)", done: false }
];

// Contoh target hitung mundur, bisa diganti lewat form.
const DEFAULT_COUNTDOWN = { name: "Contoh: UTS", date: "2026-12-15" };

// Contoh catatan, hanya dipakai jika belum ada catatan tersimpan.
const DEFAULT_NOTES = [
  "Contoh catatan:",
  "- Target minggu ini: selesaikan 2 tugas.",
  "- Jadwal diskusi kelompok Design Thinking: Senin siang.",
  "- Ingat bawa laptop untuk kelas Pemrograman Dasar."
].join("\n");

// Kutipan motivasi. Saat ini hanya satu kutipan yang tampil.
const QUOTES = [
  { text: "Jangan menunggu. Waktu tidak akan pernah tepat.", author: "Napoleon Hill" }
];

/* ---------- Penyimpanan dan utilitas ---------- */

const store = {
  get(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : JSON.parse(value);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* penyimpanan tidak tersedia */ }
  }
};

// Mencegah teks dari input tampil sebagai HTML.
function esc(value) {
  return String(value).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function minutesOf(hhmm) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/* ---------- Mode tampilan ---------- */

const THEMES = { sedang: "Biru Navy", tua: "Abu-abu Tua" };

const themeBtn = document.getElementById("themeToggle");
const themeLabel = document.getElementById("themeLabel");

// Jika belum pernah dipilih, ikuti pengaturan gelap/terang perangkat.
function currentTheme() {
  const saved = store.get("theme", null);
  if (Object.prototype.hasOwnProperty.call(THEMES, saved)) return saved;
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "tua" : "sedang";
}

// Ikon tab browser berbeda untuk tiap mode. Ikon di layar utama HP tetap (dibuat sekali saat disimpan).
const ICONS = {
  sedang: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a6185"/><stop offset="1" stop-color="#1b2a41"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".35"/></filter><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="64" height="64" rx="16" fill="url(#bg)"/><g filter="url(#sh)"><rect x="13" y="15" width="38" height="36" rx="8" fill="none" stroke="#f8fafc" stroke-width="3.5"/><path d="M13 27h38" stroke="#f8fafc" stroke-width="3.5"/><path d="M24 9.5v10M40 9.5v10" stroke="#f8fafc" stroke-width="3.5" stroke-linecap="round"/></g><g fill="#f8fafc" opacity=".92"><circle cx="23" cy="36" r="2.6"/><circle cx="32" cy="36" r="2.6"/><circle cx="41" cy="36" r="2.6"/><circle cx="23" cy="44" r="2.6"/></g><circle cx="32" cy="44" r="3.4" fill="#e2e8f0" filter="url(#glow)"/></svg>`,
  tua: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b2f36"/><stop offset="1" stop-color="#0b0c0e"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".35"/></filter><filter id="glow" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="64" height="64" rx="16" fill="url(#bg)"/><g filter="url(#sh)"><rect x="13" y="15" width="38" height="36" rx="8" fill="none" stroke="#e2e8f0" stroke-width="3.5"/><path d="M13 27h38" stroke="#e2e8f0" stroke-width="3.5"/><path d="M24 9.5v10M40 9.5v10" stroke="#e2e8f0" stroke-width="3.5" stroke-linecap="round"/></g><g fill="#e2e8f0" opacity=".92"><circle cx="23" cy="36" r="2.6"/><circle cx="32" cy="36" r="2.6"/><circle cx="41" cy="36" r="2.6"/><circle cx="23" cy="44" r="2.6"/></g><circle cx="32" cy="44" r="3.4" fill="#94a3b8" filter="url(#glow)"/></svg>`
};
const THEME_COLORS = { sedang: "#243552", tua: "#0f1012" };

// Palet ikon shortcut per mode. Dipakai untuk membuat ikon Android dan iPhone sesuai mode aktif.
const SHORTCUT_PALETTE = {
  sedang: { from: "#4a6185", to: "#1b2a41", fg: "#f8fafc", accent: "#cbd5e1" },
  tua:    { from: "#2b2f36", to: "#0b0c0e", fg: "#f8fafc", accent: "#94a3b8" }
};

function calendarShortcutSvg(p, rounded) {
  const r = rounded ? 16 : 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.from}"/><stop offset="1" stop-color="${p.to}"/></linearGradient><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity=".35"/></filter></defs><rect width="64" height="64" rx="${r}" fill="url(#bg)"/><g filter="url(#sh)"><rect x="13" y="15" width="38" height="36" rx="8" fill="none" stroke="${p.fg}" stroke-width="3.5"/><path d="M13 27h38" stroke="${p.fg}" stroke-width="3.5"/><path d="M24 9.5v10M40 9.5v10" stroke="${p.fg}" stroke-width="3.5" stroke-linecap="round"/></g><g fill="${p.fg}" opacity=".92"><circle cx="23" cy="36" r="2.6"/><circle cx="32" cy="36" r="2.6"/><circle cx="41" cy="36" r="2.6"/><circle cx="23" cy="44" r="2.6"/></g><circle cx="32" cy="44" r="3.4" fill="${p.accent}"/></svg>`;
}

function androidShortcutSvg(p, rounded) { return calendarShortcutSvg(p, rounded); }

function appleShortcutSvg(p) { return calendarShortcutSvg(p, false); }

// Ubah SVG menjadi PNG (data URL) dengan ukuran tertentu.
function svgToPng(svg, size) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = size; canvas.height = size;
      canvas.getContext("2d").drawImage(img, 0, 0, size, size);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

// Perbarui ikon shortcut (manifest untuk Android, apple-touch-icon untuk iPhone) sesuai mode.
async function updateShortcutIcons(theme) {
  try {
    const p = SHORTCUT_PALETTE[theme];
    const [icon192, icon512, apple] = await Promise.all([
      svgToPng(androidShortcutSvg(p, true), 192),
      svgToPng(androidShortcutSvg(p, true), 512),
      svgToPng(appleShortcutSvg(p), 180)
    ]);
    document.getElementById("appleIcon").href = apple;
    const manifest = {
      name: "Semester 1 Planner",
      short_name: "Semester 1",
      start_url: "./",
      display: "standalone",
      background_color: THEME_COLORS[theme],
      theme_color: THEME_COLORS[theme],
      icons: [
        { src: icon192, sizes: "192x192", type: "image/png" },
        { src: icon512, sizes: "512x512", type: "image/png" }
      ]
    };
    const blob = new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" });
    const old = document.getElementById("manifestLink").href;
    document.getElementById("manifestLink").href = URL.createObjectURL(blob);
    if (old && old.startsWith("blob:")) URL.revokeObjectURL(old);
  } catch { /* ikon tetap memakai file default */ }
}

function updateIcon(theme) {
  document.getElementById("favicon").href = "data:image/svg+xml," + encodeURIComponent(ICONS[theme]);
  document.getElementById("themeColor").setAttribute("content", THEME_COLORS[theme]);
  updateShortcutIcons(theme);
}

// Teks badge di pembuka mengikuti mode yang aktif.
function setLiveText(theme, animate) {
  const el = document.getElementById("liveText");
  if (!el) return;
  const text = "Aktif · " + THEMES[theme];
  if (!animate || reduceMotion) { el.textContent = text; return; }
  el.classList.add("fade");
  setTimeout(() => { el.textContent = text; el.classList.remove("fade"); }, 300);
}

function applyTheme(theme, animate = false) {
  document.documentElement.setAttribute("data-theme", theme);
  updateIcon(theme);
  // Tombol menampilkan nama mode yang sedang aktif. Klik untuk berganti.
  themeLabel.textContent = THEMES[theme];
  setLiveText(theme, animate);
  themeBtn.setAttribute("aria-pressed", String(theme === "tua"));
}

themeBtn.addEventListener("click", () => {
  const next = currentTheme() === "tua" ? "sedang" : "tua";
  store.set("theme", next);
  applyTheme(next, true);
  animateThemeChange();
});

// Gerakan saat mode diganti: warna berpindah halus, tombol memantul, badge ikut bergetar.
function animateThemeChange() {
  if (reduceMotion) return;
  const root = document.documentElement;
  root.classList.add("theme-anim");
  setTimeout(() => root.classList.remove("theme-anim"), 700);
  [themeBtn, ...document.querySelectorAll(".pill")].forEach(el => {
    const cls = el === themeBtn ? "pop" : "bump";
    el.classList.remove(cls);
    void el.offsetWidth; // memulai ulang animasi
    el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 700);
  });
}

applyTheme(currentTheme());

/* ---------- Kutipan ---------- */

function showRandomQuote() {
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  document.getElementById("quoteText").textContent = "“" + q.text + "”";
  document.getElementById("quoteAuthor").textContent = "— " + q.author;
}

showRandomQuote();

/* ---------- Tab ---------- */

const tabButtons = document.querySelectorAll("nav.tabs button");

function showTab(name) {
  tabButtons.forEach(b => b.setAttribute("aria-selected", String(b.dataset.tab === name)));
  document.querySelectorAll("section.panel").forEach(p => {
    p.classList.toggle("active", p.id === "tab-" + name);
  });
  store.set("activeTab", name);
}

tabButtons.forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
showTab(store.get("activeTab", "jadwal"));

/* ---------- Jadwal ---------- */

function coursesOnDay(day) {
  return COURSES
    .filter(c => c.day === day)
    .sort((a, b) => minutesOf(a.start) - minutesOf(b.start));
}

// Kelas berikutnya: sisa kelas hari ini, lalu kelas pertama hari berikutnya.
function findNextCourse(now) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  for (let offset = 0; offset < 7; offset++) {
    const day = (now.getDay() + offset) % 7;
    const next = coursesOnDay(day).find(c => offset > 0 || minutesOf(c.start) > nowMin);
    if (next) return next;
  }
  return null;
}

function renderSchedule() {
  const now = new Date();
  const today = now.getDay();
  const nowMin = now.getHours() * 60 + now.getMinutes();

  const scheduleHtml = [1, 2, 3, 4, 5].map(day => {
    const items = coursesOnDay(day);
    if (!items.length) return "";
    const rows = items.map(c => {
      const isNow = day === today && nowMin >= minutesOf(c.start) && nowMin < minutesOf(c.end);
      return `
        <div class="class ${isNow ? "is-current" : ""}">
          <div class="time">${c.start} – ${c.end}</div>
          <div>
            <h3>${esc(c.name)}${isNow ? '<span class="badge">Sedang berlangsung</span>' : ""}</h3>
            <p>${c.lecturers.map(esc).join(" · ")}</p>
          </div>
        </div>`;
    }).join("");
    return `<div class="day"><h2>${DAYS[day]}</h2>${rows}</div>`;
  }).join("");
  document.getElementById("schedule").innerHTML = scheduleHtml;

  const next = findNextCourse(now);
  document.getElementById("nextBox").innerHTML = next ? `
    <div class="next">
      <div class="small">Kelas berikutnya</div>
      <div class="title">${esc(next.name)}</div>
      <div class="meta">${DAYS[next.day]} · ${next.start} – ${next.end}</div>
    </div>` : "";
}

renderSchedule();
setInterval(renderSchedule, 60 * 1000);

/* ---------- Tugas ---------- */

const taskInput = document.getElementById("taskInput");
const courseSelect = document.getElementById("taskCourse");
const taskList = document.getElementById("taskList");
const taskEmpty = document.getElementById("taskEmpty");

COURSES.forEach(c => {
  const option = document.createElement("option");
  option.value = c.name;
  option.textContent = c.name;
  courseSelect.appendChild(option);
});

let tasks = store.get("tasks", DEFAULT_TASKS);

function saveTasks() {
  store.set("tasks", tasks);
}

function renderTasks() {
  taskList.innerHTML = tasks.map((t, i) => `
    <li class="${t.done ? "done" : ""}">
      <input type="checkbox" data-i="${i}" ${t.done ? "checked" : ""} aria-label="Tandai selesai" />
      <span class="txt">${esc(t.text)}${t.course ? ` <span class="badge">${esc(t.course)}</span>` : ""}</span>
      <button class="del" data-del="${i}" aria-label="Hapus tugas">×</button>
    </li>`).join("");

  taskEmpty.style.display = tasks.length ? "none" : "block";

  const done = tasks.filter(t => t.done).length;
  const total = tasks.length;
  const pct = total ? Math.round((done / total) * 100) : 0;
  document.getElementById("progressText").textContent = `${done} / ${total}`;
  document.getElementById("progressBar").style.width = pct + "%";
}

document.getElementById("taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.push({ text, course: courseSelect.value, done: false });
  taskInput.value = "";
  saveTasks();
  renderTasks();
});

taskList.addEventListener("change", e => {
  if (!e.target.matches("input[type=checkbox]")) return;
  tasks[Number(e.target.dataset.i)].done = e.target.checked;
  saveTasks();
  renderTasks();
});

taskList.addEventListener("click", e => {
  if (!e.target.matches("[data-del]")) return;
  tasks.splice(Number(e.target.dataset.del), 1);
  saveTasks();
  renderTasks();
});

renderTasks();

/* ---------- Hitung mundur ---------- */

let countdown = store.get("countdown", DEFAULT_COUNTDOWN);

function renderCountdown() {
  const label = document.getElementById("cdLabel");
  const num = document.getElementById("cdNum");
  const sub = document.getElementById("cdSub");

  if (!countdown) {
    label.textContent = "Belum ada target";
    num.textContent = "--";
    sub.textContent = "Isi nama acara dan tanggal di bawah";
    return;
  }

  const target = new Date(countdown.date + "T00:00:00");
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((target - today) / 86400000);

  label.textContent = countdown.name || "Target";
  if (diff > 0) {
    num.textContent = diff;
    sub.textContent = "hari lagi";
  } else if (diff === 0) {
    num.textContent = "Hari ini";
    sub.textContent = "semangat!";
  } else {
    num.textContent = Math.abs(diff);
    sub.textContent = "hari yang lalu";
  }
}

document.getElementById("cdForm").addEventListener("submit", e => {
  e.preventDefault();
  const date = document.getElementById("cdDate").value;
  if (!date) return;
  countdown = { name: document.getElementById("cdName").value.trim(), date };
  store.set("countdown", countdown);
  renderCountdown();
});

renderCountdown();

/* ---------- Catatan ---------- */

const notes = document.getElementById("notes");
notes.value = store.get("notes", DEFAULT_NOTES);

let noteTimer;
notes.addEventListener("input", () => {
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => store.set("notes", notes.value), 300);
});

/* ---------- Pembuka: teks mengetik dan latar jaringan ---------- */

const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mengetik teks satu huruf demi satu huruf.
function typeText(el, text) {
  if (!el) return;
  if (reduceMotion) { el.textContent = text; return; }
  let i = 0;
  const tick = () => {
    el.textContent = text.slice(0, ++i);
    if (i < text.length) setTimeout(tick, 60);
  };
  tick();
}

// Titik-titik bercahaya yang terhubung garis, bergerak pelan, dan mengikuti kursor.
// Warna mengikuti --accent sehingga ikut berganti saat mode diubah.
function startNetwork(canvas) {
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const hero = canvas.parentElement;
  const dpr = window.devicePixelRatio || 1;
  const LINK = 140;
  const pointer = { x: -9999, y: -9999, on: false };
  let nodes = [];
  let width = 0, height = 0;

  function resize() {
    const r = hero.getBoundingClientRect();
    width = r.width; height = r.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(60, Math.round(width / 20));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5,
      phase: Math.random() * Math.PI * 2
    }));
  }

  hero.addEventListener("pointermove", e => {
    const r = hero.getBoundingClientRect();
    pointer.x = e.clientX - r.left;
    pointer.y = e.clientY - r.top;
    pointer.on = true;
  });
  hero.addEventListener("pointerleave", () => { pointer.on = false; });

  function draw(time) {
    const color = getComputedStyle(canvas).getPropertyValue("--accent").trim() || "#ffffff";
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;

    if (!reduceMotion) {
      nodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
        // Titik dekat kursor tertarik pelan ke arah kursor.
        if (pointer.on && Math.hypot(pointer.x - n.x, pointer.y - n.y) < 160) {
          n.x += (pointer.x - n.x) * 0.012;
          n.y += (pointer.y - n.y) * 0.012;
        }
      });
    }

    // Garis antar titik yang berdekatan.
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
        if (d < LINK) {
          ctx.globalAlpha = (1 - d / LINK) * 0.9;
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.stroke();
        }
      }
      // Garis dari titik ke kursor.
      if (pointer.on) {
        const d = Math.hypot(nodes[i].x - pointer.x, nodes[i].y - pointer.y);
        if (d < LINK + 20) {
          ctx.globalAlpha = (1 - d / (LINK + 20));
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }
    }

    // Titik bercahaya yang berdenyut pelan.
    ctx.globalAlpha = 0.9;
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    nodes.forEach(n => {
      const r = reduceMotion ? 2 : 2 + Math.sin(time / 600 + n.phase) * 0.7;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  resize();
  requestAnimationFrame(draw);
  window.addEventListener("resize", resize);
}

typeText(document.getElementById("typed"), "Merencanakan semester dengan cerdas.");
startNetwork(document.getElementById("net"));
