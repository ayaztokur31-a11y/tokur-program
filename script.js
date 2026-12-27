// Tokur Program - kayıtlar bu tarayıcının localStorage alanında saklanır.
const STORAGE_KEY = 'tokurProgramPlansV1';
const form = document.getElementById('planForm');
const nameInput = document.getElementById('personName');
const dateInput = document.getElementById('planDate');
const textInput = document.getElementById('planText');
const filterInput = document.getElementById('filterDate');
const plansContainer = document.getElementById('plans');
const countEl = document.getElementById('planCount');
const statusEl = document.getElementById('status');

let plans = loadPlans();

function loadPlans() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}
function savePlans() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(plans));
}
function formatDate(value) {
  if (!value) return '';
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('tr-TR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });
}
function renderPlans() {
  const filter = filterInput.value;
  const visible = plans
    .filter(plan => !filter || plan.date === filter)
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);

  countEl.textContent = `${plans.length} kayıt`;
  plansContainer.replaceChildren();

  if (visible.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    empty.textContent = filter
      ? 'Bu gün için kayıt bulunamadı.'
      : 'Henüz kayıt yok. İlk planını yukarıdan ekleyebilirsin. 📅';
    plansContainer.appendChild(empty);
    return;
  }

  for (const plan of visible) {
    const card = document.createElement('article');
    card.className = 'plan';

    const top = document.createElement('div');
    top.className = 'plan-top';

    const date = document.createElement('div');
    date.className = 'plan-date';
    date.textContent = formatDate(plan.date);

    const person = document.createElement('div');
    person.className = 'plan-name';
    person.textContent = `Ekleyen: ${plan.name}`;

    top.append(date, person);

    const content = document.createElement('div');
    content.className = 'plan-text';
    content.textContent = plan.text;

    const remove = document.createElement('button');
    remove.className = 'delete';
    remove.type = 'button';
    remove.textContent = 'Bu kaydı sil';
    remove.addEventListener('click', () => {
      if (!confirm('Bu planı silmek istiyor musun?')) return;
      plans = plans.filter(item => item.id !== plan.id);
      savePlans();
      renderPlans();
    });

    card.append(top, content, remove);
    plansContainer.appendChild(card);
  }
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  const date = dateInput.value;
  const text = textInput.value.trim();

  if (!name || !date || !text) {
    statusEl.textContent = 'Lütfen tüm alanları doldur.';
    return;
  }

  plans.push({
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name,
    date,
    text,
    createdAt: Date.now()
  });
  savePlans();
  renderPlans();
  textInput.value = '';
  statusEl.textContent = 'Planın kaydedildi! ✅';
});

filterInput.addEventListener('change', renderPlans);

// İlk açılışta bugünün tarihini seçili getir.
const today = new Date();
const localToday = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
dateInput.value = localToday;
renderPlans();
