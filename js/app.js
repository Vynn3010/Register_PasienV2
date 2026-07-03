// ==========================================
// SUPABASE CONFIGURATION
// ==========================================
// Buka dashboard Supabase Anda, lalu masukkan URL & Anon Key proyek Anda di bawah ini:
// (Jika dibiarkan kosong, aplikasi akan otomatis berjalan menggunakan penyimpanan lokal browser/localStorage)
const SUPABASE_URL = 'MASUKKAN_SUPABASE_URL_ANDA';
const SUPABASE_ANON_KEY = 'MASUKKAN_SUPABASE_ANON_KEY_ANDA';

// Inisialisasi Klien Supabase
let supabaseClient = null;
if (SUPABASE_URL !== 'MASUKKAN_SUPABASE_URL_ANDA' && SUPABASE_ANON_KEY !== 'MASUKKAN_SUPABASE_ANON_KEY_ANDA') {
  if (window.supabase) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } else {
    console.error('Supabase SDK tidak terload. Periksa koneksi internet Anda.');
  }
}

// ==========================================
// STATE MANAGEMENT & CONSTANTS
// ==========================================
const state = {
  token: localStorage.getItem('nurse_token') || null,
  schedule: null,
  patients: [],
  currentModalMode: 'add', // 'add' or 'edit'
  filters: {
    search: '',
    date: ''
  }
};

// Kredensial Login Perawat (Bisa Anda ubah langsung di sini)
const NURSE_USERNAME = 'admin';
const NURSE_PASSWORD = 'widan';

// ==========================================
// DOM ELEMENTS
// ==========================================
const DOM = {
  // Navigation
  navbar: document.querySelector('.navbar'),
  menuToggleBtn: document.getElementById('menu-toggle-btn'),
  navLinksContainer: document.getElementById('nav-links-container'),
  linkDaftar: document.getElementById('link-daftar'),
  linkJadwal: document.getElementById('link-jadwal'),
  btnNavLogin: document.getElementById('btn-nav-login'),
  loginIcon: document.getElementById('login-icon'),
  loginText: document.getElementById('login-text'),
  
  // Views
  publicView: document.getElementById('public-view'),
  nurseView: document.getElementById('nurse-view'),
  
  // Public Registration
  patientRegisterForm: document.getElementById('patient-register-form'),
  regTanggal: document.getElementById('reg-tanggal'),
  regNama: document.getElementById('reg-nama'),
  regUmur: document.getElementById('reg-umur'),
  regAlamat: document.getElementById('reg-alamat'),
  regNohp: document.getElementById('reg-nohp'),
  regKeluhan: document.getElementById('reg-keluhan'),
  btnSubmitRegistration: document.getElementById('btn-submit-registration'),
  submitClosedWarning: document.getElementById('submit-closed-warning'),
  
  // Public Schedule & Status
  publicScheduleList: document.getElementById('public-schedule-list'),
  publicScheduleNotes: document.getElementById('public-schedule-notes'),
  clinicStatusCard: document.getElementById('clinic-status-card'),
  clinicStatusBadge: document.getElementById('clinic-status-badge'),
  clinicStatusText: document.getElementById('clinic-status-text'),
  clinicStatusDesc: document.getElementById('clinic-status-desc'),
  
  // Nurse Dashboard Actions
  btnRefreshDashboard: document.getElementById('btn-refresh-dashboard'),
  btnAddPatientManual: document.getElementById('btn-add-patient-manual'),
  patientCount: document.getElementById('patient-count'),
  
  // Nurse Schedule Form
  scheduleManageForm: document.getElementById('schedule-manage-form'),
  schStatus: document.getElementById('sch-status'),
  schNotes: document.getElementById('sch-notes'),
  schDaysContainer: document.getElementById('sch-days-container'),
  
  // Nurse Patient Table & Filters
  searchPatient: document.getElementById('search-patient'),
  filterDate: document.getElementById('filter-date'),
  btnClearDateFilter: document.getElementById('btn-clear-date-filter'),
  patientsTableBody: document.getElementById('patients-table-body'),
  patientsCardsMobileContainer: document.getElementById('patients-cards-mobile-container'),
  patientsEmptyState: document.getElementById('patients-empty-state'),
  
  // Modals
  loginModal: document.getElementById('login-modal'),
  receiptModal: document.getElementById('receipt-modal'),
  patientModal: document.getElementById('patient-modal'),
  
  // Login Modal Form
  loginForm: document.getElementById('login-form'),
  loginUsername: document.getElementById('login-username'),
  loginPassword: document.getElementById('login-password'),
  loginErrorMsg: document.getElementById('login-error-msg'),
  btnCloseLoginModal: document.getElementById('btn-close-login-modal'),
  
  // Receipt Modal Content
  recNumber: document.getElementById('rec-number'),
  recDate: document.getElementById('rec-date'),
  recName: document.getElementById('rec-name'),
  recAge: document.getElementById('rec-age'),
  recAddress: document.getElementById('rec-address'),
  recNohp: document.getElementById('rec-nohp'),
  recComplaint: document.getElementById('rec-complaint'),
  btnPrintReceipt: document.getElementById('btn-print-receipt'),
  btnCloseReceipt: document.getElementById('btn-close-receipt'),
  
  // Patient Modal Form (Nurse Only)
  patientModalForm: document.getElementById('patient-modal-form'),
  patientModalTitle: document.getElementById('patient-modal-title'),
  modalPatientId: document.getElementById('modal-patient-id'),
  modalNomerGroup: document.getElementById('modal-nomer-group'),
  modalPatientNomer: document.getElementById('modal-patient-nomer'),
  modalPatientTanggal: document.getElementById('modal-patient-tanggal'),
  modalPatientNama: document.getElementById('modal-patient-nama'),
  modalPatientUmur: document.getElementById('modal-patient-umur'),
  modalPatientAlamat: document.getElementById('modal-patient-alamat'),
  modalPatientNohp: document.getElementById('modal-patient-nohp'),
  modalPatientKeluhan: document.getElementById('modal-patient-keluhan'),
  modalPatientTerapi: document.getElementById('modal-patient-terapi'),
  modalPatientHarga: document.getElementById('modal-patient-harga'),
  // Asuhan Keperawatan fields
  modalAskepSubjektif: document.getElementById('modal-askep-subjektif'),
  modalAskepObjektif: document.getElementById('modal-askep-objektif'),
  modalAskepDiagnosa: document.getElementById('modal-askep-diagnosa'),
  modalAskepIntervensi: document.getElementById('modal-askep-intervensi'),
  modalAskepImplementasi: document.getElementById('modal-askep-implementasi'),
  modalAskepEvaluasi: document.getElementById('modal-askep-evaluasi'),
  btnClosePatientModal: document.getElementById('btn-close-patient-modal'),
  btnCancelPatientModal: document.getElementById('btn-cancel-patient-modal'),
  
  // Toast
  toastContainer: document.getElementById('toast-container')
};

// Set tanggal periksa ke hari ini secara default
const todayStr = new Date().toISOString().split('T')[0];
if (DOM.regTanggal) DOM.regTanggal.value = todayStr;

// ==========================================
// UTILITY FUNCTIONS
// ==========================================
function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let icon = '<i class="fa-solid fa-circle-check"></i>';
  if (type === 'error') icon = '<i class="fa-solid fa-circle-exclamation"></i>';
  if (type === 'warning') icon = '<i class="fa-solid fa-triangle-exclamation"></i>';
  
  toast.innerHTML = `
    ${icon} 
    <span class="toast-message">${message}</span> 
    <button class="toast-close-btn" aria-label="Tutup Notifikasi">&times;</button>
  `;
  DOM.toastContainer.appendChild(toast);
  
  // Auto remove
  let removeTimeout = setTimeout(() => {
    dismissToast();
  }, 5000);

  function dismissToast() {
    clearTimeout(removeTimeout);
    if (toast.parentNode) {
      toast.classList.add('toast-out');
      toast.addEventListener('transitionend', () => {
        toast.remove();
      });
    }
  }

  // Close on button click
  const closeBtn = toast.querySelector('.toast-close-btn');
  closeBtn.addEventListener('click', dismissToast);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  return date.toLocaleDateString('id-ID', options);
}

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(amount);
}

// Mengecek apakah jam saat ini berada dalam rentang interval string (contoh: "15:00 - 21:00")
function isTimeInInterval(timeStr) {
  try {
    const parts = timeStr.split('-');
    if (parts.length !== 2) return false;
    
    const [startPart, endPart] = parts.map(p => p.trim());
    const [startH, startM] = startPart.split(':').map(Number);
    const [endH, endM] = endPart.split(':').map(Number);
    
    const now = new Date();
    const currentMin = now.getHours() * 60 + now.getMinutes();
    const startMin = startH * 60 + (startM || 0);
    const endMin = endH * 60 + (endM || 0);
    
    return currentMin >= startMin && currentMin < endMin;
  } catch (e) {
    console.error('Error parsing time interval:', e);
    return false;
  }
}

// Menentukan status buka/tutup klinik secara real-time
function getLiveStatus() {
  if (!state.schedule) return { status: 'Tutup', desc: 'Memuat...' };
  
  const { status, notes, days } = state.schedule;
  
  // Jika perawat melakukan manual override (Buka/Tutup paksa)
  if (status === 'Buka') {
    return { status: 'Buka', desc: notes || 'Klinik Buka (Ditetapkan manual oleh perawat).' };
  }
  if (status === 'Tutup') {
    return { status: 'Tutup', desc: notes || 'Klinik Tutup (Ditetapkan manual oleh perawat).' };
  }
  
  // Status 'Otomatis' (Sesuai jam operasional real-time)
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 = Minggu, 1-6 = Senin-Sabtu
  
  let matchingDay = null;
  if (dayOfWeek === 0) {
    // Hari Minggu
    matchingDay = days.find(d => d.day.toLowerCase().includes('minggu'));
  } else {
    // Hari Senin - Sabtu
    matchingDay = days.find(d => d.day.toLowerCase().includes('sabtu') || d.day.toLowerCase().includes('senin'));
  }
  
  if (matchingDay && matchingDay.active && isTimeInInterval(matchingDay.time)) {
    return { 
      status: 'Buka', 
      desc: notes || `Klinik Buka (Otomatis aktif sampai jam ${matchingDay.time.split('-')[1].trim()}).` 
    };
  }
  
  const timeInfo = matchingDay ? ` (Jam operasional hari ini: ${matchingDay.time})` : '';
  return { 
    status: 'Tutup', 
    desc: notes || `Klinik Tutup${timeInfo}. Silakan mendaftar saat jam buka.` 
  };
}

// ==========================================
// SUBMIT BUTTON STATE (DISABLE WHEN CLOSED)
// ==========================================
function updateSubmitButtonState(clinicStatus) {
  const btn = DOM.btnSubmitRegistration;
  const warning = DOM.submitClosedWarning;
  if (!btn || !warning) return;
  
  if (clinicStatus === 'Tutup') {
    btn.disabled = true;
    btn.classList.add('btn-disabled');
    btn.innerHTML = '<i class="fa-solid fa-ban"></i> Pendaftaran Ditutup';
    warning.classList.remove('hidden');
  } else {
    btn.disabled = false;
    btn.classList.remove('btn-disabled');
    btn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim Pendaftaran';
    warning.classList.add('hidden');
  }
}

// ==========================================
// AUTHENTICATION LOGIC
// ==========================================
function checkAuth() {
  if (state.token) {
    // Nurse is logged in
    DOM.loginIcon.className = 'fa-solid fa-sign-out-alt';
    DOM.loginText.innerText = 'Logout Perawat';
    DOM.btnNavLogin.className = 'btn btn-accent';
    DOM.publicView.classList.add('hidden');
    DOM.nurseView.classList.remove('hidden');
    DOM.linkDaftar.classList.add('hidden');
    DOM.linkJadwal.classList.add('hidden');
    
    // Load dashboard data
    fetchPatients();
  } else {
    // Public View
    DOM.loginIcon.className = 'fa-solid fa-user-md';
    DOM.loginText.innerText = 'Login Perawat';
    DOM.btnNavLogin.className = 'btn btn-primary';
    DOM.publicView.classList.remove('hidden');
    DOM.nurseView.classList.add('hidden');
    DOM.linkDaftar.classList.remove('hidden');
    DOM.linkJadwal.classList.remove('hidden');
  }
}

function handleLogin(e) {
  e.preventDefault();
  const username = DOM.loginUsername.value;
  const password = DOM.loginPassword.value;
  
  if (username === NURSE_USERNAME && password === NURSE_PASSWORD) {
    state.token = 'widan_authenticated_token';
    localStorage.setItem('nurse_token', state.token);
    
    // Reset form & close modal
    DOM.loginForm.reset();
    DOM.loginErrorMsg.classList.add('hidden');
    DOM.loginModal.classList.remove('active');
    
    showToast('Login berhasil sebagai perawat!', 'success');
    checkAuth();
  } else {
    DOM.loginErrorMsg.classList.remove('hidden');
    DOM.loginErrorMsg.innerText = 'Username atau password salah!';
  }
}

function handleLogout() {
  state.token = null;
  localStorage.removeItem('nurse_token');
  showToast('Anda telah logout.', 'info');
  checkAuth();
}

// ==========================================
// SCHEDULE & CLINIC STATUS (HYBRID STORAGE)
// ==========================================
async function fetchSchedule() {
  // Jadwal default baru:
  // - Senin-Sabtu: 15:00 - 21:00
  // - Minggu: 07:00 - 21:00
  const defaultSchedule = {
    id: 1,
    status: 'Otomatis', // Default Otomatis sesuai jam operasional
    notes: '',
    days: [
      { day: 'Senin - Sabtu', time: '15:00 - 21:00', active: true },
      { day: 'Minggu', time: '07:00 - 21:00', active: true }
    ]
  };

  if (supabaseClient) {
    // Menggunakan Supabase
    try {
      const { data, error } = await supabaseClient
        .from('schedule')
        .select('*')
        .eq('id', 1)
        .maybeSingle();
        
      if (error) throw error;
      
      if (!data) {
        await supabaseClient.from('schedule').insert([defaultSchedule]);
        state.schedule = defaultSchedule;
      } else {
        // Migrasi jika di Supabase masih data lama (3 baris)
        if (data.days && (data.days.length > 2 || data.days.some(d => d.day.includes('Hari Libur')))) {
          await supabaseClient.from('schedule').update(defaultSchedule).eq('id', 1);
          state.schedule = defaultSchedule;
        } else {
          state.schedule = data;
        }
      }
    } catch (error) {
      console.error('Error fetching schedule from Supabase:', error);
      showToast('Gagal memuat jadwal dari database cloud.', 'error');
    }
  } else {
    // Fallback: Menggunakan LocalStorage
    const localData = localStorage.getItem('widan_schedule');
    if (localData) {
      const parsed = JSON.parse(localData);
      // Migrasi jika di LocalStorage masih data lama (3 baris)
      if (parsed.days && (parsed.days.length > 2 || parsed.days.some(d => d.day.includes('Hari Libur')))) {
        localStorage.setItem('widan_schedule', JSON.stringify(defaultSchedule));
        state.schedule = defaultSchedule;
      } else {
        state.schedule = parsed;
      }
    } else {
      localStorage.setItem('widan_schedule', JSON.stringify(defaultSchedule));
      state.schedule = defaultSchedule;
    }
  }
  
  renderSchedule();
}

function renderSchedule() {
  if (!state.schedule) return;
  
  const { status, notes, days } = state.schedule;
  
  // 1. Tentukan Status Buka/Tutup Secara Real-Time
  const live = getLiveStatus();
  
  DOM.clinicStatusBadge.className = 'status-badge';
  if (live.status === 'Buka') {
    DOM.clinicStatusBadge.classList.add('buka');
    DOM.clinicStatusText.innerText = 'BUKA';
    DOM.clinicStatusCard.style.borderLeftColor = 'var(--color-teal)';
  } else {
    DOM.clinicStatusBadge.classList.add('tutup');
    DOM.clinicStatusText.innerText = 'TUTUP';
    DOM.clinicStatusCard.style.borderLeftColor = 'var(--color-red)';
  }
  DOM.clinicStatusDesc.innerText = live.desc;
  
  // Toggle submit button based on clinic status
  updateSubmitButtonState(live.status);
  
  // 2. Render Public Schedule Card
  DOM.publicScheduleList.innerHTML = '';
  days.forEach(item => {
    const div = document.createElement('div');
    div.className = `schedule-item ${item.active ? 'active' : 'inactive'}`;
    
    div.innerHTML = `
      <span class="schedule-day">${item.day}</span>
      <span class="schedule-time">${item.time}</span>
    `;
    DOM.publicScheduleList.appendChild(div);
  });
  
  DOM.publicScheduleNotes.innerText = notes || 'Sistem akan otomatis TUTUP setelah jam 21:00.';
  
  // 3. Render Nurse Schedule Manager
  if (state.token) {
    DOM.schStatus.value = status; // Status asli (Otomatis/Buka/Tutup)
    DOM.schNotes.value = notes || '';
    
    DOM.schDaysContainer.innerHTML = '';
    days.forEach((item, index) => {
      const row = document.createElement('div');
      row.className = 'sch-day-row';
      row.innerHTML = `
        <span class="sch-day-label">${item.day}</span>
        <input type="text" class="sch-day-time" data-index="${index}" value="${item.time}">
        <label class="switch-container" style="display: flex; justify-content: flex-end; cursor: pointer;">
          <input type="checkbox" class="sch-day-active" data-index="${index}" ${item.active ? 'checked' : ''}>
          <span style="font-size: 0.8rem; margin-left: 5px;">${item.active ? 'Aktif' : 'Tutup'}</span>
        </label>
      `;
      DOM.schDaysContainer.appendChild(row);
      
      const checkbox = row.querySelector('.sch-day-active');
      checkbox.addEventListener('change', (e) => {
        const textSpan = checkbox.nextElementSibling;
        textSpan.innerText = e.target.checked ? 'Aktif' : 'Tutup';
      });
    });
  }
}

async function saveSchedule(e) {
  e.preventDefault();
  
  const updatedDays = [];
  const timeInputs = DOM.schDaysContainer.querySelectorAll('.sch-day-time');
  const activeCheckboxes = DOM.schDaysContainer.querySelectorAll('.sch-day-active');
  
  state.schedule.days.forEach((item, index) => {
    updatedDays.push({
      day: item.day,
      time: timeInputs[index].value,
      active: activeCheckboxes[index].checked
    });
  });
  
  const payload = {
    status: DOM.schStatus.value,
    notes: DOM.schNotes.value,
    days: updatedDays
  };
  
  if (supabaseClient) {
    // Simpan ke Supabase
    try {
      const { error } = await supabaseClient
        .from('schedule')
        .update(payload)
        .eq('id', 1);
        
      if (error) throw error;
      
      showToast('Jadwal berhasil diperbarui di Cloud!', 'success');
      state.schedule = { ...state.schedule, ...payload };
      renderSchedule();
    } catch (error) {
      console.error('Error saving schedule:', error);
      showToast('Gagal menyimpan jadwal ke database cloud.', 'error');
    }
  } else {
    // Simpan ke LocalStorage
    localStorage.setItem('widan_schedule', JSON.stringify(payload));
    state.schedule = payload;
    renderSchedule();
    showToast('Jadwal berhasil diperbarui (Disimpan Lokal)!', 'success');
  }
}

// ==========================================
// PATIENT REGISTRATION (HYBRID STORAGE)
// ==========================================
async function handlePatientRegister(e) {
  e.preventDefault();
  
  const live = getLiveStatus();
  if (live.status === 'Tutup') {
    showToast('Pendaftaran tidak dapat dilakukan saat klinik sedang TUTUP.', 'error');
    return;
  }

  const tanggal = DOM.regTanggal.value;
  const nama = DOM.regNama.value;
  const umur = DOM.regUmur.value;
  const alamat = DOM.regAlamat.value;
  const nohp = DOM.regNohp.value;
  const keluhan = DOM.regKeluhan.value;
  const dateStr = tanggal.replace(/-/g, '');

  if (supabaseClient) {
    // Menggunakan Supabase
    try {
      const { count, error: countError } = await supabaseClient
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .eq('tanggal', tanggal);
        
      if (countError) throw countError;
      
      const nextSeq = (count || 0) + 1;
      const seqStr = String(nextSeq).padStart(3, '0');
      const nomer = `REG-${dateStr}-${seqStr}`;

      const newPatient = {
        tanggal,
        nomer,
        nama,
        umur: parseInt(umur, 10),
        alamat,
        nohp,
        keluhan,
        terapi: '-',
        harga_obat: 0,
        askep_subjektif: '',
        askep_objektif: '',
        askep_diagnosa: '',
        askep_intervensi: '',
        askep_implementasi: '',
        askep_evaluasi: ''
      };

      const { data, error } = await supabaseClient
        .from('patients')
        .insert([newPatient])
        .select()
        .single();

      if (error) throw error;

      showToast('Registrasi berhasil di Cloud!', 'success');
      DOM.patientRegisterForm.reset();
      DOM.regTanggal.value = todayStr;
      showReceipt(data);
    } catch (error) {
      console.error('Registration error:', error);
      showToast('Gagal menyimpan pendaftaran ke cloud.', 'error');
    }
  } else {
    // Menggunakan LocalStorage
    const localPatients = JSON.parse(localStorage.getItem('widan_patients') || '[]');
    const patientsOnDate = localPatients.filter(p => p.tanggal === tanggal);
    const nextSeq = patientsOnDate.length + 1;
    const seqStr = String(nextSeq).padStart(3, '0');
    const nomer = `REG-${dateStr}-${seqStr}`;

    const newPatient = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      tanggal,
      nomer,
      nama,
      umur: parseInt(umur, 10),
      alamat,
      nohp,
      keluhan,
      terapi: '-',
      harga_obat: 0,
      askep_subjektif: '',
      askep_objektif: '',
      askep_diagnosa: '',
      askep_intervensi: '',
      askep_implementasi: '',
      askep_evaluasi: ''
    };

    localPatients.push(newPatient);
    localStorage.setItem('widan_patients', JSON.stringify(localPatients));
    
    showToast('Registrasi berhasil (Tersimpan Lokal)!', 'success');
    DOM.patientRegisterForm.reset();
    DOM.regTanggal.value = todayStr;
    showReceipt(newPatient);
  }
}

function showReceipt(patient) {
  DOM.recNumber.innerText = patient.nomer;
  DOM.recDate.innerText = formatDate(patient.tanggal);
  DOM.recName.innerText = patient.nama;
  DOM.recAge.innerText = `${patient.umur} Tahun`;
  DOM.recAddress.innerText = patient.alamat;
  DOM.recNohp.innerText = patient.nohp || '-';
  DOM.recComplaint.innerText = patient.keluhan;
  
  DOM.receiptModal.classList.add('active');
}

// ==========================================
// PATIENT MANAGEMENT (NURSE CRUD - HYBRID)
// ==========================================
async function fetchPatients() {
  if (!state.token) return;
  
  if (supabaseClient) {
    try {
      const { data, error } = await supabaseClient
        .from('patients')
        .select('*')
        .order('tanggal', { ascending: false })
        .order('nomer', { ascending: false });
        
      if (error) throw error;
      
      state.patients = data;
      renderPatients();
    } catch (error) {
      console.error('Error fetching patients:', error);
      showToast('Gagal memuat data pasien.', 'error');
    }
  } else {
    const localPatients = JSON.parse(localStorage.getItem('widan_patients') || '[]');
    localPatients.sort((a, b) => {
      if (b.tanggal !== a.tanggal) {
        return new Date(b.tanggal) - new Date(a.tanggal);
      }
      return b.nomer.localeCompare(a.nomer);
    });
    state.patients = localPatients;
    renderPatients();
  }
}

function renderPatients() {
  const tbody = DOM.patientsTableBody;
  const cardContainer = DOM.patientsCardsMobileContainer;
  tbody.innerHTML = '';
  cardContainer.innerHTML = '';
  
  const filtered = state.patients.filter(patient => {
    const matchesSearch = 
      patient.nama.toLowerCase().includes(state.filters.search.toLowerCase()) ||
      patient.nomer.toLowerCase().includes(state.filters.search.toLowerCase());
      
    const matchesDate = !state.filters.date || patient.tanggal === state.filters.date;
    
    return matchesSearch && matchesDate;
  });
  
  DOM.patientCount.innerText = `${filtered.length} Pasien`;
  
  if (filtered.length === 0) {
    DOM.patientsEmptyState.classList.remove('hidden');
    return;
  } else {
    DOM.patientsEmptyState.classList.add('hidden');
  }
  
  filtered.forEach(p => {
    // Check if any askep data is filled
    const hasAskep = p.askep_subjektif || p.askep_objektif || p.askep_diagnosa || p.askep_intervensi || p.askep_implementasi || p.askep_evaluasi;
    const askepBadge = hasAskep 
      ? '<span class="askep-badge-filled" title="Asuhan Keperawatan sudah diisi"><i class="fa-solid fa-clipboard-check"></i></span>' 
      : '<span class="askep-badge-empty" title="Askep belum diisi"><i class="fa-regular fa-clipboard"></i></span>';
    
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><span class="reg-badge">${p.nomer}</span></td>
      <td><span class="table-date">${formatDate(p.tanggal)}</span></td>
      <td class="font-bold">${p.nama} ${askepBadge}</td>
      <td>${p.umur} Thn</td>
      <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${p.alamat}">${p.alamat}</td>
      <td style="white-space: nowrap;">${p.nohp || '-'}</td>
      <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${p.keluhan}">${p.keluhan}</td>
      <td style="max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${p.terapi}">${p.terapi}</td>
      <td class="font-bold text-teal">${formatRupiah(p.harga_obat || 0)}</td>
      <td>
        <div class="table-actions">
          ${hasAskep ? `<button class="btn btn-teal-outline btn-icon btn-sm-action btn-toggle-askep" data-id="${p.id}" title="Lihat Asuhan Keperawatan"><i class="fa-solid fa-notes-medical"></i></button>` : ''}
          <button class="btn btn-secondary btn-icon btn-sm-action btn-edit-patient" data-id="${p.id}" title="Edit/Pemeriksaan">
            <i class="fa-solid fa-user-pen"></i>
          </button>
          <button class="btn btn-danger btn-icon btn-sm-action btn-delete-patient" data-id="${p.id}" title="Hapus Pasien">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
    
    // Askep detail row (hidden by default)
    if (hasAskep) {
      const askepTr = document.createElement('tr');
      askepTr.className = 'askep-detail-row hidden';
      askepTr.id = `askep-row-${p.id}`;
      askepTr.innerHTML = `
        <td colspan="10">
          <div class="askep-detail-panel">
            <div class="askep-detail-title"><i class="fa-solid fa-clipboard-check"></i> Asuhan Keperawatan — ${p.nama}</div>
            <div class="askep-detail-grid">
              ${p.askep_subjektif ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-comment-medical"></i> S (Subjektif)</span><p>${p.askep_subjektif}</p></div>` : ''}
              ${p.askep_objektif ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-heart-pulse"></i> O (Objektif)</span><p>${p.askep_objektif}</p></div>` : ''}
              ${p.askep_diagnosa ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-stethoscope"></i> Diagnosa</span><p>${p.askep_diagnosa}</p></div>` : ''}
              ${p.askep_intervensi ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-list-check"></i> Intervensi</span><p>${p.askep_intervensi}</p></div>` : ''}
              ${p.askep_implementasi ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-hand-holding-medical"></i> Implementasi</span><p>${p.askep_implementasi}</p></div>` : ''}
              ${p.askep_evaluasi ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-chart-line"></i> Evaluasi</span><p>${p.askep_evaluasi}</p></div>` : ''}
            </div>
          </div>
        </td>
      `;
      tbody.appendChild(askepTr);
    }
    
    // Mobile card
    const card = document.createElement('div');
    card.className = 'patient-mobile-card';
    card.innerHTML = `
      <div class="pmc-header">
        <span class="reg-badge">${p.nomer}</span>
        <span class="table-date">${formatDate(p.tanggal)}</span>
      </div>
      <div class="pmc-body">
        <div class="pmc-row">
          <span class="pmc-label">Nama:</span>
          <span class="pmc-value font-bold">${p.nama} (${p.umur} Thn)</span>
        </div>
        <div class="pmc-row">
          <span class="pmc-label">Alamat:</span>
          <span class="pmc-value-textarea">${p.alamat}</span>
        </div>
        <div class="pmc-row">
          <span class="pmc-label">No. HP:</span>
          <span class="pmc-value">${p.nohp || '-'}</span>
        </div>
        <div class="pmc-row">
          <span class="pmc-label">Keluhan:</span>
          <span class="pmc-value-textarea">${p.keluhan}</span>
        </div>
        <div class="pmc-row">
          <span class="pmc-label">KIE/Terapi:</span>
          <span class="pmc-value-textarea text-pink">${p.terapi}</span>
        </div>
        <div class="pmc-row">
          <span class="pmc-label">Biaya:</span>
          <span class="pmc-value text-teal font-bold">${formatRupiah(p.harga_obat || 0)}</span>
        </div>
      </div>
      ${hasAskep ? `
      <div class="pmc-askep-section">
        <button class="btn btn-teal-outline btn-sm-action btn-toggle-askep-mobile" data-id="${p.id}">
          <i class="fa-solid fa-notes-medical"></i> Lihat Asuhan Keperawatan
        </button>
        <div class="pmc-askep-detail hidden" id="askep-mobile-${p.id}">
          <div class="askep-detail-panel">
            <div class="askep-detail-grid">
              ${p.askep_subjektif ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-comment-medical"></i> S (Subjektif)</span><p>${p.askep_subjektif}</p></div>` : ''}
              ${p.askep_objektif ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-heart-pulse"></i> O (Objektif)</span><p>${p.askep_objektif}</p></div>` : ''}
              ${p.askep_diagnosa ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-stethoscope"></i> Diagnosa</span><p>${p.askep_diagnosa}</p></div>` : ''}
              ${p.askep_intervensi ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-list-check"></i> Intervensi</span><p>${p.askep_intervensi}</p></div>` : ''}
              ${p.askep_implementasi ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-hand-holding-medical"></i> Implementasi</span><p>${p.askep_implementasi}</p></div>` : ''}
              ${p.askep_evaluasi ? `<div class="askep-detail-item"><span class="askep-detail-label"><i class="fa-solid fa-chart-line"></i> Evaluasi</span><p>${p.askep_evaluasi}</p></div>` : ''}
            </div>
          </div>
        </div>
      </div>
      ` : ''}
      <div class="pmc-actions">
        <button class="btn btn-secondary btn-sm-action btn-edit-patient" data-id="${p.id}">
          <i class="fa-solid fa-user-pen"></i> Periksa / Edit
        </button>
        <button class="btn btn-danger btn-sm-action btn-delete-patient" data-id="${p.id}">
          <i class="fa-solid fa-trash-can"></i> Hapus
        </button>
      </div>
    `;
    cardContainer.appendChild(card);
  });
  
  // Event: Toggle askep detail row (desktop)
  document.querySelectorAll('.btn-toggle-askep').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const row = document.getElementById(`askep-row-${id}`);
      if (row) {
        row.classList.toggle('hidden');
        const icon = btn.querySelector('i');
        if (row.classList.contains('hidden')) {
          icon.className = 'fa-solid fa-notes-medical';
        } else {
          icon.className = 'fa-solid fa-chevron-up';
        }
      }
    });
  });

  // Event: Toggle askep detail (mobile)
  document.querySelectorAll('.btn-toggle-askep-mobile').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const detail = document.getElementById(`askep-mobile-${id}`);
      if (detail) {
        detail.classList.toggle('hidden');
        const icon = btn.querySelector('i');
        if (detail.classList.contains('hidden')) {
          icon.className = 'fa-solid fa-notes-medical';
          btn.innerHTML = '<i class="fa-solid fa-notes-medical"></i> Lihat Asuhan Keperawatan';
        } else {
          icon.className = 'fa-solid fa-chevron-up';
          btn.innerHTML = '<i class="fa-solid fa-chevron-up"></i> Tutup Asuhan Keperawatan';
        }
      }
    });
  });

  document.querySelectorAll('.btn-edit-patient').forEach(btn => {
    btn.addEventListener('click', () => openPatientModal('edit', btn.getAttribute('data-id')));
  });
  
  document.querySelectorAll('.btn-delete-patient').forEach(btn => {
    btn.addEventListener('click', () => handleDeletePatient(btn.getAttribute('data-id')));
  });
}

function openPatientModal(mode, patientId = null) {
  state.currentModalMode = mode;
  DOM.patientModalForm.reset();
  
  if (mode === 'add') {
    DOM.patientModalTitle.innerText = 'Tambah Pasien Baru (Manual)';
    DOM.modalNomerGroup.classList.add('hidden');
    DOM.modalPatientId.value = '';
    DOM.modalPatientTanggal.value = todayStr;
    DOM.modalPatientTerapi.value = '-';
    DOM.modalPatientHarga.value = '0';
    DOM.modalPatientTanggal.removeAttribute('readonly');
  } else if (mode === 'edit' && patientId) {
    const patient = state.patients.find(p => p.id === patientId);
    if (!patient) return;
    
    DOM.patientModalTitle.innerText = 'Edit & Hasil Pemeriksaan Pasien';
    DOM.modalNomerGroup.classList.remove('hidden');
    
    DOM.modalPatientId.value = patient.id;
    DOM.modalPatientNomer.value = patient.nomer;
    DOM.modalPatientTanggal.value = patient.tanggal;
    DOM.modalPatientNama.value = patient.nama;
    DOM.modalPatientUmur.value = patient.umur;
    DOM.modalPatientAlamat.value = patient.alamat;
    DOM.modalPatientKeluhan.value = patient.keluhan;
    DOM.modalPatientTerapi.value = patient.terapi || '-';
    DOM.modalPatientHarga.value = patient.harga_obat || 0;
    DOM.modalPatientNohp.value = patient.nohp || '';
    // Populate Asuhan Keperawatan fields
    DOM.modalAskepSubjektif.value = patient.askep_subjektif || '';
    DOM.modalAskepObjektif.value = patient.askep_objektif || '';
    DOM.modalAskepDiagnosa.value = patient.askep_diagnosa || '';
    DOM.modalAskepIntervensi.value = patient.askep_intervensi || '';
    DOM.modalAskepImplementasi.value = patient.askep_implementasi || '';
    DOM.modalAskepEvaluasi.value = patient.askep_evaluasi || '';
  }
  
  DOM.patientModal.classList.add('active');
}

async function handlePatientModalSubmit(e) {
  e.preventDefault();
  
  const id = DOM.modalPatientId.value;
  const tanggal = DOM.modalPatientTanggal.value;
  const nama = DOM.modalPatientNama.value;
  const umur = DOM.modalPatientUmur.value;
  const alamat = DOM.modalPatientAlamat.value;
  const keluhan = DOM.modalPatientKeluhan.value;
  const terapi = DOM.modalPatientTerapi.value;
  const hargaObat = DOM.modalPatientHarga.value;
  const nohp = DOM.modalPatientNohp.value;
  // Asuhan Keperawatan
  const askepSubjektif = DOM.modalAskepSubjektif.value;
  const askepObjektif = DOM.modalAskepObjektif.value;
  const askepDiagnosa = DOM.modalAskepDiagnosa.value;
  const askepIntervensi = DOM.modalAskepIntervensi.value;
  const askepImplementasi = DOM.modalAskepImplementasi.value;
  const askepEvaluasi = DOM.modalAskepEvaluasi.value;
  
  if (supabaseClient) {
    try {
      if (state.currentModalMode === 'add') {
        const dateStr = tanggal.replace(/-/g, '');
        const { count, error: countError } = await supabaseClient
          .from('patients')
          .select('*', { count: 'exact', head: true })
          .eq('tanggal', tanggal);
          
        if (countError) throw countError;
        
        const nextSeq = (count || 0) + 1;
        const seqStr = String(nextSeq).padStart(3, '0');
        const nomer = `REG-${dateStr}-${seqStr}`;
        
        const { error } = await supabaseClient
          .from('patients')
          .insert([{
            tanggal,
            nomer,
            nama,
            umur: parseInt(umur, 10),
            alamat,
            nohp,
            keluhan,
            terapi: terapi || '-',
            harga_obat: parseFloat(hargaObat) || 0,
            askep_subjektif: askepSubjektif,
            askep_objektif: askepObjektif,
            askep_diagnosa: askepDiagnosa,
            askep_intervensi: askepIntervensi,
            askep_implementasi: askepImplementasi,
            askep_evaluasi: askepEvaluasi
          }]);
          
        if (error) throw error;
        showToast('Pasien berhasil ditambahkan di Cloud!', 'success');
      } else {
        const { error } = await supabaseClient
          .from('patients')
          .update({
            tanggal,
            nama,
            umur: parseInt(umur, 10),
            alamat,
            nohp,
            keluhan,
            terapi: terapi || '-',
            harga_obat: parseFloat(hargaObat) || 0,
            askep_subjektif: askepSubjektif,
            askep_objektif: askepObjektif,
            askep_diagnosa: askepDiagnosa,
            askep_intervensi: askepIntervensi,
            askep_implementasi: askepImplementasi,
            askep_evaluasi: askepEvaluasi
          })
          .eq('id', id);
          
        if (error) throw error;
        showToast('Data pasien berhasil diperbarui di Cloud!', 'success');
      }
      
      DOM.patientModal.classList.remove('active');
      fetchPatients();
    } catch (error) {
      console.error('Error saving patient:', error);
      showToast('Gagal menyimpan data pasien ke cloud.', 'error');
    }
  } else {
    const localPatients = JSON.parse(localStorage.getItem('widan_patients') || '[]');
    
    if (state.currentModalMode === 'add') {
      const dateStr = tanggal.replace(/-/g, '');
      const patientsOnDate = localPatients.filter(p => p.tanggal === tanggal);
      const nextSeq = patientsOnDate.length + 1;
      const seqStr = String(nextSeq).padStart(3, '0');
      const nomer = `REG-${dateStr}-${seqStr}`;
      
      const newPatient = {
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        tanggal,
        nomer,
        nama,
        umur: parseInt(umur, 10),
        alamat,
        nohp,
        keluhan,
        terapi: terapi || '-',
        harga_obat: parseFloat(hargaObat) || 0,
        askep_subjektif: askepSubjektif,
        askep_objektif: askepObjektif,
        askep_diagnosa: askepDiagnosa,
        askep_intervensi: askepIntervensi,
        askep_implementasi: askepImplementasi,
        askep_evaluasi: askepEvaluasi
      };
      
      localPatients.push(newPatient);
      showToast('Pasien berhasil ditambahkan (Lokal)!', 'success');
    } else {
      const index = localPatients.findIndex(p => p.id === id);
      if (index !== -1) {
        localPatients[index] = {
          ...localPatients[index],
          tanggal,
          nama,
          umur: parseInt(umur, 10),
          alamat,
          nohp,
          keluhan,
          terapi: terapi || '-',
          harga_obat: parseFloat(hargaObat) || 0,
          askep_subjektif: askepSubjektif,
          askep_objektif: askepObjektif,
          askep_diagnosa: askepDiagnosa,
          askep_intervensi: askepIntervensi,
          askep_implementasi: askepImplementasi,
          askep_evaluasi: askepEvaluasi
        };
        showToast('Data pasien berhasil diperbarui (Lokal)!', 'success');
      }
    }
    
    localStorage.setItem('widan_patients', JSON.stringify(localPatients));
    DOM.patientModal.classList.remove('active');
    fetchPatients();
  }
}

async function handleDeletePatient(id) {
  const patient = state.patients.find(p => p.id === id);
  if (!patient) return;
  
  if (confirm(`Apakah Anda yakin ingin menghapus data pasien "${patient.nama}" (${patient.nomer})?`)) {
    if (supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('patients')
          .delete()
          .eq('id', id);
          
        if (error) throw error;
        
        showToast('Data pasien berhasil dihapus di Cloud.', 'success');
        fetchPatients();
      } catch (error) {
        console.error('Error deleting patient:', error);
        showToast('Gagal menghapus data dari database cloud.', 'error');
      }
    } else {
      const localPatients = JSON.parse(localStorage.getItem('widan_patients') || '[]');
      const filtered = localPatients.filter(p => p.id !== id);
      localStorage.setItem('widan_patients', JSON.stringify(filtered));
      showToast('Data pasien berhasil dihapus (Lokal).', 'success');
      fetchPatients();
    }
  }
}

// ==========================================
// EVENT LISTENERS & INITIALIZATION
// ==========================================
function initEvents() {
  // Toggle Menu Hamburger di HP
  DOM.menuToggleBtn.addEventListener('click', () => {
    DOM.navLinksContainer.classList.toggle('active');
    const icon = DOM.menuToggleBtn.querySelector('i');
    if (DOM.navLinksContainer.classList.contains('active')) {
      icon.className = 'fa-solid fa-xmark';
    } else {
      icon.className = 'fa-solid fa-bars';
    }
  });

  // Tutup menu hamburger saat salah satu link diklik
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      DOM.navLinksContainer.classList.remove('active');
      DOM.menuToggleBtn.querySelector('i').className = 'fa-solid fa-bars';
    });
  });

  // Tombol Login di Navbar
  DOM.btnNavLogin.addEventListener('click', () => {
    if (state.token) {
      if (confirm('Apakah Anda yakin ingin logout?')) {
        handleLogout();
      }
    } else {
      DOM.loginModal.classList.add('active');
      DOM.loginUsername.focus();
    }
  });

  // Tombol Tutup Modals
  DOM.btnCloseLoginModal.addEventListener('click', () => {
    DOM.loginModal.classList.remove('active');
  });
  
  DOM.btnCloseReceipt.addEventListener('click', () => {
    DOM.receiptModal.classList.remove('active');
  });
  
  DOM.btnClosePatientModal.addEventListener('click', () => {
    DOM.patientModal.classList.remove('active');
  });
  
  DOM.btnCancelPatientModal.addEventListener('click', () => {
    DOM.patientModal.classList.remove('active');
  });

  // Tutup modal jika diklik di luar area box modal
  window.addEventListener('click', (e) => {
    if (e.target === DOM.loginModal) DOM.loginModal.classList.remove('active');
    if (e.target === DOM.receiptModal) DOM.receiptModal.classList.remove('active');
    if (e.target === DOM.patientModal) DOM.patientModal.classList.remove('active');
  });

  // Cetak Struk Pendaftaran
  DOM.btnPrintReceipt.addEventListener('click', () => {
    window.print();
  });

  // Submit Formulir
  DOM.loginForm.addEventListener('submit', handleLogin);
  DOM.patientRegisterForm.addEventListener('submit', handlePatientRegister);
  DOM.scheduleManageForm.addEventListener('submit', saveSchedule);
  DOM.patientModalForm.addEventListener('submit', handlePatientModalSubmit);

  // Aksi Refresh Dashboard Perawat
  DOM.btnRefreshDashboard.addEventListener('click', () => {
    fetchPatients();
    fetchSchedule();
    showToast('Data diperbarui.', 'info');
  });

  // Tambah Pasien Baru secara manual
  DOM.btnAddPatientManual.addEventListener('click', () => {
    openPatientModal('add');
  });

  // Filter & Pencarian Pasien
  DOM.searchPatient.addEventListener('input', (e) => {
    state.filters.search = e.target.value;
    renderPatients();
  });

  DOM.filterDate.addEventListener('change', (e) => {
    state.filters.date = e.target.value;
    renderPatients();
  });

  DOM.btnClearDateFilter.addEventListener('click', () => {
    DOM.filterDate.value = '';
    state.filters.date = '';
    renderPatients();
  });
  
  // Timer interval 30 detik untuk mengecek waktu secara real-time dan memperbarui status Buka/Tutup di halaman
  setInterval(() => {
    if (state.schedule && state.schedule.status === 'Otomatis') {
      renderSchedule();
    }
  }, 30000);
}

// Inisialisasi awal saat halaman termuat
document.addEventListener('DOMContentLoaded', () => {
  initEvents();
  checkAuth();
  fetchSchedule();
});
