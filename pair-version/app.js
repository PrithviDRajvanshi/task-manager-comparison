/**
 * Flux Task Manager — Application Logic
 *
 * Architecture decisions:
 * - Vanilla JS, zero dependencies
 * - Single state object as source of truth
 * - Explicit render function (no virtual DOM, just targeted DOM updates)
 * - localStorage for session persistence
 * - All DOM queries cached at init time
 * - Modular organization within single file for maintainability
 */

(function () {
    'use strict';

    // ════════════════════════════════════════════════════════════════
    // CONFIG — Centralized configuration constants
    // ════════════════════════════════════════════════════════════════

    const CONFIG = {
        storage: {
            key: 'flux-tasks'
        },
        animation: {
            taskSlideDelay: 0.03,
            fadeOutDuration: '0.2s',
            fadeOutEasing: 'ease-out'
        },
        id: {
            fallbackPrefix: 'task_'
        }
    };

    // ════════════════════════════════════════════════════════════════
    // STATE — Application state management
    // ════════════════════════════════════════════════════════════════

    /** @type {{ tasks: Array<{id: string, title: string, completed: boolean}>, filter: 'all'|'active'|'completed' }} */
    let state = {
        tasks: loadTasks(),
        filter: 'all',
    };

    // ════════════════════════════════════════════════════════════════
    // DOM — Cached DOM element references
    // ════════════════════════════════════════════════════════════════

    const dom = {
        taskForm:           document.getElementById('task-form'),
        taskInput:          document.getElementById('task-input'),
        addTaskButton:      document.getElementById('add-btn'),
        tasksList:          document.getElementById('task-list'),
        emptyStateContainer: document.getElementById('empty-state'),
        emptyStateMessage:  document.getElementById('empty-text'),
        statsFooter:        document.getElementById('footer'),
        activeTasksCount:   document.getElementById('active-count'),
        totalTasksStat:     document.getElementById('stat-total'),
        activeTasksStat:    document.getElementById('stat-active'),
        completedTasksStat: document.getElementById('stat-done'),
        filterButtons:      document.querySelectorAll('[data-filter]'),
    };

    // ════════════════════════════════════════════════════════════════
    // STORAGE MODULE — localStorage operations
    // ════════════════════════════════════════════════════════════════

    /** Load tasks from localStorage, return empty array on failure */
    function loadTasks() {
        try {
            const raw = localStorage.getItem(CONFIG.storage.key);
            return raw ? JSON.parse(raw) : [];
        } catch {
            // Silently fail and return empty array if localStorage is unavailable
            // (e.g., private browsing mode, storage quota exceeded, or parsing error)
            return [];
        }
    }

    /** Save current tasks to localStorage */
    function saveTasks() {
        localStorage.setItem(CONFIG.storage.key, JSON.stringify(state.tasks));
    }

    // ════════════════════════════════════════════════════════════════
    // TASK_OPERATIONS MODULE — Task CRUD operations
    // ════════════════════════════════════════════════════════════════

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
            // Animate the element out before removing it from the DOM
            // This provides visual feedback and prevents jarring instant removal
            el.style.animation = `taskFadeOut ${CONFIG.animation.fadeOutDuration} ${CONFIG.animation.fadeOutEasing} forwards`;
            el.addEventListener('animationend', () => {
                state.tasks = state.tasks.filter(t => t.id !== id);
                saveTasks();
                render();
            }, { once: true });
        } else {
            // Fallback: remove immediately if element not found (shouldn't happen in normal flow)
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
        dom.filterButtons.forEach(btn => {
            const isActive = btn.dataset.filter === filter;
            btn.classList.toggle('filters__btn--active', isActive);
            btn.setAttribute('aria-selected', isActive.toString());
        });

        render();
    }

    // ════════════════════════════════════════════════════════════════
    // UI_RENDERING MODULE — DOM manipulation and rendering
    // ════════════════════════════════════════════════════════════════

    /** Get tasks matching the current filter */
    function getFilteredTasks() {
        switch (state.filter) {
            case 'active':    return state.tasks.filter(t => !t.completed);
            case 'completed': return state.tasks.filter(t => t.completed);
            default:          return state.tasks;
        }
    }

    /** Update all task count displays in the UI */
    function updateTaskStatistics() {
        const total = state.tasks.length;
        const active = state.tasks.filter(t => !t.completed).length;
        const done = total - active;

        dom.activeTasksCount.textContent = active;
        dom.totalTasksStat.textContent = total;
        dom.activeTasksStat.textContent = active;
        dom.completedTasksStat.textContent = done;
    }

    /** Show or hide the footer based on whether there are tasks */
    function updateFooterVisibility() {
        const hasTasks = state.tasks.length > 0;
        dom.statsFooter.classList.toggle('footer--visible', hasTasks);
    }

    /** Show or hide empty state and update its message */
    function updateEmptyState() {
        const filtered = getFilteredTasks();
        const showEmpty = filtered.length === 0;
        const total = state.tasks.length;

        dom.emptyStateContainer.classList.toggle('empty-state--visible', showEmpty);
        // Dynamic message: different text when no tasks exist vs. when filter hides all tasks
        dom.emptyStateMessage.textContent = total === 0
            ? 'Your task list is empty. Add one above!'
            : `No ${state.filter} tasks found.`;
    }

    /** Render the task list by creating DOM elements for each task */
    function renderTaskList() {
        const filtered = getFilteredTasks();
        dom.tasksList.innerHTML = '';
        filtered.forEach((task, index) => {
            dom.tasksList.appendChild(createTaskElement(task, index));
        });
    }

    /** Render the entire task list and update all UI elements */
    function render() {
        updateTaskStatistics();
        updateFooterVisibility();
        updateEmptyState();
        renderTaskList();
    }

    /**
     * Create the checkbox button for a task.
     * @param {{ id: string, title: string, completed: boolean }} task
     * @returns {HTMLButtonElement}
     */
    function createTaskCheckbox(task) {
        const checkBtn = document.createElement('button');
        checkBtn.className = 'task-item__check';
        checkBtn.setAttribute('aria-label', `Mark "${task.title}" as ${task.completed ? 'active' : 'complete'}`);
        checkBtn.innerHTML = task.completed
            ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
            : '';
        checkBtn.addEventListener('click', () => toggleTask(task.id));
        return checkBtn;
    }

    /**
     * Create the title span for a task.
     * @param {{ id: string, title: string, completed: boolean }} task
     * @returns {HTMLSpanElement}
     */
    function createTaskTitle(task) {
        const titleSpan = document.createElement('span');
        titleSpan.className = 'task-item__title';
        titleSpan.textContent = task.title;
        titleSpan.addEventListener('click', () => toggleTask(task.id));
        return titleSpan;
    }

    /**
     * Create the delete button for a task.
     * @param {{ id: string, title: string, completed: boolean }} task
     * @returns {HTMLButtonElement}
     */
    function createTaskDeleteButton(task) {
        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'task-item__delete';
        deleteBtn.setAttribute('aria-label', `Delete "${task.title}"`);
        deleteBtn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';
        deleteBtn.addEventListener('click', () => deleteTask(task.id));
        return deleteBtn;
    }

    /**
     * Assemble all task element parts into the final li element.
     * @param {{ id: string, title: string, completed: boolean }} task
     * @param {number} index - For staggered animation delay
     * @returns {HTMLLIElement}
     */
    function assembleTaskElement(task, index) {
        const li = document.createElement('li');
        li.className = `task-item${task.completed ? ' task-item--completed' : ''}`;
        li.dataset.taskId = task.id;
        // Stagger animation delays to create a cascading effect when tasks are rendered
        li.style.animationDelay = `${index * CONFIG.animation.taskSlideDelay}s`;

        li.appendChild(createTaskCheckbox(task));
        li.appendChild(createTaskTitle(task));
        li.appendChild(createTaskDeleteButton(task));

        return li;
    }

    /**
     * Create a DOM element for a single task.
     * @param {{ id: string, title: string, completed: boolean }} task
     * @param {number} index - For staggered animation delay
     * @returns {HTMLLIElement}
     */
    function createTaskElement(task, index) {
        return assembleTaskElement(task, index);
    }

    // ════════════════════════════════════════════════════════════════
    // UTILITIES MODULE — Helper functions
    // ════════════════════════════════════════════════════════════════

    /** Generate a unique ID using crypto API with fallback */
    function generateId() {
        if (crypto.randomUUID) return crypto.randomUUID();
        // Fallback for browsers without crypto.randomUUID (older browsers)
        // Combines timestamp and random number for uniqueness
        return CONFIG.id.fallbackPrefix + Date.now().toString(36) + Math.random().toString(36).slice(2);
    }

    // ════════════════════════════════════════════════════════════════
    // EVENT_HANDLERS MODULE — Event listener setup
    // ════════════════════════════════════════════════════════════════

    // Form submission — add task
    dom.taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(dom.taskInput.value);
        dom.taskInput.value = '';
        dom.addTaskButton.disabled = true;
        dom.taskInput.focus();
    });

    // Enable/disable add button based on input content
    dom.taskInput.addEventListener('input', () => {
        dom.addTaskButton.disabled = !dom.taskInput.value.trim();
    });

    // Filter buttons
    dom.filterButtons.forEach(btn => {
        btn.addEventListener('click', () => setFilter(btn.dataset.filter));
    });

    // Keyboard shortcut: Enter to add when input focused (handled by form submit)
    // Additional shortcut: Escape to clear input
    dom.taskInput.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            dom.taskInput.value = '';
            dom.addTaskButton.disabled = true;
            dom.taskInput.blur();
        }
    });

    // ════════════════════════════════════════════════════════════════
    // INITIALIZATION — App startup
    // ════════════════════════════════════════════════════════════════

    render();
    dom.taskInput.focus();

})();