const express = require('express');
const fs = require('fs');
const path = require('path');
const sass = require('sass'); 
const app = express();

// =========================================
// SETĂRI DE BAZĂ SERVER ȘI EJS (Etapa 4)
// =========================================
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// =========================================
// ETAPA 4 + 5: VARIABILE GLOBALE ȘI FOLDERE
// =========================================
let obGlobal = { 
    obErori: null,
    folderScss: path.join(__dirname, 'resurse', 'scss'), 
    folderCss: path.join(__dirname, 'resurse', 'css')    
};

// Crearea automată a folderelor
const vect_foldere = ["temp", "backup"];
for (let folder of vect_foldere) {
    let pathFolder = path.join(__dirname, folder);
    if (!fs.existsSync(pathFolder)) {
        fs.mkdirSync(pathFolder);
    }
}



app.get('/produse', async (req, res) => {
    try {
        // 1. Aici tu iei produsele din baza de date (sau folosești o listă de test temporară)
        let produseDinDB = [
            { id: 1, tip: "Inel", aur: "Da", argint: "Nu", perle: "Nu", pietre: "Diamant", total: 450 },
            { id: 2, tip: "Colier", aur: "Da", argint: "Da", perle: "Da", pietre: "Smarald", total: 1200 },
            { id: 3, tip: "Brățără", aur: "Nu", argint: "Da", perle: "Nu", pietre: "Zirconiu", total: 250 }
        ]; // <--- Înlocuiește asta cu interogarea ta reală din baza de date când o ai gata

        // 2. AICI ESTE CHEIA: Trimiți variabila "listaProduse" către fișierul EJS
        res.render('pagini/produse', { 
            listaProduse: produseDinDB 
        });

    } catch (err) {
        console.error(err);
        res.status(500).send("Eroare la încărcarea produselor");
    }
});

app.get('/contact', (req, res) => {
    res.render('pagini/contact'); // Caută fișierul views/pagini/produse.ejs
});
// =========================================
// ETAPA 5: LOGICA PENTRU SCSS ȘI BACKUP
// =========================================
function compileazaScss(caleScss, caleCss) {
    if (!caleCss) {
        let numeFisier = path.parse(caleScss).name;
        caleCss = path.join(obGlobal.folderCss, numeFisier + '.css');
    } else if (!path.isAbsolute(caleCss)) {
        caleCss = path.join(obGlobal.folderCss, caleCss);
    }
    if (!path.isAbsolute(caleScss)) {
        caleScss = path.join(obGlobal.folderScss, caleScss);
    }

    let folderBackupRez = path.join(__dirname, 'backup', 'resurse', 'css');
    if (!fs.existsSync(folderBackupRez)) {
        fs.mkdirSync(folderBackupRez, { recursive: true }); 
    }

    if (fs.existsSync(caleCss)) {
        try {
            let parsedCss = path.parse(caleCss);
            let timestamp = new Date().getTime(); 
            let numeBackup = `${parsedCss.name}_${timestamp}${parsedCss.ext}`;
            let caleBackup = path.join(folderBackupRez, numeBackup);
            
            fs.copyFileSync(caleCss, caleBackup);
        } catch (err) {
            console.error("Eroare la crearea backup-ului CSS:", err.message);
        }
    }

    try {
        let rezultat = sass.compile(caleScss, {
            loadPaths: [path.join(__dirname, 'node_modules')]
        }); 
        fs.writeFileSync(caleCss, rezultat.css); 
        console.log(`Compilat cu succes: ${path.basename(caleScss)} -> ${path.basename(caleCss)}`);
    } catch (err) {
        console.error("Eroare la compilare SCSS:", err.message);
    }
}

if (fs.existsSync(obGlobal.folderScss)) {
    let fisiere = fs.readdirSync(obGlobal.folderScss);
    for (let fisier of fisiere) {
        if (path.extname(fisier) === '.scss') {
            compileazaScss(path.join(obGlobal.folderScss, fisier));
        }
    }
}

if (fs.existsSync(obGlobal.folderScss)) {
    fs.watch(obGlobal.folderScss, (eventType, filename) => {
        if (filename && path.extname(filename) === '.scss') {
            console.log(`Modificare detectată la ${filename}. Se recompilează...`);
            compileazaScss(path.join(obGlobal.folderScss, filename));
        }
    });
}

// =========================================
// ETAPA 4: LOGICA PENTRU ERORI ȘI RUTARE
// =========================================
function initErori() {
    try {
        let continut = fs.readFileSync(path.join(__dirname, 'erori.json'));
        obGlobal.obErori = JSON.parse(continut);
        let cale_baza = obGlobal.obErori.cale_baza;
        
        obGlobal.obErori.eroare_default.imagine = path.join(cale_baza, obGlobal.obErori.eroare_default.imagine);
        obGlobal.obErori.info_erori.forEach(err => {
            err.imagine = path.join(cale_baza, err.imagine);
        });
    } catch(err) {
        console.log("Atenție: Problema la citirea erori.json (verificați dacă fișierul există).");
    }
}
initErori();

function afisareEroare(res, identificator, titlu, text, imagine) {
    let eroare = obGlobal.obErori ? obGlobal.obErori.info_erori.find(e => e.identificator === identificator) : null;
    
    if (!eroare) {
        eroare = obGlobal.obErori ? obGlobal.obErori.eroare_default : { titlu: "Eroare", text: "Eroare internă", imagine: "" };
    } else if (eroare.status) {
        res.status(identificator);
    }
    
    res.render('pagini/eroare', {
        titlu: titlu || eroare.titlu,
        text: text || eroare.text,
        imagine: imagine || eroare.imagine
    });
}

// Middleware IP
app.use((req, res, next) => {
    res.locals.ip = req.ip; 
    next();
});

// Resurse statice și Favicon
app.get('/favicon.ico', (req, res) => {
    res.sendFile(path.join(__dirname, 'resurse', 'imagini', 'ico', 'favicon.ico'));
});

app.use('/resurse', (req, res, next) => {
    if (req.path.endsWith('/')) {
        return afisareEroare(res, 403);
    }
    next();
});
app.use('/resurse', express.static(path.join(__dirname, 'resurse')));

// Blocare acces direct la fișiere .ejs
app.use((req, res, next) => {
    if (req.path.endsWith('.ejs')) {
        return afisareEroare(res, 400);
    }
    next();
});

app.get(['/', '/index', '/acasa'], (req, res) => {
    res.render('pagini/index');
});

// Rutare generală adaptată pentru Express modern
app.get('/:pagina', (req, res) => {
    let numePagina = req.params.pagina;
    res.render('pagini/' + numePagina, function(err, rezultatRandare) {
        if (err) {
            if (err.message.startsWith('Failed to lookup view')) {
                afisareEroare(res, 404);
            } else {
                afisareEroare(res, 500); 
            }
        } else {
            res.send(rezultatRandare);
        }
    });
});

// Ruta 404 finală pentru orice altceva
app.use((req, res) => {
    afisareEroare(res, 404);
});

// Pornire Server
app.listen(8080, () => {
    console.log('Serverul a pornit pe portul 8080. Accesează http://localhost:8080');
});