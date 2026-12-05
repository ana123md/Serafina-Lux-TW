// Aplicăm tema salvată imediat ce se încarcă scriptul
const temaSalvata = localStorage.getItem('tema-site') || 'light';
document.documentElement.setAttribute('data-theme', temaSalvata);

// Funcție globală apelată la click pe opțiunile din dropdown
function schimbaTemaDinDropdown(numeTema) {
    document.documentElement.setAttribute('data-theme', numeTema);
    localStorage.setItem('tema-site', numeTema);
    
    // Opțional: Adăugăm un efect vizual scurt (de exemplu un mic zoom pe body)
    document.body.style.transform = "scale(0.995)";
    setTimeout(() => {
        document.body.style.transform = "scale(1)";
    }, 150);
}

window.addEventListener('DOMContentLoaded', () => {
    // Dacă mai ai elemente vechi (select), le actualizăm și pe acelea
    const selectorTeme = document.getElementById('selector-teme');
    if (selectorTeme) {
        selectorTeme.value = temaSalvata;
        selectorTeme.addEventListener('change', (e) => {
            schimbaTemaDinDropdown(e.target.value);
        });
    }
});