
const KEY = 'tokurProgramPlansV1';

const form = document.getElementById('planForm');
const nameInput = document.getElementById('personName');
const dateInput = document.getElementById('planDate');
const textInput = document.getElementById('planText');
const filterInput = document.getElementById('filterDate');
const container = document.getElementById('plans');
const count = document.getElementById('planCount');
const status = document.getElementById('status');

const aboutButton = document.getElementById('aboutButton');
const dialog = document.getElementById('aboutDialog');
const closeDialog = document.getElementById('closeDialog');

// Nereden? düğmesi
aboutButton.addEventListener('click', () => {
    dialog.setAttribute('open', '');
});

// Pencereyi kapat
closeDialog.addEventListener('click', () => {
    dialog.removeAttribute('open');
});

// Kayıtları yükle
let plans = [];

try {
    plans = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(plans)) plans = [];
} catch {
    plans = [];
}

function save() {
    localStorage.setItem(KEY, JSON.stringify(plans));
}

function dateText(v) {
    const [y, m, d] = v.split('-').map(Number);

    return new Date(y, m - 1, d).toLocaleDateString('tr-TR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

function render() {
    const f = filterInput.value;

    const items = plans
        .filter(p => !f || p.date === f)
        .sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);

    count.textContent = plans.length + ' kayıt';
    container.replaceChildren();

    if (!items.length) {
        const e = document.createElement('div');
        e.className = 'empty';
        e.textContent = f
            ? 'Bu gün için kayıt bulunamadı.'
            : 'Henüz kayıt yok. İlk planını yukarıdan ekleyebilirsin. 📅';

        container.append(e);
        return;
    }

    for (const p of items) {
        const card = document.createElement('article');
        card.className = 'plan';

        const top = document.createElement('div');
        top.className = 'planTop';

        const dt = document.createElement('div');
        dt.className = 'planDate';
        dt.textContent = dateText(p.date);

        const nm = document.createElement('div');
        nm.className = 'planName';
        nm.textContent = 'Ekleyen: ' + p.name;

        top.append(dt, nm);

        const tx = document.createElement('div');
        tx.className = 'planText';
        tx.textContent = p.text;

        const del = document.createElement('button');
        del.className = 'delete';
        del.textContent = 'Bu kaydı sil';

        del.onclick = () => {
            if (confirm('Bu planı silmek istiyor musun?')) {
                plans = plans.filter(x => x.id !== p.id);
                save();
                render();
            }
        };

        card.append(top, tx, del);
        container.append(card);
    }
}

// Yeni plan kaydet
form.addEventListener('submit', e => {
    e.preventDefault();

    const name = nameInput.value.trim();
    const date = dateInput.value;
    const text = textInput.value.trim();

    if (!name || !date || !text) {
        status.textContent = 'Lütfen tüm alanları doldur.';
        return;
    }

    plans.push({
        id: Date.now() + '-' + Math.random(),
        name,
        date,
        text,
        created: Date.now()
    });

    save();
    render();

    textInput.value = '';
    status.textContent = 'Planın kaydedildi! ✅';
});

// Tarihe göre filtrele
filterInput.addEventListener('change', render);

// Bugünün tarihini seç
const t = new Date();

dateInput.value =
    `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

render();
