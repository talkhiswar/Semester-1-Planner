/*
  File: script.js
  Deskripsi: Logika planner. Bagian-bagiannya:
  - Data: jadwal kuliah (COURSES), contoh tugas, dan contoh target.
  - Penyimpanan: helper store yang aman untuk localStorage.
  - Mode tampilan: tombol Abu-abu Sedang / Abu-abu Tua.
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

const THEMES = { sedang: "Abu-abu Sedang", tua: "Abu-abu Tua" };

const themeBtn = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");

// Jika belum pernah dipilih, ikuti pengaturan gelap/terang perangkat.
function currentTheme() {
  const saved = store.get("theme", null);
  if (Object.prototype.hasOwnProperty.call(THEMES, saved)) return saved;
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  return prefersDark ? "tua" : "sedang";
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  // Tombol menampilkan nama mode yang akan dipilih berikutnya.
  const next = theme === "tua" ? "sedang" : "tua";
  themeIcon.textContent = "◐";
  themeLabel.textContent = THEMES[next];
  themeBtn.setAttribute("aria-pressed", String(theme === "tua"));
}

themeBtn.addEventListener("click", () => {
  const next = currentTheme() === "tua" ? "sedang" : "tua";
  store.set("theme", next);
  applyTheme(next);
});

applyTheme(currentTheme());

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
