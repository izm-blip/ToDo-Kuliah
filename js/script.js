const STORAGE_KEY = "todo_kuliah_v1";

// Contoh data awal jika browser masih kosong
const DEFAULT_TASKS = [
  { id: 1, judul: "Menyelesaikan laporan praktikum Basis Data", prioritas: "Tinggi", deadline: "2026-12-10", selesai: false },
  { id: 2, judul: "Membuat slide presentasi kelompok PBO", prioritas: "Sedang", deadline: "2026-12-12", selesai: false },
  { id: 3, judul: "Push project To-Do List ke GitHub & Vercel", prioritas: "Rendah", deadline: "2026-12-14", selesai: true }
];

function muatData() {
  const tersimpan = localStorage.getItem(STORAGE_KEY);
  return tersimpan ? JSON.parse(tersimpan) : DEFAULT_TASKS;
}

function simpanData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarTugas));
}

function formatDeadline(isoDate) {
  if (!isoDate) return "";
  const [tahun, bulanAngka, tanggal] = isoDate.split("-");
  const namaBulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  return tanggal + " " + (namaBulan[parseInt(bulanAngka, 10) - 1] || bulanAngka) + " " + tahun;
}

function isOverdue(isoDate, selesai) {
  if (!isoDate || selesai) return false;
  const hariIni = new Date();
  hariIni.setHours(0, 0, 0, 0);
  return new Date(isoDate + "T00:00:00") < hariIni;
}

let daftarTugas = muatData();
let filterAktif = "semua";

const todoForm = document.querySelector("#todo-form");
const todoInput = document.querySelector("#todo-input");
const todoMatkul = document.querySelector("#todo-matkul");
const todoDeadline = document.querySelector("#todo-deadline");
const todoList = document.querySelector("#todo-list");
const formError = document.querySelector("#form-error");
const sisaTugasEl = document.querySelector("#sisa-tugas");
const filterGroup = document.querySelector("#filter-group");
const btnClearDone = document.querySelector("#btn-clear-done");

function renderTugas() {
  const jumlahAktif = daftarTugas.filter(function (t) { return !t.selesai; }).length;
  sisaTugasEl.textContent = jumlahAktif + " tersisa";

  const tampil = daftarTugas.filter(function (t) {
    if (filterAktif === "aktif") return !t.selesai;
    if (filterAktif === "selesai") return t.selesai;
    return true;
  });

  todoList.innerHTML = "";
  if (tampil.length === 0) {
    const empty = document.createElement("li");
    empty.className = "empty-state";
    empty.textContent = "Belum ada tugas pada kategori ini.";
    todoList.appendChild(empty);
    return;
  }

  tampil.forEach(function (tugas) {
    const prioKey = tugas.prioritas.toLowerCase();
    const li = document.createElement("li");
    li.className = "todo-item prio-" + prioKey + (tugas.selesai ? " selesai" : "");

    function toggleSelesai() {
      tugas.selesai = !tugas.selesai;
      simpanData();
      renderTugas();
    }

    const btnSelesai = document.createElement("button");
    btnSelesai.type = "button";
    btnSelesai.className = "btn-selesai";
    btnSelesai.setAttribute("aria-pressed", String(tugas.selesai));
    btnSelesai.setAttribute("aria-label", (tugas.selesai ? "Batalkan selesai: " : "Tandai selesai: ") + tugas.judul);
    btnSelesai.title = tugas.selesai ? "Batalkan selesai" : "Tandai selesai";
    btnSelesai.innerHTML = '<svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>';
    btnSelesai.addEventListener("click", toggleSelesai);

    const left = document.createElement("div");
    left.className = "todo-left";
    left.addEventListener("click", toggleSelesai);

    const title = document.createElement("span");
    title.className = "todo-title";
    title.textContent = tugas.judul;

    const meta = document.createElement("div");
    meta.className = "meta-badges";

    const prio = document.createElement("span");
    prio.className = "prio-badge badge-" + prioKey;
    prio.textContent = "Prioritas: " + tugas.prioritas;
    meta.appendChild(prio);

    if (tugas.matkul) {
      const mk = document.createElement("span");
      mk.className = "matkul-badge";
      mk.textContent = tugas.matkul;
      meta.appendChild(mk);
    }

    if (tugas.deadline) {
      const lewat = isOverdue(tugas.deadline, tugas.selesai);
      const dl = document.createElement("span");
      dl.className = "deadline-badge" + (lewat ? " overdue" : "");
      dl.textContent = "Deadline: " + formatDeadline(tugas.deadline) + (lewat ? " (Lewat)" : "");
      meta.appendChild(dl);
    }

    left.appendChild(title);
    left.appendChild(meta);

    const btnHapus = document.createElement("button");
    btnHapus.type = "button";
    btnHapus.className = "btn-hapus";
    btnHapus.textContent = "Hapus";
    btnHapus.addEventListener("click", function () {
      daftarTugas = daftarTugas.filter(function (item) { return item.id !== tugas.id; });
      simpanData();
      renderTugas();
    });

    li.appendChild(btnSelesai);
    li.appendChild(left);
    li.appendChild(btnHapus);
    todoList.appendChild(li);
  });
}

todoForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const judul = todoInput.value.trim();
  const radioTerpilih = document.querySelector('input[name="prioritas"]:checked');

  if (judul === "") {
    formError.textContent = "Nama tugas tidak boleh kosong.";
    return;
  }

  formError.textContent = "";
  daftarTugas.unshift({
  id: Date.now(),
  judul: judul,
  matkul: todoMatkul.value.trim(),     
  prioritas: radioTerpilih ? radioTerpilih.value : "Sedang",
  deadline: todoDeadline.value || "",
  selesai: false
});

  simpanData();
  todoInput.value = "";
  todoMatkul.value = "";
  todoDeadline.value = "";
  renderTugas();
});

todoInput.addEventListener("input", function () {
  if (formError.textContent !== "") formError.textContent = "";
});

filterGroup.addEventListener("click", function (event) {
  const btn = event.target.closest(".filter-btn");
  if (!btn) return;
  filterAktif = btn.getAttribute("data-filter");
  filterGroup.querySelectorAll(".filter-btn").forEach(function (b) {
    b.classList.toggle("active", b === btn);
  });
  renderTugas();
});

btnClearDone.addEventListener("click", function () {
  daftarTugas = daftarTugas.filter(function (t) { return !t.selesai; });
  simpanData();
  renderTugas();
});

renderTugas();