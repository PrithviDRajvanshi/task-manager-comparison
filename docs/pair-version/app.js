/**
 * Flux Task Manager — Application Logic
 * 
 * Architecture decisions:
 * - Vanilla JS, zero dependencies
 * - Single state object as source of truth
 * - Explicit render function (no virtual DOM, just targeted DOM updates)
 * - localStorage for session persistence
 * - All DOM queries cached at init time
 */

(function () {
    'use strict';

    // ─── State ──────────────────────────────────────────────
    const STORAGE_KEY = 'flux-tasks';

    /** @type {{ tasks: Array<{id: string, title: string, completed: boolean}>, filter: 'all'|'active'|'completed' }} */
    let state = {
        tasks: loadTasks(),
        filter: 'all',
    };

    // ─── DOM References ─────────────────────────────────────
    const dom = {
        form:        document.getElementById('task-form'),
        input:       document.getElementById('task-input'),
        addBtn:      document.getElementById('add-btn'),
        taskList:    document.getElementById('task-list'),
        emptyState:  document.getElementById('empty-state'),
        emptyText:   document.getElementById('empty-text'),
        footer:      document.getElementById('footer'),
        activeCount: document.getElementById('active-count'),
        statTotal:   document.getElementById('stat-total'),
        statActive:  document.getElementById('stat-active'),
        statDone:    document.getElementById('stat-done'),
        filterBtns:  document.querySelectorAll('[data-filter]'),
    };

    // ─── Persistence ────────────────────────────────────────

    /** Load tasks from localStorage, return empty array on failure */
    function loadTasks() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    }

    /** Save current tasks to localStorage */
    function saveTasks() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    }

    // ─── Task Operations ────────────────────────────────────

    /**
     * Add a new task with the given title.
     * @param {string} title - The task title (will be trimmed)
     */
    function addTask(title) {
        const trimmed = title.trim();
        if (!trimmed) return;

        state.tasks.unshift({
            id: generateId(),
            title: trimmed,
            completed: false,
        });

        saveTasks();
        render();
    }

    /**
     * Toggle the completed status of a task.
     * @param {string} id - The task ID
     */
    function toggleTask(id) {
        const task = state.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            saveTasks();
            render();
        }
    }

    /**
     * Delete a task by ID with a fade-out animation.
     * @param {string} id - The task ID
     */
    function deleteTask(id) {
        const el = document.querySelector(`[data-task-id="${id}"]`);
        if (el) {
            el.style.animation = 'taskFadeOut 0.2s ease-out forwards';
            el.addEventListener('animationend', () => {
                state.tasks = state.tasks.filter(t => t.id !== id);
                saveTasks();
                render();
            }, { once: true });
        } else {
            state.tasks = state.tasks.filter(t => t.id !== id);
            saveTasks();
            render();
        }
    }

    /**
     * Set the active filter.
     * @param {'all'|'active'|'completed'} filter
     */
    function setFilter(filter) {
        state.filter = filter;

        // Update active button styling
        dom.filterBtns.forEach(btn => {
            const isActive = btn.dataset.filter === filter;
            btn.classList.toggle('filters__btn--active', isActive);
            btn.setAttribute('aria-selected', isActive.toString());
        });

        render();
    }

    // ─── Rendering ──────────────────────────────────────────

    /** Get tasks matching the current filter */
    function getFilteredTasks() {
        switch (state.filter) {
            case 'active':    return state.tasks.filter(t => !t.completed);
            case 'completed': return state.tasks.filter(t => t.completed);
            default:          return state.tasks;
        }
    }

    /** Render the entire task list and update all UI elements */
    function render() {
        const filtered = getFilteredTasks();
        const total    = state.tasks.length;
        const active   = state.tasks.filter(t => !t.completed).length;
        const done     = total - active;

        // Update stats
        dom.activeCount.textContent = active;
        dom.statTotal.textContent   = total;
        dom.statActive.textContent  = active;
        dom.statDone.textContent    = done;

        // Show/hide footer
        dom.footer.classList.toggle('footer--visible', total > 0);

        // Show/hide empty state
        const showEmpty = filtered.length === 0;
        dom.emptyState.classList.toggle('empty-state--visible', showEmpty);
        dom.emptyText.textContent = total === 0
            ? 'Your task list is empty. Add one above!'
            : `No ${state.filter} tasks found.`;

        // Render task items
        dom.taskList.innerHTML = '';
        filtered.forEach((task, index) => {
            dom.taskList.appendChild(createTaskElement(task, index));
        });
    }

    /**
     * Create a DOM element for a single task.
     * @param {{ id: string, title: string, completed: boolean }} task
     * @param {number} index - For staggered animation delay
     * @returns {HTMLLIElement}
     */
    function createTaskElement(task, index) {
        const li = document.createElement('li');
        li.className = `task-item${task.completed ? ' task-item--completed' : ''}`;
        li.dataset.taskId = task.id;
        li.style.animationDelay = `${index * 0.03}s`;

        // Checkbox button
        const checkBtn = document.createElement('button');
        checkBtn.className = 'task-item__check';
        checkBtn.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'active' : 'complete'}`);
        checkBtn.innerHTML = task.completed
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
            : '';
        checkBtn.addEventListener('click', () => toggleTask(task.id));

        // Title
        const titleSpan = document.createElement('span');
        titleSpan.className = 'task-item__title';
        titleSpan.textContent = task.title;
        titleSpan.addEventListener('click', () => toggleTask(task.id));

        // Delete button
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-item__delete';
        deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
        deleteBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        deleteBtn.addEventListener('click', () => deleteTask(task.id));

        li.appendChild(checkBtn);
        li.appendChild(titleSpan);
        li.appendChild(deleteBtn);

        return li;
    }

    // ─── Utilities ──────────────────────────────────────────

    /** Generate a unique ID using crypto API with fallback */
    function generateId() {
        if (crypto.randomUUID) return crypto.randomUUID();
        return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    // ─── Event Listeners ────────────────────────────────────

    // Form submission — add task
    dom.form.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(dom.input.value);
        dom.input.value = '';
        dom.addBtn.disabled = true;
        dom.input.focus();
    });

    // Enable/disable add button based on input content
    dom.input.addEventListener('input', () => {
        dom.addBtn.disabled = !dom.input.value.trim();
    });

    // Filter buttons
    dom.filterBtns.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Keyboard shortcut: Enter to add when input focused (handled by form submit)
    // Additional shortcut: Escape to clear input
    dom.input.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            dom.input.value = '';
            dom.addBtn.disabled = true;
            dom.input.blur();
        }
    });

    // ─── Initialize ─────────────────────────────────────────
    render();
    dom.input.focus();

})();
