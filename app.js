    (() => {
      const STORAGE_KEY = 'daymark-tasks-v1';
      const starterTasks = [
        { id: 'welcome-1', title: 'Write down what a good day looks like', priority: 'medium', done: false, createdAt: Date.now() - 3600000 },
        { id: 'welcome-2', title: 'Choose one important thing to focus on', priority: 'high', done: false, createdAt: Date.now() - 1800000 },
        { id: 'welcome-3', title: 'Take a short break and reset', priority: 'low', done: true, createdAt: Date.now() - 900000 }
      ];
      const $ = (selector) => document.querySelector(selector);
      const list = $('#task-list');
      const form = $('#add-form');
      const input = $('#task-input');
      let tasks = loadTasks();
      let currentFilter = 'all';
      let prioritySort = false;
      let toastTimeout;

      function loadTasks() {
        try {
          const saved = localStorage.getItem(STORAGE_KEY);
          if (saved === null) return starterTasks;
          const parsed = JSON.parse(saved);
          return Array.isArray(parsed) ? parsed.filter(isValidTask) : starterTasks;
        } catch {
          return starterTasks;
        }
      }
      function isValidTask(task) {
        return task && typeof task.id === 'string' && typeof task.title === 'string' && typeof task.done === 'boolean';
      }
      function saveTasks() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
        catch { showToast('Could not save changes in this browser.'); }
      }
      function todayKey(date = new Date()) {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }
      function announceDate() {
        const now = new Date();
        $('#today-date').textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(now);
        const hour = now.getHours();
        const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
        $('#greeting-subtitle').textContent = `${greeting}. A little progress is still progress.`;
      }
      function filteredTasks() {
        const today = todayKey();
        let result = tasks.filter((task) => {
          if (currentFilter === 'completed') return task.done;
          if (currentFilter === 'today') return !task.done && todayKey(new Date(task.createdAt)) === today;
          if (currentFilter === 'upcoming') return !task.done;
          return true;
        });
        if (prioritySort) {
          const rank = { high: 0, medium: 1, low: 2 };
          result = [...result].sort((a, b) => Number(a.done) - Number(b.done) || (rank[a.priority] ?? 2) - (rank[b.priority] ?? 2) || a.createdAt - b.createdAt);
        } else {
          result = [...result].sort((a, b) => Number(a.done) - Number(b.done) || b.createdAt - a.createdAt);
        }
        return result;
      }
      function render() {
        const visible = filteredTasks();
        const completed = tasks.filter((task) => task.done).length;
        const remaining = tasks.length - completed;
        const todayRemaining = tasks.filter((task) => !task.done && todayKey(new Date(task.createdAt)) === todayKey()).length;
        $('#all-count').textContent = tasks.length;
        $('#today-count').textContent = todayRemaining;
        $('#visible-count').textContent = visible.length;
        $('#remaining-count').textContent = `${remaining} ${remaining === 1 ? 'task' : 'tasks'}`;
        $('#completed-count').textContent = `${completed} ${completed === 1 ? 'task' : 'tasks'}`;
        const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
        $('#progress-percent').textContent = `${percent}%`;
        $('#progress-text').textContent = `${completed} of ${tasks.length} done`;
        $('#ring-value').style.strokeDashoffset = String(144.5 * (1 - percent / 100));

        if (!visible.length) {
          const emptyCopy = currentFilter === 'completed'
            ? ['Nothing completed yet', 'Finished tasks will show up here.']
            : currentFilter === 'today'
              ? ['Your day is wide open', 'Add a task above to make a little progress.']
              : ['A clear little space', 'Add your first task above and get started.'];
          list.innerHTML = `<div class="empty-state"><div class="empty-illustration"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4 4L19 6"/><path d="M20 12a8 8 0 1 1-4.7-7.3"/></svg></div><h3>${emptyCopy[0]}</h3><p>${emptyCopy[1]}</p></div>`;
          return;
        }
        list.replaceChildren(...visible.map(createTaskRow));
      }
      function createTaskRow(task) {
        const row = document.createElement('div');
        row.className = `task-row${task.done ? ' done' : ''}`;
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox'; checkbox.className = 'check'; checkbox.checked = task.done;
        checkbox.setAttribute('aria-label', `${task.done ? 'Mark incomplete' : 'Complete'}: ${task.title}`);
        checkbox.addEventListener('change', () => updateTask(task.id, { done: checkbox.checked }));
        const title = document.createElement('span'); title.className = 'task-title'; title.textContent = task.title;
        const meta = document.createElement('span'); meta.className = 'task-meta';
        const priority = document.createElement('span'); priority.className = `priority ${['high', 'medium'].includes(task.priority) ? task.priority : ''}`;
        priority.textContent = `${(task.priority || 'low')[0].toUpperCase()}${(task.priority || 'low').slice(1)} priority`;
        const date = document.createElement('span');
        date.textContent = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }).format(new Date(task.createdAt));
        meta.append(priority, date);
        const remove = document.createElement('button'); remove.className = 'delete-button'; remove.type = 'button'; remove.setAttribute('aria-label', `Delete ${task.title}`); remove.title = 'Delete task';
        remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6m4-6v6M5.5 7l1 13h11l1-13M9 7V4h6v3"/></svg>';
        remove.addEventListener('click', () => { tasks = tasks.filter((item) => item.id !== task.id); saveTasks(); render(); showToast('Task removed'); });
        row.append(checkbox, title, meta, remove);
        return row;
      }
      function updateTask(id, changes) {
        tasks = tasks.map((task) => task.id === id ? { ...task, ...changes } : task);
        saveTasks(); render();
      }
      function showToast(message) {
        const toast = $('#toast'); toast.textContent = message; toast.classList.add('show');
        clearTimeout(toastTimeout); toastTimeout = setTimeout(() => toast.classList.remove('show'), 2100);
      }

      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const title = input.value.trim();
        if (!title) { input.focus(); return; }
        tasks.unshift({ id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`, title, priority: $('#priority-input').value, done: false, createdAt: Date.now() });
        saveTasks(); render(); form.reset(); input.focus(); showToast('Task added to your list');
      });
      document.querySelectorAll('[data-filter]').forEach((button) => button.addEventListener('click', () => {
        currentFilter = button.dataset.filter;
        document.querySelectorAll('[data-filter]').forEach((item) => { item.classList.toggle('active', item === button); if (item === button) item.setAttribute('aria-current', 'page'); else item.removeAttribute('aria-current'); });
        const titles = { all: 'My tasks', today: 'Today', upcoming: 'Upcoming', completed: 'Completed' };
        $('#tasks-heading').firstChild.textContent = `${titles[currentFilter]} `;
        render();
      }));
      $('#sort-button').addEventListener('click', (event) => {
        prioritySort = !prioritySort;
        event.currentTarget.textContent = prioritySort ? 'Sort by newest' : 'Sort by priority';
        render();
      });
      $('#clear-completed').addEventListener('click', () => {
        const before = tasks.length; tasks = tasks.filter((task) => !task.done);
        if (tasks.length === before) { showToast('No completed tasks to clear'); return; }
        saveTasks(); render(); showToast('Completed tasks cleared');
      });
      announceDate(); render();
    })();
