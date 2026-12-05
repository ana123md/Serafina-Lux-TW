/* ==========================================================
   PRODUSE.JS - COD UNIFICAT ȘI COMPLET (Bonusurile 1, 3, 4, 5, 7, 15)
   ========================================================== */

const K = 5; // Numărul fix de produse afișate pe o pagină (Bonus 5)
let paginaCurenta = 1;

window.addEventListener('DOMContentLoaded', () => {
    initialiseazaValoriDinamice();    // Bonus 1: Setează min/max pe range din tabel
    activeazaFiltrareaInstantanee();  // Bonus 4: Filtrare instant la onchange/input
    restaureazaStariDinSessionStorage(); // Restaurează selecțiile și rândurile ascunse
    ruleazaFiltrareaSiPaginarea();    // Afișarea inițială, paginarea și contorul
});

// --- BONUS 7: Funcție pentru eliminarea diacriticelor la căutare ---
function eliminaDiacritice(text) {
    if (!text) return "";
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// --- BONUS 1: Setează limitele range-ului pe baza prețurilor reale din tabel ---
function initialiseazaValoriDinamice() {
    const randuriTabel = document.querySelectorAll('#tab tbody tr');
    let valoriPret = [];

    randuriTabel.forEach(tr => {
        let val = parseFloat(tr.cells[6]?.textContent) || 0;
        valoriPret.push(val);
    });

    if (valoriPret.length > 0) {
        let minVal = Math.min(...valoriPret);
        let maxVal = Math.max(...valoriPret);

        let inputRange = document.getElementById('filtru-pret');
        if (inputRange) {
            inputRange.min = minVal;
            inputRange.max = maxVal;
            inputRange.value = maxVal; // Setat implicit la valoarea maximă
        }
    }
}

// --- BONUS 4: Filtrare instantanee la orice modificare din formular ---
function activeazaFiltrareaInstantanee() {
    const elementeFiltru = document.querySelectorAll('#form-filtrare input, #form-filtrare select');
    elementeFiltru.forEach(el => {
        el.addEventListener('input', () => { 
            paginaCurenta = 1; // Revenim la prima pagină la orice modificare
            ruleazaFiltrareaSiPaginarea(); 
        });
        el.addEventListener('change', () => { 
            paginaCurenta = 1; 
            ruleazaFiltrareaSiPaginarea(); 
        });
    });
}

// --- FUNCȚIA PRINCIPALĂ: Filtrare, Diacritice, Ascunse, Paginare, Contor, Mesaj ---
function ruleazaFiltrareaSiPaginarea() {
    const randuri = Array.from(document.querySelectorAll('#tab tbody tr'));
    
    const textCautat = eliminaDiacritice(document.getElementById('input-cautare')?.value || '');
    const pretMaxim = parseFloat(document.getElementById('filtru-pret')?.value) || Infinity;

    // Pasul A: Filtrăm rândurile din tabel (excluzându-le pe cele ascunse din sesiune)
    let randuriFiltrate = randuri.filter(tr => {
        // Dacă rândul a fost ascuns prin butonul "Ascunde", îl eliminăm din afișare
        if (tr.classList.contains('rand-ascuns-sesiune')) return false;

        let textRand = eliminaDiacritice(tr.textContent);
        let pretRand = parseFloat(tr.cells[6]?.textContent) || 0;

        let corespundeText = textRand.includes(textCautat);
        let corespundePret = pretRand <= pretMaxim;

        return corespundeText && corespundePret;
    });

    // Pasul B: BONUS 15 - Actualizăm numărul total de produse vizibile
    actualizeazaContorProduse(randuriFiltrate.length);

    // Pasul C: BONUS 3 - Gestionăm mesajul dacă nu există produse
    gestioneazaMesajFaraProduse(randuriFiltrate.length);

    // Pasul D: BONUS 5 - Paginarea client-side pe rândurile filtrate
    const N = randuriFiltrate.length;
    const nrPagini = Math.ceil(N / K) || 1;
    if (paginaCurenta > nrPagini) paginaCurenta = nrPagini;

    const start = (paginaCurenta - 1) * K;
    const final = paginaCurenta * K;

    // Ascundem tot tabelul inițial
    randuri.forEach(tr => {
        if (!tr.classList.contains('rand-ascuns-sesiune')) {
            tr.style.display = 'none';
        }
    });

    // Afișăm doar rândurile care aparțin paginii curente din lista filtrată
    randuriFiltrate.forEach((tr, index) => {
        if (index >= start && index < final) {
            tr.style.display = '';
        }
    });

    genereazaButoanePaginare(nrPagini, paginaCurenta);
}

// --- BONUS 15: Afișarea contorului de produse ---
function actualizeazaContorProduse(total) {
    let contor = document.getElementById('numar-total-produse');
    if (!contor) {
        contor = document.createElement('div');
        contor.id = 'numar-total-produse';
        contor.className = 'fw-bold my-2 text-muted';
        document.querySelector('#tab').before(contor);
    }
    contor.textContent = `Număr total produse afișate: ${total}`;
}

// --- BONUS 3: Mesaj corespunzător dacă nu sunt produse ---
function gestioneazaMesajFaraProduse(total) {
    let mesaj = document.getElementById('mesaj-fara-produse');
    if (total === 0) {
        if (!mesaj) {
            mesaj = document.createElement('div');
            mesaj.id = 'mesaj-fara-produse';
            mesaj.className = 'alert alert-warning text-center my-3';
            mesaj.textContent = 'Nu există produse conform filtrării curente.';
            document.querySelector('#tab').after(mesaj);
        }
    } else {
        if (mesaj) mesaj.remove();
    }
}

// --- BONUS 5: Generarea butoanelor de paginare ---
function genereazaButoanePaginare(nrPagini, paginaActiva) {
    let containerPaginare = document.getElementById('container-paginare');
    if (!containerPaginare) {
        containerPaginare = document.createElement('nav');
        containerPaginare.id = 'container-paginare';
        containerPaginare.className = 'd-flex justify-content-center my-4';
        document.querySelector('#tab').after(containerPaginare);
    }

    if (nrPagini <= 1) {
        containerPaginare.innerHTML = '';
        return;
    }

    let htmlUl = '<ul class="pagination">';
    for (let i = 1; i <= nrPagini; i++) {
        htmlUl += `<li class="page-item ${i === paginaActiva ? 'active' : ''}">
                    <button class="page-link" onclick="schimbaPagina(${i})">${i}</button>
                   </li>`;
    }
    htmlUl += '</ul>';
    containerPaginare.innerHTML = htmlUl;
}

function schimbaPagina(p) {
    paginaCurenta = p;
    ruleazaFiltrareaSiPaginarea();
    document.getElementById('tab').scrollIntoView({ behavior: 'smooth' });
}

/* ==========================================
   BONUS 6: Butoane speciale și SessionStorage
   ========================================== */

// Funcție pentru selectarea unui rând (calcul sumă & salvare în sessionStorage)
function comutaSelectieRand(buton) {
    const tr = buton.closest('tr');
    tr.classList.toggle('rand-selectat');
    
    if (tr.classList.contains('rand-selectat')) {
        buton.classList.replace('btn-outline-success', 'btn-success');
        buton.textContent = 'Selectat ✓';
    } else {
        buton.classList.replace('btn-success', 'btn-outline-success');
        buton.textContent = 'Selectează';
    }

    salveazaStariInSessionStorage();
    calculeazaSumaSelectate();
}

// Funcție pentru ascunderea temporară a unui rând
function ascundeRand(buton) {
    const tr = buton.closest('tr');
    tr.classList.add('rand-ascuns-sesiune');
    tr.style.display = 'none';

    salveazaStariInSessionStorage();
    
    // Re-rulăm filtrarea și paginarea ca rândul să fie exclus instant
    ruleazaFiltrareaSiPaginarea();
}

// Calcularea sumei produselor selectate
function calculeazaSumaSelectate() {
    const randuriSelectate = document.querySelectorAll('#tab tbody tr.rand-selectat');
    let sumaTotala = 0;
    let numarSelectate = 0;

    randuriSelectate.forEach(tr => {
        if (!tr.classList.contains('rand-ascuns-sesiune')) {
            let pret = parseFloat(tr.querySelector('.pret-produs')?.textContent) || 0;
            sumaTotala += pret;
            numarSelectate++;
        }
    });

    const contorEl = document.getElementById('contor-selectate');
    const sumaEl = document.getElementById('suma-selectate');
    if (contorEl) contorEl.textContent = numarSelectate;
    if (sumaEl) sumaEl.textContent = sumaTotala.toFixed(2);
}

// Salvarea ID-urilor în sessionStorage
function salveazaStariInSessionStorage() {
    let idsSelectate = [];
    let idsAscunse = [];

    document.querySelectorAll('#tab tbody tr').forEach(tr => {
        let id = tr.getAttribute('data-id');
        if (tr.classList.contains('rand-selectat')) idsSelectate.push(id);
        if (tr.classList.contains('rand-ascuns-sesiune')) idsAscunse.push(id);
    });

    sessionStorage.setItem('produse-selectate', JSON.stringify(idsSelectate));
    sessionStorage.setItem('produse-ascunse', JSON.stringify(idsAscunse));
}

// Restaurarea stărilor la refresh / navigare în sesiune
function restaureazaStariDinSessionStorage() {
    const selectate = JSON.parse(sessionStorage.getItem('produse-selectate')) || [];
    const ascunse = JSON.parse(sessionStorage.getItem('produse-ascunse')) || [];

    document.querySelectorAll('#tab tbody tr').forEach(tr => {
        let id = tr.getAttribute('data-id');

        if (selectate.includes(id)) {
            tr.classList.add('rand-selectat');
            const btn = tr.querySelector('.btn-selecteaza');
            if (btn) {
                btn.classList.replace('btn-outline-success', 'btn-success');
                btn.textContent = 'Selectat ✓';
            }
        }

        if (ascunse.includes(id)) {
            tr.classList.add('rand-ascuns-sesiune');
            tr.style.display = 'none';
        }
    });

    calculeazaSumaSelectate();
}

// Resetarea completă a stărilor din sesiune
function reseteazaStariSpeciale() {
    sessionStorage.removeItem('produse-selectate');
    sessionStorage.removeItem('produse-ascunse');

    document.querySelectorAll('#tab tbody tr').forEach(tr => {
        tr.classList.remove('rand-selectat', 'rand-ascuns-sesiune');
        tr.style.display = '';
        const btn = tr.querySelector('.btn-selecteaza');
        if (btn) {
            btn.classList.replace('btn-success', 'btn-outline-success');
            btn.textContent = 'Selectează';
        }
    });

    calculeazaSumaSelectate();
    ruleazaFiltrareaSiPaginarea();
}