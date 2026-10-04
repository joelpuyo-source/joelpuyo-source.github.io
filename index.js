// ---------- Missatge de consola per a altres devs ----------

console.log(
    '%c</> hola, dev',
    'color:#C9A24B; font-family:monospace; font-size:16px; font-weight:bold;'
);
console.log(
    '%cSoc en Joel, estudiant de DAM2 a l\'INS Baix Camp.\nSi estàs mirant el codi, gràcies per l\'interès — escriu-me: joel.puyo@insbaixcamp.cat',
    'color:#A6A395; font-family:monospace; font-size:13px;'
);

// ---------- Barra de progrés de lectura ----------

const progressBar = document.getElementById('progressBar');

function updateProgressBar() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    progressBar.style.width = percent + '%';
}

// ---------- Nav fixa: apareix en fer scroll i marca la secció activa ----------

const siteNav = document.getElementById('siteNav');
const navLinks = document.querySelectorAll('.site-nav a');
const sections = document.querySelectorAll('main .block');
const searchForm = document.getElementById('portfolioSearch');
const searchInput = document.getElementById('portfolioSearchInput');
const searchResults = document.getElementById('searchResults');

function normalizeSearchText(text) {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase();
}

function findMatchingSections(query) {
    const normalizedQuery = normalizeSearchText(query.trim());
    if (!normalizedQuery) return [];

    return Array.from(sections).filter((section) =>
        normalizeSearchText(section.textContent).includes(normalizedQuery)
    );
}

function renderSearchResults() {
    const query = searchInput.value.trim();
    const matches = findMatchingSections(query);
    sections.forEach((section) => section.classList.remove('is-search-result'));
    searchResults.replaceChildren();

    if (!query) return matches;

    if (matches.length === 0) {
        const emptyMessage = document.createElement('p');
        emptyMessage.className = 'search-empty';
        emptyMessage.textContent = `No hay resultados para “${query}”.`;
        searchResults.append(emptyMessage);
        return matches;
    }

    const firstMatch = matches[0];
    const resultLink = document.createElement('a');
    const heading = firstMatch.querySelector('h2');
    const excerpt = firstMatch.querySelector('.block__text, .empty-state p, .contact-link');
    const normalizedQuery = normalizeSearchText(query);
    const matchingSkills = Array.from(firstMatch.querySelectorAll('.skills-list li')).filter(
        (row) => normalizeSearchText(row.textContent).includes(normalizedQuery)
    );
    const exactSkills = matchingSkills.filter(
        (row) => normalizeSearchText(row.children[0].textContent.trim()) === normalizedQuery
    );
    const relevantSkills = exactSkills.length ? exactSkills : matchingSkills;
    const headingText = heading ? heading.textContent.trim() : 'Sección';
    const excerptText = relevantSkills.length
        ? relevantSkills
              .map((row) => Array.from(row.children, (item) => item.textContent.trim()).join(' · '))
              .join(' | ')
        : excerpt
          ? excerpt.textContent.trim()
          : firstMatch.textContent.trim();
    const resultHeading = document.createElement('span');
    const resultExcerpt = document.createElement('span');

    resultLink.className = 'search-result';
    resultLink.href = `#${firstMatch.id}`;
    resultHeading.className = 'search-result__heading';
    resultHeading.textContent = headingText;
    resultExcerpt.className = 'search-result__excerpt';
    resultExcerpt.textContent = excerptText;
    resultLink.append(resultHeading, resultExcerpt);
    resultLink.addEventListener('click', (event) => {
        event.preventDefault();
        firstMatch.classList.add('is-search-result');
        firstMatch.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    searchResults.append(resultLink);
    firstMatch.classList.add('is-search-result');
    return matches;
}

searchInput.addEventListener('input', renderSearchResults);
searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const matches = renderSearchResults();
    if (matches.length > 0) {
        matches[0].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
});

function updateNavVisibility() {
    if (window.scrollY > window.innerHeight * 0.6) {
        siteNav.classList.add('is-visible');
    } else {
        siteNav.classList.remove('is-visible');
    }
}

let ticking = false;
window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            updateProgressBar();
            updateNavVisibility();
            ticking = false;
        });
        ticking = true;
    }
});

if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const id = entry.target.getAttribute('id');
                    navLinks.forEach((link) => {
                        link.classList.toggle(
                            'is-active',
                            link.getAttribute('href') === `#${id}`
                        );
                    });
                }
            });
        },
        { rootMargin: '-40% 0px -55% 0px' }
    );

    sections.forEach((section) => sectionObserver.observe(section));
}

// Scroll suau en clicar els enllaços de la nav
navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});

// ---------- Copiar l'email al portapapeles ----------

const contactLink = document.querySelector('.contact-link');

if (contactLink) {
    const email = contactLink.textContent.trim();

    // Element per anunciar el feedback (accessible amb lectors de pantalla)
    const feedback = document.createElement('span');
    feedback.className = 'contact-feedback';
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-live', 'polite');
    contactLink.insertAdjacentElement('afterend', feedback);

    let feedbackTimeout;

    contactLink.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(email);
            feedback.textContent = 'Adreça copiada';
        } catch (err) {
            // Si el navegador bloqueja el portapapeles, no interrompem res:
            // el mailto ja s'encarrega d'obrir el correu igualment.
            feedback.textContent = '';
            return;
        }

        feedback.classList.add('is-visible');
        clearTimeout(feedbackTimeout);
        feedbackTimeout = setTimeout(() => {
            feedback.classList.remove('is-visible');
        }, 2000);
    });
}