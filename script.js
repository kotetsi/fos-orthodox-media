const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#primary-nav');

function setMenuOpen(isOpen) {
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Κλείσιμο μενού' : 'Άνοιγμα μενού');
  navigation.classList.toggle('is-open', isOpen);
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  setMenuOpen(!isOpen);
});

navigation.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenuOpen(false);
});

document.addEventListener('click', (event) => {
  if (menuButton.getAttribute('aria-expanded') !== 'true') return;
  if (!menuButton.contains(event.target) && !navigation.contains(event.target)) setMenuOpen(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

const searchInput = document.querySelector('#section-search-input');
const topicCards = [...document.querySelectorAll('.topic-card')];
const searchStatus = document.querySelector('#search-status');
const searchEmpty = document.querySelector('#search-empty');

function normalizeGreek(value) {
  return value.toLocaleLowerCase('el-GR').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
}

searchInput.addEventListener('input', () => {
  const query = normalizeGreek(searchInput.value.trim());
  let matches = 0;

  topicCards.forEach((card) => {
    const searchableText = normalizeGreek(`${card.textContent} ${card.dataset.search || ''}`);
    const isMatch = !query || searchableText.includes(query);
    card.hidden = !isMatch;
    if (isMatch) matches += 1;
  });

  searchStatus.textContent = query
    ? (matches === 1 ? 'Βρέθηκε 1 ενότητα' : `Βρέθηκαν ${matches} ενότητες`)
    : `${matches} θεματικές ενότητες`;
  searchEmpty.hidden = matches > 0;
});

document.querySelector('#year').textContent = new Date().getFullYear();
document.querySelector('#today-date').textContent = new Intl.DateTimeFormat('el-GR', {
  weekday: 'long', day: 'numeric', month: 'long'
}).format(new Date());
