document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoInput = document.getElementById('todo-input');
    const addBtn = document.getElementById('add-btn');
    const todoList = document.getElementById('todo-list');
    const dateDisplay = document.getElementById('date-display');
    const emptyState = document.getElementById('empty-state');
    const themeToggle = document.getElementById('theme-toggle');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let darkMode = localStorage.getItem('darkMode') === 'true';

    // Initialize
    displayDate();
    renderTodos();
    if (darkMode) {
        document.body.classList.add('dark-mode');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }

    // Event Listeners
    addBtn.addEventListener('click', addTodo);
    todoInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addTodo();
    });

    themeToggle.addEventListener('click', () => {
        darkMode = !darkMode;
        document.body.classList.toggle('dark-mode');
        localStorage.setItem('darkMode', darkMode);
        themeToggle.innerHTML = darkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    });

    // Functions
    function displayDate() {
        const options = { weekday: 'long', month: 'short', day: 'numeric' };
        const today = new Date();
        dateDisplay.textContent = today.toLocaleDateString('en-US', options);
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
        updateEmptyState();
    }

    function updateEmptyState() {
        if (todos.length === 0) {
            emptyState.classList.add('visible');
            todoList.style.display = 'none';
        } else {
            emptyState.classList.remove('visible');
            todoList.style.display = 'flex';
        }
    }

    function renderTodos() {
        todoList.innerHTML = '';
        todos.forEach(todo => {
            createTodoElement(todo);
        });
        updateEmptyState();
    }

    function createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        li.innerHTML = `
            <div class="todo-content">
                <div class="custom-checkbox">
                    <i class="fas fa-check"></i>
                </div>
                <span class="task-text">${escapeHtml(todo.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete task">
                <i class="far fa-trash-alt"></i>
            </button>
        `;

        // Event Listeners for the new element
        const contentDiv = li.querySelector('.todo-content');
        contentDiv.addEventListener('click', () => toggleTodo(todo.id));

        const deleteBtn = li.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Prevent toggling when deleting
            deleteTodo(todo.id, li);
        });

        todoList.appendChild(li);

        // Scroll to bottom of list
        li.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    function addTodo() {
        const text = todoInput.value.trim();
        if (text === '') return;

        const newTodo = {
            id: Date.now(),
            text: text,
            completed: false
        };

        todos.push(newTodo);
        saveTodos();
        createTodoElement(newTodo);
        todoInput.value = '';
        updateEmptyState(); // Ensure list is visible
    }

    function toggleTodo(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return { ...todo, completed: !todo.completed };
            }
            return todo;
        });
        saveTodos();

        // Update UI without full re-render for better performance
        const li = document.querySelector(`li[data-id="${id}"]`);
        if (li) {
            li.classList.toggle('completed');
        }
    }

    function deleteTodo(id, element) {
        // Animate deletion
        element.style.opacity = '0';
        element.style.transform = 'translateX(20px)';

        setTimeout(() => {
            todos = todos.filter(todo => todo.id !== id);
            saveTodos();
            renderTodos(); // Re-render to ensure clean state
        }, 300);
    }

    // Helper to prevent XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
});
