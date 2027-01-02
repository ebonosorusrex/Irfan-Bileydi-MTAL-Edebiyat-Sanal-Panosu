const bgMusic = document.getElementById('bg-music');
const transitionSound = document.getElementById('transition-sound');
const musicToggleBtn = document.getElementById('music-toggle-btn');
const welcomeOverlay = document.getElementById('welcome-overlay');
const enterBtn = document.getElementById('enter-btn');

if (bgMusic) bgMusic.volume = 0.3;
if (transitionSound) transitionSound.volume = 0.5;

let isAnmaGunu = false;

// --- GİRİŞ BUTONU ---
if (enterBtn && welcomeOverlay) {
    enterBtn.addEventListener('click', () => {
        welcomeOverlay.classList.add('hidden');
        if (!isAnmaGunu && bgMusic) {
            bgMusic.play().then(() => {
                if (musicToggleBtn) musicToggleBtn.innerText = '🔇 Müziği Durdur';
            }).catch(() => {});
        }
    });
}

// --- MÜZİK BUTONU ---
if (musicToggleBtn && bgMusic) {
    musicToggleBtn.addEventListener('click', () => {
        if (isAnmaGunu) return;
        if (bgMusic.paused) {
            bgMusic.play().catch(() => {});
            musicToggleBtn.innerText = '🔇 Müziği Durdur';
        } else {
            bgMusic.pause();
            musicToggleBtn.innerText = '🎵 Müzik Başlat';
        }
    });
}

// --- ÜSTTEN KATEGORİ DEĞİŞTİRME ---
function switchCategory(category, clickedBtn) {
    document.querySelectorAll('.cat-btn').forEach(btn => btn.classList.remove('active'));
    if (clickedBtn) clickedBtn.classList.add('active');

    const navEdebiyat = document.getElementById('nav-edebiyat');
    const navMatematik = document.getElementById('nav-matematik');

    if (category === 'edebiyat') {
        navEdebiyat.style.display = 'flex';
        navMatematik.style.display = 'none';
        switchPage('page-deyim');
        setActiveNavBtn(navEdebiyat, 0);
    } else if (category === 'matematik') {
        navEdebiyat.style.display = 'none';
        navMatematik.style.display = 'flex';
        switchPage('page-asal');
        setActiveNavBtn(navMatematik, 0);
    }
}

function setActiveNavBtn(navEl, index) {
    navEl.querySelectorAll('.nav-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i === index);
    });
}

// --- SAYFA GEÇİŞİ ---
function switchPage(pageId) {
    const currentPage = document.querySelector('.page.active');
    const targetPage = document.getElementById(pageId);
    if (!targetPage) return;

    if (currentPage && currentPage.id === pageId) return;
    if (currentPage) currentPage.classList.remove('active');

    if (transitionSound) {
        transitionSound.currentTime = 0;
        transitionSound.play().catch(() => {});
    }

    targetPage.classList.add('active');

    document.querySelectorAll('.nav-btn').forEach(btn => {
        const onClickAttr = btn.getAttribute('onclick') || '';
        btn.classList.toggle('active', onClickAttr.includes(`'${pageId}'`));
    });
}

// --- TARİH HESAPLAMA ---
function getDayOfYear() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    return Math.floor((now - start) / (1000 * 60 * 60 * 24));
}

function getBugununTarihi() {
    const now = new Date();
    const yil = now.getFullYear();
    const ay = String(now.getMonth() + 1).padStart(2, '0');
    const gun = String(now.getDate()).padStart(2, '0');
    return `${yil}-${ay}-${gun}`;
}

// --- ÖZEL GÜN TEMALARI ---
function temayiUygula(tur) {
    const body = document.body;
    body.classList.remove('tema-milli', 'tema-anma', 'tema-dini', 'tema-ozel');

    if (tur === 'Anma Günü') {
        isAnmaGunu = true;
        body.classList.add('tema-anma');
        if (musicToggleBtn) musicToggleBtn.style.display = 'none';
        if (bgMusic) bgMusic.pause();
    } else {
        isAnmaGunu = false;
        if (musicToggleBtn) musicToggleBtn.style.display = 'block';
    }

    if (tur === 'Millî Bayram') {
        body.classList.add('tema-milli');
    } else if (tur === 'Dini Bayram') {
        body.classList.add('tema-dini');
    } else if (tur !== 'Normal' && tur !== 'Anma Günü') {
        body.classList.add('tema-ozel');
    }
}

// --- EDEBİYAT VERİLERİNİ YÜKLE ---
async function loadDailyContent() {
    try {
        const response = await fetch('edebi.json');
        const data = await response.json();

        const bugunStr = getBugununTarihi();
        const dayOfYear = getDayOfYear();
        let bugununEtkinligi = null;

        if (data.ozel_gunler && data.ozel_gunler[bugunStr]) {
            bugununEtkinligi = data.ozel_gunler[bugunStr];
            temayiUygula(bugununEtkinligi.tur);
        } else {
            temayiUygula('Normal');
        }

        if (bugununEtkinligi && bugununEtkinligi.ozel_metinler) {
            const ot = bugununEtkinligi.ozel_metinler;
            document.getElementById('deyim-metin').innerText = `"${ot.deyim.metin}"`;
            document.getElementById('deyim-anlam').innerText = ot.deyim.anlam;
            document.getElementById('atasozu-metin').innerText = `"${ot.atasozu.metin}"`;
            document.getElementById('atasozu-anlam').innerText = ot.atasozu.anlam;
            document.getElementById('ozdeyis-metin').innerText = `"${ot.ozdeyis.metin}"`;
            document.getElementById('ozdeyis-yazar').innerText = `— ${ot.ozdeyis.yazar}`;
        } else {
            if (data.atasozleri && data.atasozleri.length > 0) {
                const item = data.atasozleri[dayOfYear % data.atasozleri.length];
                document.getElementById('atasozu-metin').innerText = `"${item.metin}"`;
                document.getElementById('atasozu-anlam').innerText = item.anlam;
            }
            if (data.deyimler && data.deyimler.length > 0) {
                const item = data.deyimler[dayOfYear % data.deyimler.length];
                document.getElementById('deyim-metin').innerText = `"${item.metin}"`;
                document.getElementById('deyim-anlam').innerText = item.anlam;
            }
            if (data.ozdeyisler && data.ozdeyisler.length > 0) {
                const item = data.ozdeyisler[dayOfYear % data.ozdeyisler.length];
                document.getElementById('ozdeyis-metin').innerText = `"${item.metin}"`;
                document.getElementById('ozdeyis-yazar').innerText = item.yazar ? `— ${item.yazar}` : '';
            }
        }

        if (data.turkce_degil_turkce && data.turkce_degil_turkce.length > 0) {
            const item = data.turkce_degil_turkce[dayOfYear % data.turkce_degil_turkce.length];
            document.getElementById('turkce-yabanci').innerText = item.yabanci;
            document.getElementById('turkce-dogru').innerText = item.turkce;
        }
    } catch (error) {
        console.warn('edebi.json yüklenemedi, varsayılan metinler gösteriliyor:', error);
    }
}

// --- MATEMATİK VERİLERİNİ YÜKLE ---
async function loadMathContent() {
    try {
        const res = await fetch('matematik.json');
        const data = await res.json();
        const dayOfYear = getDayOfYear();

        if (data.teoremler && data.teoremler.length > 0) {
            const t = data.teoremler[dayOfYear % data.teoremler.length];
            document.getElementById('teorem-ad').innerText = t.ad;
            document.getElementById('teorem-bulucu').innerText = t.bulucu;
            document.getElementById('teorem-aciklama').innerText = t.aciklama;
        }

        if (data.turk_matematikciler && data.turk_matematikciler.length > 0) {
            const m = data.turk_matematikciler[dayOfYear % data.turk_matematikciler.length];
            document.getElementById('turk-mat-ad').innerText = m.ad;
            document.getElementById('turk-mat-donem').innerText = m.donem;
            document.getElementById('turk-mat-katki').innerText = m.katki;
        }
    } catch (error) {
        console.warn('matematik.json yüklenemedi:', error);
    }
}

// --- ASAL MI? OYUNU (Moda Özel Puan + Yanlışta Reset + En Yüksek Seri) ---
let asalMode = localStorage.getItem('asalMode') || 'basit'; // 'basit' (1-100) veya 'zor' (1-1000)
let currentAsalNumber = 2;
let asalAnswered = false;

let asalData = JSON.parse(localStorage.getItem('asalData')) || {
    basit: { score: 0, bestStreak: 0 },
    zor: { score: 0, bestStreak: 0 }
};

function saveAsalStats() {
    localStorage.setItem('asalMode', asalMode);
    localStorage.setItem('asalData', JSON.stringify(asalData));
}

function updateAsalUI() {
    const scoreEl = document.getElementById('asal-score');
    const bestStreakEl = document.getElementById('asal-best-streak');
    const basitBtn = document.getElementById('mode-basit');
    const zorBtn = document.getElementById('mode-zor');

    const currentStats = asalData[asalMode];

    if (scoreEl) scoreEl.innerText = currentStats.score;
    if (bestStreakEl) bestStreakEl.innerText = currentStats.bestStreak;
    if (basitBtn) basitBtn.classList.toggle('active', asalMode === 'basit');
    if (zorBtn) zorBtn.classList.toggle('active', asalMode === 'zor');
}

function enKucukBolen(n) {
    if (n <= 1) return null;
    if (n % 2 === 0) return n === 2 ? null : 2;
    for (let i = 3; i * i <= n; i += 2) {
        if (n % i === 0) return i;
    }
    return null;
}

function setAsalMode(mode) {
    asalMode = mode;
    saveAsalStats();
    updateAsalUI();
    nextAsalNumber();
}

function nextAsalNumber() {
    asalAnswered = false;
    const max = asalMode === 'basit' ? 100 : 1000;
    let n = Math.floor(Math.random() * max) + 1;
    if (n > 2 && n % 2 === 0 && Math.random() < 0.75) {
        n = n === max ? n - 1 : n + 1;
    }
    currentAsalNumber = n;
    document.getElementById('asal-number').innerText = n;
    document.getElementById('asal-feedback').innerText = '';
    document.getElementById('asal-next-btn').style.display = 'none';
}

function guessAsal(userSaysPrime) {
    if (asalAnswered) return;
    asalAnswered = true;

    const bolen = enKucukBolen(currentAsalNumber);
    const isPrime = currentAsalNumber > 1 && bolen === null;
    const feedback = document.getElementById('asal-feedback');
    const currentStats = asalData[asalMode];

    if (userSaysPrime === isPrime) {
        currentStats.score++;
        if (currentStats.score > currentStats.bestStreak) {
            currentStats.bestStreak = currentStats.score;
        }
        feedback.style.color = '#27ae60';
        feedback.innerText = isPrime
            ? `Doğru! ${currentAsalNumber} bir asal sayıdır.`
            : currentAsalNumber <= 1
                ? `Doğru! ${currentAsalNumber} asal değildir.`
                : `Doğru! ${currentAsalNumber} asal değil (${bolen} × ${currentAsalNumber / bolen}).`;
    } else {
        currentStats.score = 0;
        feedback.style.color = '#c0392b';
        feedback.innerText = isPrime
            ? `Yanlış! ${currentAsalNumber} bir asal sayıdır. (Puan sıfırlandı)`
            : currentAsalNumber <= 1
                ? `Yanlış! ${currentAsalNumber} asal değildir. (Puan sıfırlandı)`
                : `Yanlış! ${currentAsalNumber} asal değil (${bolen} × ${currentAsalNumber / bolen}). (Puan sıfırlandı)`;
    }

    saveAsalStats();
    updateAsalUI();
    document.getElementById('asal-next-btn').style.display = 'inline-block';
}

// --- BAŞLANGIÇ ---
window.addEventListener('DOMContentLoaded', () => {
    loadDailyContent();
    loadMathContent();
    updateAsalUI();
    nextAsalNumber();
});
