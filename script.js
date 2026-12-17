/**
 * ====================================================================
 * UNDANGAN PERNIKAHAN DIGITAL - MAYA & ALWI
 * Single Centralized Configuration & Full Interactive Engine
 * ====================================================================
 */

// ====================================================================
// URL Google Apps Script Web App untuk Google Spreadsheet
// Tempelkan URL Web App (/exec) dari Google Apps Script di sini:
// ====================================================================
const SPREADSHEET_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbwuA1sWGs9gwaEYic94FKdYBlgot45z-j42z5IDWYCSkP_bT7-98ACe8wLvtqT_L74F/exec";

// Helper untuk membaca Google Spreadsheet Web App URL (mendukung variabel, query string ?sheet=, atau localStorage)
function getSpreadsheetUrl() {
    if (SPREADSHEET_SCRIPT_URL && SPREADSHEET_SCRIPT_URL.trim() !== "") {
        return SPREADSHEET_SCRIPT_URL.trim();
    }
    try {
        const params = new URLSearchParams(window.location.search);
        const queryUrl = params.get('sheet') || params.get('sheet_url');
        if (queryUrl) {
            localStorage.setItem('wedding_spreadsheet_url', queryUrl);
            return queryUrl;
        }
    } catch (e) {}
    return localStorage.getItem('wedding_spreadsheet_url') || "";
}

const weddingData = {
    couple: {
        groom: {
            fullName: "Muh Alwi Julianto, S.Kom",
            shortName: "Alwi",
            title: "Mempelai Pria",
            parents: "Anak Pertama dari Bapak Iwan Yudiando & Ibu Almh. Sri Wahyuni",
            photo: "assets/foto/foto%20pria.jpeg",
            instagram: "https://www.instagram.com/moehammadalwij/",
            instagramUser: "@moehammadalwij"
        },
        bride: {
            fullName: "Sitti Sumayya, S.Hum",
            shortName: "Maya",
            title: "Mempelai Wanita",
            parents: "Anak Kedua dari Bapak Muhammad Edy Amin & Ibu Nety",
            photo: "assets/foto/foto%20wanita.jpeg",
            instagram: "https://www.instagram.com/mayavine_/",
            instagramUser: "@mayavine_"
        },
        combinedName: "Maya & Alwi",
        dateRange: "Minggu, 03 Januari 2027",
        mainDate: "Minggu, 3 Januari 2027"
    },
    
    // Target Waktu Hitung Mundur: 3 Januari 2027, 10:00 WITA (UTC+8)
    countdown: {
        year: 2027,
        month: 0, // Bulan ke-0 (Januari, 0-indexed)
        day: 3,
        hour: 10,
        minute: 0,
        second: 0,
        targetTimestamp: new Date("2027-01-03T10:00:00+08:00").getTime()
    },

    quote: {
        bismillah: "بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ",
        arabic: "وَمِنْ اٰيٰتِهٖٓ اَنْ خَلَقَ لَكُمْ مِّنْ اَنْفُسِكُمْ اَزْوَاجًا لِّتَسْكُنُوْٓا اِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَّوَدَّةً وَّرَحْمَةً ۗاِنَّ فِيْ ذٰلِكَ لَاٰيٰتٍ لِّقَوْمٍ يَّتَفَكَّرُوْنَ",
        text: '"Dan di antara tanda-tanda (kebesaran)-Nya ialah Dia menciptakan pasangan-pasangan untukmu dari jenismu sendiri, agar kamu cenderung dan merasa tenteram kepadanya, dan Dia menjadikan di antaramu rasa kasih dan sayang. Sungguh, pada yang demikian itu benar-benar terdapat tanda-tanda (kebesaran Allah) bagi kaum yang berpikir."',
        source: "QS. Ar-Rum : 21"
    },

    events: {
        akad: {
            title: "Akad Nikah",
            date: "Minggu, 3 Januari 2027",
            time: "Pukul 10:00 WITA",
            locationName: "Gedung LL Center",
            locationAddress: "Jl. Tamangapa Raya, Kota Makassar, Sulawesi Selatan",
            mapsQuery: "https://www.google.com/maps/search/?api=1&query=Gedung+LL+Center,+Jl.+Tamangapa+Raya,+Makassar"
        },
        resepsi: {
            title: "Resepsi Pernikahan",
            date: "Minggu, 3 Januari 2027",
            time: "Pukul 11:30 WITA - Selesai",
            locationName: "Gedung LL Center",
            locationAddress: "Jl. Tamangapa Raya, Kota Makassar, Sulawesi Selatan",
            mapsQuery: "https://www.google.com/maps/search/?api=1&query=Gedung+LL+Center,+Jl.+Tamangapa+Raya,+Makassar"
        }
    },

    bankAccounts: [
        {
            bank: "BNI",
            bankClass: "bni",
            accountNumber: "1209138924",
            accountHolder: "MUH ALWI JULIANTO",
            elementId: "rek-bni"
        }
    ],

    gallery: [],

    defaultWishes: []
};

// ====================================================================
// 2. PARSING PARAMETER NAMA TAMU DARI URL (?to=... atau ?nama=...)
// Mendukung tanda '&', spasi '+', dan nama panjang tanpa batas kata
// ====================================================================
function initGuestName() {
    const search = window.location.search || '';
    const href = window.location.href || '';
    const guestNameEl = document.getElementById('guestName');
    const rsvpNameInput = document.getElementById('wishes-name');

    let raw = '';

    // 1. Ekstrak string nama secara utuh (termasuk karakter '&' yang biasanya terpotong oleh URLSearchParams)
    const match = (search || href).match(/[?&](?:to|nama|u|tamu|undangan)=([^#]*)/i);
    if (match && match[1]) {
        raw = match[1];
        // Pisahkan jika ada parameter sistem lain seperti &sheet= atau &open=
        const splitByKnown = raw.split(/&(?:sheet|sheet_url|open)=/i);
        raw = splitByKnown[0];
    } else {
        try {
            const urlParams = new URLSearchParams(search);
            raw = urlParams.get('to') || urlParams.get('nama') || urlParams.get('u') || urlParams.get('tamu') || '';
        } catch (e) {}
    }

    let formattedName = "Tamu Undangan";

    if (raw && raw.trim() !== "") {
        // Amankan '%2B' (literal tanda tambah) agar tidak tertukar dengan spasi
        let processed = raw.replace(/%2B/gi, '___PLUS_CHAR___');

        // Decode URL encoding secara aman
        try {
            processed = decodeURIComponent(processed);
        } catch (e) {
            try {
                processed = decodeURIComponent(processed.replace(/%(?![0-9a-fA-F]{2})/g, '%25'));
            } catch (e2) {
                // Biarkan apa adanya jika decode gagal
            }
        }

        // Tangani variasi penulisan '&' di URL (misal: '+&+' atau ' & ')
        processed = processed.replace(/\+\s*&\s*\+/g, ' & ');
        processed = processed.replace(/\s*&\s*/g, ' & ');

        // Ubah semua tanda '+' pemisah kata menjadi spasi
        processed = processed.replace(/\+/g, ' ');

        // Kembalikan literal '+' jika ada yang menggunakan %2B
        processed = processed.replace(/___PLUS_CHAR___/g, '+');

        // Bersihkan spasi berlebih
        formattedName = processed.replace(/\s+/g, ' ').trim();
    }

    if (guestNameEl) {
        guestNameEl.textContent = formattedName;

        // Skala ukuran tulisan otomatis: jika nama semakin panjang, size tulisan disesuaikan agar kartu tidak penuh
        const charCount = formattedName.length;
        if (charCount > 42) {
            guestNameEl.style.fontSize = "0.92rem";
            guestNameEl.style.lineHeight = "1.25";
            guestNameEl.style.margin = "2px 0 4px";
        } else if (charCount > 28) {
            guestNameEl.style.fontSize = "1.05rem";
            guestNameEl.style.lineHeight = "1.28";
            guestNameEl.style.margin = "2px 0 5px";
        } else if (charCount > 18) {
            guestNameEl.style.fontSize = "1.22rem";
            guestNameEl.style.lineHeight = "1.32";
            guestNameEl.style.margin = "2px 0 5px";
        } else {
            guestNameEl.style.fontSize = "";
            guestNameEl.style.lineHeight = "";
            guestNameEl.style.margin = "";
        }
    }

    // Auto-fill nama di form RSVP jika ada nama tamu di URL
    if (rsvpNameInput && raw && formattedName !== "Tamu Undangan") {
        rsvpNameInput.value = formattedName;
    }
}

// ====================================================================
// 3. TOAST NOTIFICATION UTILITY
// ====================================================================
let toastTimeout = null;
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 2500);
}

// ====================================================================
// 4. LOGIKA BUKA UNDANGAN, CONFETTI, DAUN, & AUDIO
// ====================================================================
const btnOpen = document.getElementById('btn-open-invite');
const coverPage = document.getElementById('cover-page');
const bodyRoot = document.getElementById('body-root');
const musicBtn = document.getElementById('musicBtn');
const bgMusic = document.getElementById('bg-music');
const musicIcon = document.getElementById('music-icon');
const floatingMenu = document.getElementById('floatingMenu');

let isMusicPlaying = false;
let hasUserManuallyPaused = false;

// Fungsi terpercaya untuk memutar lagu latar Payung Teduh - Akad
function forcePlayAudio() {
    if (!bgMusic) return;

    bgMusic.volume = 1.0;
    const playPromise = bgMusic.play();

    if (playPromise !== undefined) {
        playPromise.then(() => {
            isMusicPlaying = true;
            if (musicIcon) musicIcon.className = 'fa-solid fa-volume-high';
            if (musicBtn) musicBtn.classList.remove('paused');
        }).catch(err => {
            console.warn("Autoplay ditahan oleh kebijakan browser (perlu sentuhan/klik pengguna):", err);
            isMusicPlaying = false;
            if (musicIcon) musicIcon.className = 'fa-solid fa-volume-xmark';
            if (musicBtn) musicBtn.classList.add('paused');
        });
    }
}

if (btnOpen) {
    btnOpen.addEventListener('click', function () {
        // 1. Efek partikel pembuka (confetti)
        createConfetti();

        // 2. Mulai efek daun berguguran
        startFallingLeaves();

        // 3. Animasi cover menghilang ke atas
        if (coverPage) {
            coverPage.classList.add('cover-hidden');
        }

        // 4. Aktifkan scroll pada halaman
        if (bodyRoot) {
            bodyRoot.classList.add('scroll-enabled');
        }

        // 5. Munculkan Floating Navigation & Floating Music Button
        if (floatingMenu) floatingMenu.style.display = 'block';
        if (musicBtn) musicBtn.style.display = 'flex';

        // 6. Putar lagu Payung Teduh - Akad langsung saat tombol diklik
        hasUserManuallyPaused = false;
        forcePlayAudio();

        // 7. Bersihkan cover dari alur setelah transisi selesai
        setTimeout(() => {
            if (coverPage) coverPage.style.display = 'none';
        }, 1000);
    });
}

// ====================================================================
// 5. FLOATING MUSIC BUTTON (PLAY / PAUSE) & FALLBACK INTERAKSI
// ====================================================================
if (musicBtn) {
    musicBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        if (bgMusic && !bgMusic.paused) {
            bgMusic.pause();
            isMusicPlaying = false;
            hasUserManuallyPaused = true;
            if (musicIcon) musicIcon.className = 'fa-solid fa-volume-xmark';
            musicBtn.classList.add('paused');
        } else if (bgMusic) {
            hasUserManuallyPaused = false;
            forcePlayAudio();
        }
    });
}

// Jika lagu sempat dicegah autoplay oleh browser, putar saat pengguna pertama kali berinteraksi setelah cover dibuka
function handleFirstUserInteraction() {
    if (hasUserManuallyPaused) return;
    if (coverPage && !coverPage.classList.contains('cover-hidden')) return;
    if (bgMusic && bgMusic.paused) {
        forcePlayAudio();
    }
}

window.addEventListener('scroll', handleFirstUserInteraction, { passive: true });
window.addEventListener('touchstart', handleFirstUserInteraction, { passive: true });
window.addEventListener('click', handleFirstUserInteraction, { passive: true });

// ====================================================================
// 6. CONFETTI BLAST EFFECT
// ====================================================================
function createConfetti() {
    const particleCount = 70;
    const colors = ['white', 'green', 'dark-green', 'gold'];
    const shapes = ['', 'circle'];

    for (let i = 0; i < particleCount; i++) {
        const particle = document.createElement('div');
        particle.className = 'plastic-particle';

        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        
        particle.classList.add(randomColor);
        if (randomShape) particle.classList.add(randomShape);

        const tx = (Math.random() - 0.5) * window.innerWidth * 1.6 + 'px';
        const ty = (Math.random() - 0.5) * window.innerHeight * 1.4 + (window.innerHeight * 0.1) + 'px';
        const rot = Math.random() * 1080 + 'deg';

        particle.style.setProperty('--tx', tx);
        particle.style.setProperty('--ty', ty);
        particle.style.setProperty('--rot', rot);
        particle.style.animationDuration = (1.4 + Math.random() * 1.4) + 's';

        document.body.appendChild(particle);

        setTimeout(() => {
            particle.remove();
        }, 3000);
    }
}

// ====================================================================
// 7. ANIMASI DAUN BERGUGURAN (FALLING LEAVES & PETALS)
// ====================================================================
const leafImages = [
    'assets/images/daun-1.png',
    'assets/images/daun-2.png'
];

let leavesInterval = null;

function createLeaf(isInitial = false) {
    const container = document.getElementById('leaves-container');
    if (!container) return;

    const leafWrapper = document.createElement('div');
    leafWrapper.className = 'leaf-wrapper';

    const leafImg = document.createElement('div');
    leafImg.className = 'leaf-img';

    const randomImg = leafImages[Math.floor(Math.random() * leafImages.length)];
    leafImg.style.backgroundImage = `url("${randomImg}")`;

    // Ukuran acak antara 20px - 38px
    const size = Math.floor(Math.random() * 18) + 20;
    leafImg.style.width = `${size}px`;
    leafImg.style.height = `${Math.floor(size * 1.2)}px`;

    // Posisi horizontal acak 2% - 96%
    const startX = Math.random() * 94 + 2;
    leafWrapper.style.left = `${startX}vw`;

    // Durasi animasi
    const fallDuration = 9 + Math.random() * 6;
    const swayDuration = 2.5 + Math.random() * 2;
    const rotateDuration = 3.5 + Math.random() * 3.5;
    const rotateAnim = Math.random() > 0.5 ? 'leafRotate1' : 'leafRotate2';

    leafImg.style.animation = `leafSway ${swayDuration}s ease-in-out infinite alternate, ${rotateAnim} ${rotateDuration}s ease-in-out infinite`;

    if (isInitial) {
        const startY = Math.random() * 70; // dalam vh
        leafWrapper.style.top = `${startY}vh`;
        const remainingDuration = Math.max(3, fallDuration * (1 - startY / 100));
        leafWrapper.style.animation = `leafFallInitial ${remainingDuration}s linear forwards`;
        
        setTimeout(() => {
            leafWrapper.remove();
        }, remainingDuration * 1000 + 500);
    } else {
        leafWrapper.style.animation = `leafFall ${fallDuration}s linear forwards`;
        
        setTimeout(() => {
            leafWrapper.remove();
        }, fallDuration * 1000 + 500);
    }

    leafWrapper.appendChild(leafImg);
    container.appendChild(leafWrapper);
}

function startFallingLeaves() {
    if (leavesInterval) return;

    // Daun awal di layar
    for (let i = 0; i < 6; i++) {
        createLeaf(true);
    }

    // Daun berulang berkala
    leavesInterval = setInterval(() => {
        if (!document.hidden) {
            createLeaf(false);
        }
    }, 1300);
}

// ====================================================================
// 8. REALTIME COUNTDOWN TIMER
// ====================================================================
function initCountdown() {
    const target = weddingData.countdown.targetTimestamp;
    const hariEl = document.getElementById("hari");
    const jamEl = document.getElementById("jam");
    const menitEl = document.getElementById("menit");
    const detikEl = document.getElementById("detik");
    const statusEl = document.getElementById("countdown-status");

    function updateTimer() {
        const now = new Date().getTime();
        const distance = target - now;

        if (distance <= 0) {
            if (hariEl) hariEl.textContent = "00";
            if (jamEl) jamEl.textContent = "00";
            if (menitEl) menitEl.textContent = "00";
            if (detikEl) detikEl.textContent = "00";
            if (statusEl) statusEl.textContent = "🎉 Acara telah dimulai. Selamat Menjalani Hari Bahagia!";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (hariEl) hariEl.textContent = days < 10 ? "0" + days : days;
        if (jamEl) jamEl.textContent = hours < 10 ? "0" + hours : hours;
        if (menitEl) menitEl.textContent = minutes < 10 ? "0" + minutes : minutes;
        if (detikEl) detikEl.textContent = seconds < 10 ? "0" + seconds : seconds;
    }

    updateTimer();
    setInterval(updateTimer, 1000);
}

// ====================================================================
// 9. ANIMASI FADE-IN SAAT SCROLL (INTERSECTION OBSERVER)
// ====================================================================
function initScrollAnimations() {
    const faders = document.querySelectorAll('.fade-in');
    if (!faders.length) return;

    const appearOptions = {
        threshold: 0.12,
        rootMargin: "0px 0px -40px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("appear");
            observer.unobserve(entry.target);
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });
}

// ====================================================================
// 10. SCROLLSPY UNTUK FLOATING MENU
// ====================================================================
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id], div[id="home"]');
    const navLinks = document.querySelectorAll('.floating-menu .nav-link');

    if (!sections.length || !navLinks.length) return;

    window.addEventListener('scroll', () => {
        let current = '';
        const scrollPosition = window.pageYOffset + 200;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }, { passive: true });
}

// ====================================================================
// 11. LIGHTBOX MODAL GALERI FOTO
// ====================================================================
let currentGalleryIndex = 0;

function initGalleryLightbox() {
    const galleryItems = document.querySelectorAll('.gallery-item');
    const modal = document.getElementById('lightbox-modal');
    const modalImg = document.getElementById('lightbox-img');
    const modalCaption = document.getElementById('lightbox-caption');
    const backdrop = document.getElementById('lightbox-backdrop');
    const closeBtn = document.getElementById('lightbox-close');
    const prevBtn = document.getElementById('lightbox-prev');
    const nextBtn = document.getElementById('lightbox-next');

    if (!modal || !modalImg) return;

    function openLightbox(index) {
        currentGalleryIndex = (index + weddingData.gallery.length) % weddingData.gallery.length;
        const item = weddingData.gallery[currentGalleryIndex];
        modalImg.src = item.src;
        if (modalCaption) modalCaption.textContent = item.caption;
        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
    }

    function closeLightbox() {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
    }

    function showNext() {
        openLightbox(currentGalleryIndex + 1);
    }

    function showPrev() {
        openLightbox(currentGalleryIndex - 1);
    }

    galleryItems.forEach(item => {
        item.addEventListener('click', function () {
            const idx = parseInt(this.getAttribute('data-index'), 10) || 0;
            openLightbox(idx);
        });
    });

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) backdrop.addEventListener('click', closeLightbox);
    if (nextBtn) nextBtn.addEventListener('click', showNext);
    if (prevBtn) prevBtn.addEventListener('click', showPrev);

    // Keyboard support
    document.addEventListener('keydown', function (e) {
        if (!modal.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowRight') showNext();
        if (e.key === 'ArrowLeft') showPrev();
    });
}

// ====================================================================
// 12. LOGIKA TOGGLE AMPLOP DIGITAL
// ====================================================================
const btnRevealGift = document.getElementById('btn-reveal-gift');
const giftCards = document.getElementById('gift-cards');

if (btnRevealGift && giftCards) {
    btnRevealGift.addEventListener('click', function () {
        if (giftCards.style.display === 'none' || giftCards.style.display === '') {
            giftCards.style.display = 'flex';
            btnRevealGift.innerHTML = '<i class="fa-solid fa-eye-slash"></i> Tutup Rekening &amp; Kado';
        } else {
            giftCards.style.display = 'none';
            btnRevealGift.innerHTML = '<i class="fa-solid fa-wallet"></i> Buka Rekening &amp; Kado';
        }
    });
}

// ====================================================================
// 13. FUNGSI COPY NOMOR REKENING & ALAMAT
// ====================================================================
window.copyText = function (elementId, btnElement) {
    const el = document.getElementById(elementId);
    if (!el) return;
    const textToCopy = el.innerText.trim();

    copyToClipboard(textToCopy, () => {
        const originalHtml = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fa-solid fa-check"></i> Tersalin!';
        btnElement.style.borderColor = '#28a745';
        btnElement.style.color = '#28a745';
        showToast("Nomor rekening berhasil disalin!");

        setTimeout(() => {
            btnElement.innerHTML = originalHtml;
            btnElement.style.borderColor = '';
            btnElement.style.color = '';
        }, 2000);
    });
};

window.copyAddress = function (btnElement) {
    if (!weddingData.physicalGift || !weddingData.physicalGift.address) return;
    const textToCopy = weddingData.physicalGift.address;

    copyToClipboard(textToCopy, () => {
        const originalHtml = btnElement.innerHTML;
        btnElement.innerHTML = '<i class="fa-solid fa-check"></i> Alamat Tersalin!';
        showToast("Alamat pengiriman berhasil disalin!");

        setTimeout(() => {
            btnElement.innerHTML = originalHtml;
        }, 2000);
    });
};

function copyToClipboard(text, onSuccess) {
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(() => fallbackCopy(text, onSuccess));
    } else {
        fallbackCopy(text, onSuccess);
    }
}

function fallbackCopy(text, onSuccess) {
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
        document.execCommand('copy');
        if (onSuccess) onSuccess();
    } catch (err) {
        alert("Gagal menyalin otomatis: Silakan salin manual.");
    }
    textArea.remove();
}

// ====================================================================
// 14. BUKU UCAPAN & RSVP (GOOGLE SPREADSHEET & LOCALSTORAGE ENGINE)
// ====================================================================
const WISHES_STORAGE_KEY = 'wedding_wishes_maya_alwi_v2';

function getStoredWishes() {
    const data = localStorage.getItem(WISHES_STORAGE_KEY);
    if (!data) {
        localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(weddingData.defaultWishes));
        return weddingData.defaultWishes;
    }
    try {
        const parsed = JSON.parse(data);
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : weddingData.defaultWishes;
    } catch (e) {
        return weddingData.defaultWishes;
    }
}

function getInitials(name) {
    if (!name) return "U";
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getAttendanceBadge(attendance) {
    if (attendance === "Hadir") {
        return '<span class="badge-attend hadir"><i class="fa-solid fa-circle-check"></i> Hadir</span>';
    } else if (attendance === "Ragu-ragu") {
        return '<span class="badge-attend ragu"><i class="fa-solid fa-circle-question"></i> Ragu-ragu</span>';
    } else {
        return '<span class="badge-attend absen"><i class="fa-solid fa-circle-xmark"></i> Tidak Hadir</span>';
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function renderWishes(wishesArray = null) {
    const wishesListEl = document.getElementById('wishes-list');
    const totalCountEl = document.getElementById('wishes-total-count');
    if (!wishesListEl) return;

    const wishes = wishesArray || getStoredWishes();
    if (totalCountEl) totalCountEl.textContent = wishes.length;

    if (wishes.length === 0) {
        wishesListEl.innerHTML = '<p style="text-align: center; color: #889bb0; font-size: 0.85rem; padding: 20px;">Belum ada ucapan. Jadilah yang pertama mengirimkan do\'a restu!</p>';
        return;
    }

    wishesListEl.innerHTML = wishes.map(wish => {
        const initials = getInitials(wish.name);
        const badge = getAttendanceBadge(wish.attendance);
        const bg = wish.avatarBg || '#384e73';
        return `
            <div class="wish-card">
                <div class="wish-avatar" style="background-color: ${bg};">${initials}</div>
                <div class="wish-body">
                    <div class="wish-top">
                        <span class="wish-name">${escapeHtml(wish.name)}</span>
                        ${badge}
                    </div>
                    <div class="wish-time"><i class="fa-solid fa-users"></i> ${escapeHtml(wish.guestCount || '1 Orang')}</div>
                    <p class="wish-message">${escapeHtml(wish.message)}</p>
                </div>
            </div>
        `;
    }).join('');
}

// Mengambil Data Ucapan Langsung dari Google Spreadsheet secara Realtime
async function fetchWishesFromSpreadsheet() {
    const url = getSpreadsheetUrl();
    if (!url || url.trim() === "") {
        renderWishes();
        return;
    }

    try {
        const response = await fetch(url);
        const json = await response.json();

        if (json.result === "success" && Array.isArray(json.data)) {
            localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(json.data));
            renderWishes(json.data);
            console.log(`Berhasil memuat ${json.data.length} ucapan dari Google Spreadsheet.`);
        } else {
            renderWishes();
        }
    } catch (err) {
        console.log("Fetch dari Google Sheets dialihkan ke data lokal:", err);
        renderWishes();
    }
}

// Mengirim Data Ucapan ke Google Spreadsheet via Google Apps Script
function sendWishToSpreadsheet(wishData) {
    const url = getSpreadsheetUrl();
    if (!url || url.trim() === "") {
        console.log("Catatan: Google Spreadsheet URL belum diisi. Ucapan tersimpan di penyimpanan browser.");
        return;
    }

    // Menggunakan FormData / URLSearchParams dengan mode no-cors untuk kompatibilitas penuh Google Apps Script
    const formData = new URLSearchParams();
    formData.append("nama", wishData.name);
    formData.append("kehadiran", wishData.attendance);
    formData.append("jumlah_tamu", wishData.guestCount);
    formData.append("ucapan", wishData.message);

    fetch(url, {
        method: "POST",
        mode: "no-cors",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: formData.toString()
    }).then(() => {
        console.log("Data RSVP & Ucapan berhasil dikirim ke Google Spreadsheet!");
    }).catch(err => {
        console.warn("POST gagal, mencoba fallback via GET:", err);
        const getUrl = `${url}?action=add&nama=${encodeURIComponent(wishData.name)}&kehadiran=${encodeURIComponent(wishData.attendance)}&jumlah_tamu=${encodeURIComponent(wishData.guestCount)}&ucapan=${encodeURIComponent(wishData.message)}`;
        fetch(getUrl, { mode: "no-cors" }).catch(e => console.error("Fallback GET gagal:", e));
    });
}

function initWishesForm() {
    const form = document.getElementById('wishes-form');
    const nameInput = document.getElementById('wishes-name');
    const attendanceInput = document.getElementById('wishes-attendance');
    const guestCountInput = document.getElementById('wishes-guest-count');
    const messageInput = document.getElementById('wishes-message');
    const submitBtn = document.getElementById('btn-submit-wish');

    if (!form) return;

    form.addEventListener('submit', function (e) {
        e.preventDefault();

        const name = nameInput.value.trim();
        const attendance = attendanceInput.value;
        const guestCount = guestCountInput ? guestCountInput.value : '1 Orang';
        const message = messageInput.value.trim();

        if (!name || !message) return;

        const avatarColors = ['#072e29', '#0b443d', '#0f5c52', '#136b60', '#177d70'];
        const randomColor = avatarColors[Math.floor(Math.random() * avatarColors.length)];

        const newWish = {
            id: Date.now(),
            name: name,
            attendance: attendance,
            guestCount: guestCount,
            message: message,
            avatarBg: randomColor
        };

        // 1. Simpan ke local storage & update UI secara instan (Zero Lag)
        const currentWishes = getStoredWishes();
        currentWishes.unshift(newWish);
        localStorage.setItem(WISHES_STORAGE_KEY, JSON.stringify(currentWishes));
        renderWishes(currentWishes);
        messageInput.value = '';

        // 2. Kirim secara background ke Google Spreadsheet
        sendWishToSpreadsheet(newWish);

        // 3. Tampilkan feedback sukses
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-check"></i> Ucapan Terkirim!';
            submitBtn.style.background = '#28a745';
            showToast("Terima kasih! Ucapan & RSVP Anda telah tersimpan.");

            setTimeout(() => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Kirim Ucapan &amp; RSVP';
                submitBtn.style.background = '';
            }, 2500);
        }
    });
}

// ====================================================================
// 15. INISIALISASI SAAT HALAMAN DIMUAT (DOM READY)
// ====================================================================
document.addEventListener("DOMContentLoaded", function () {
    // 1. Parameter nama tamu
    initGuestName();

    // 2. Countdown realtime
    initCountdown();

    // 3. Scroll animations (IntersectionObserver)
    initScrollAnimations();

    // 4. Scrollspy navigation
    initScrollSpy();

    // 5. Galeri Foto & Lightbox Modal
    initGalleryLightbox();

    // 6. Buku Tamu / Ucapan (Load dari Google Sheets jika tersedia)
    fetchWishesFromSpreadsheet();
    initWishesForm();
});
