const storageKey = 'mocha-tasks-v1';
const field = document.querySelector('#task');
const list = document.querySelector('ul');
const template = document.querySelector('template');
const filters = document.querySelectorAll('.filters button');
const empty = document.querySelector('#empty');
const progress = document.querySelector('progress');
const warning = document.querySelector('#warning');
let selected = 0;

function loadTasks() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved !== null) return JSON.parse(saved);
  } catch {
    warning.hidden = false;
  }
  return [
    { text: 'Подготовить презентацию', done: false },
    { text: 'Купить кофе и молоко', done: false },
    { text: 'Полить растения', done: false },
    { text: 'Записаться на йогу', done: true },
    { text: 'Разобрать почту', done: true }
  ];
}

const tasks = loadTasks();

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(tasks));
    warning.hidden = true;
  } catch {
    warning.hidden = false;
  }
  render();
}

function render() {
  const completed = tasks.filter(task => task.done).length;
  const counts = [tasks.length, tasks.length - completed, completed];
  filters.forEach((button, index) => {
    button.setAttribute('aria-pressed', selected === index);
    button.querySelector('span').textContent = counts[index];
  });
  document.querySelector('#summary').textContent = 'Выполнено ' + completed + ' из ' + tasks.length;
  progress.max = tasks.length || 1;
  progress.value = completed;
  empty.hidden = counts[selected] > 0;
  empty.textContent = ['Добавьте первую задачу', 'Нет активных задач', 'Пока нет выполненных задач'][selected];

  list.replaceChildren();
  tasks.forEach((task, index) => {
    if (selected === 1 && task.done || selected === 2 && !task.done) return;
    const row = template.content.firstElementChild.cloneNode(true);
    row.querySelector('span').textContent = task.text;
    const checkbox = row.querySelector('input');
    const remove = row.querySelector('button');
    const position = list.children.length;
    checkbox.checked = task.done;
    checkbox.addEventListener('change', () => {
      task.done = checkbox.checked;
      save();
      restoreFocus(position, 'input');
    });
    remove.setAttribute('aria-label', 'Удалить «' + task.text + '»');
    remove.addEventListener('click', () => {
      tasks.splice(index, 1);
      save();
      restoreFocus(position, 'button');
    });
    list.append(row);
  });
}

function restoreFocus(position, selector) {
  const row = list.children[position] || list.lastElementChild;
  (row?.querySelector(selector) || filters[selected]).focus({ preventScroll: true });
}

filters.forEach((button, index) => button.addEventListener('click', () => {
  selected = index;
  render();
}));

field.addEventListener('input', () => field.setCustomValidity(''));
field.form.addEventListener('submit', event => {
  event.preventDefault();
  const text = field.value.trim();
  if (!text) {
    field.setCustomValidity('Введите название задачи');
    field.reportValidity();
    return;
  }
  tasks.unshift({ text, done: false });
  if (selected === 2) selected = 0;
  field.value = '';
  save();
  field.focus();
});

function displayDate() {
  document.querySelector('#date').textContent = new Date().toLocaleDateString('ru-RU', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
}
displayDate();
setInterval(displayDate, 60000);
render();
