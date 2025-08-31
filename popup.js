const storage = {
  get: (key, defaultValue) => new Promise(resolve => {
    chrome.storage.sync.get([key], result => resolve(result[key] ?? defaultValue));
  }),
  set: data => new Promise(resolve => {
    chrome.storage.sync.set(data, resolve);
  })
};

// Theme Toggle
const themeToggle = document.getElementById('themeToggle');
async function loadTheme() {
  const theme = await storage.get('theme', 'dark');
  document.body.classList.toggle('light', theme === 'light');
  themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
}
themeToggle?.addEventListener('click', async () => {
  const isLight = document.body.classList.toggle('light');
  await storage.set({ theme: isLight ? 'light' : 'dark' });
  themeToggle.textContent = isLight ? '🌙' : '☀️';
});

// Tabs
const tabButtons = document.querySelectorAll('nav button');
const tabs = document.querySelectorAll('.tab');
tabButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    tabButtons.forEach(b => b.classList.remove('active'));
    tabs.forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.add('active');
  });
});

// Tasks
async function loadTasks() {
  const tasks = await storage.get('tasks', []);
  const list = document.getElementById('taskList');
  list.innerHTML = '';
  tasks.forEach((task, index) => {
    const li = document.createElement('li');
    li.textContent = task;
    li.addEventListener('click', async () => {
      tasks.splice(index, 1);
      await storage.set({ tasks });
      loadTasks();
    });
    list.appendChild(li);
  });
}

document.getElementById('addTask')?.addEventListener('click', async () => {
  const input = document.getElementById('taskInput');
  if (!input.value) return;
  const tasks = await storage.get('tasks', []);
  tasks.push(input.value);
  await storage.set({ tasks });
  input.value = '';
  loadTasks();
});

// Notes
async function loadNotes() {
  document.getElementById('notesArea').value = await storage.get('notes', '');
}
document.getElementById('saveNotes')?.addEventListener('click', async () => {
  await storage.set({ notes: document.getElementById('notesArea').value });
});

// Pomodoro
let timerInterval;
let timeLeft = 25 * 60;
function updateTimerDisplay() {
  const m = String(Math.floor(timeLeft / 60)).padStart(2, '0');
  const s = String(timeLeft % 60).padStart(2, '0');
  document.getElementById('timerDisplay').textContent = `${m}:${s}`;
}
document.getElementById('startPomodoro')?.addEventListener('click', () => {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    if (timeLeft > 0) {
      timeLeft--;
      updateTimerDisplay();
    } else {
      clearInterval(timerInterval);
    }
  }, 1000);
});
document.getElementById('resetPomodoro')?.addEventListener('click', () => {
  clearInterval(timerInterval);
  timeLeft = 25 * 60;
  updateTimerDisplay();
});

// Dictionary API
const dictUrl = word => `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`;
document.getElementById('searchDict')?.addEventListener('click', async () => {
  const word = document.getElementById('dictWord').value;
  if (!word) return;
  const res = await fetch(dictUrl(word));
  const data = await res.json();
  document.getElementById('dictResult').textContent = data[0]?.meanings[0]?.definitions[0]?.definition || 'No definition found.';
});

// Wikipedia API
const wikiUrl = query => `https://en.wikipedia.org/api/rest_v1/page/summary/${query}`;
document.getElementById('searchWiki')?.addEventListener('click', async () => {
  const query = document.getElementById('wikiQuery').value;
  if (!query) return;
  const res = await fetch(wikiUrl(query));
  const data = await res.json();
  document.getElementById('wikiResult').textContent = data.extract || 'No information found.';
});

// Quotes API
async function loadQuote() {
  const res = await fetch('https://api.quotable.io/random');
  const data = await res.json();
  document.getElementById('quoteText').textContent = data.content;
  document.getElementById('quoteAuthor').textContent = `– ${data.author}`;
}

(async function init() {
  await loadTheme();
  await loadTasks();
  await loadNotes();
  updateTimerDisplay();
  loadQuote();
})();