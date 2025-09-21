        (function () {
            const STORAGE_KEY = 'todoListTasks';
            const MAX_TASKS = 10;
            const form = document.getElementById('todo-form');
            const input = document.getElementById('todo-input');
            const list = document.getElementById('todo-list');
            const emptyState = document.getElementById('empty-state');
            const maxTasksWarning = document.getElementById('max-tasks-warning');
            const submitBtn = form.querySelector('button[type="submit"]');

            function saveTasksToStorage() {
                const tasks = Array.from(list.children).map(li => li.querySelector('.todo-text').textContent);
                localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
            }

            function loadTasksFromStorage() {
                const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
                savedTasks.forEach(text => {
                    const item = createTodoItem(text);
                    list.appendChild(item);
                });
            }

            function updateAddControls() {
                if (list.children.length >= MAX_TASKS) {
                    input.disabled = true;
                    submitBtn.disabled = true;
                    maxTasksWarning.textContent = `Maximum ${MAX_TASKS} tasks reached. Complete or delete some tasks to add more.`;
                    maxTasksWarning.style.display = 'block';
                } else {
                    input.disabled = false;
                    submitBtn.disabled = false;
                    maxTasksWarning.textContent = '';
                    maxTasksWarning.style.display = 'none';
                }
            }

            function updateEmptyState() {
                const hasItems = list.children.length > 0;
                emptyState.style.display = hasItems ? 'none' : 'block';
                list.style.display = hasItems ? 'flex' : 'none';
            }

            function saveEdit(li, inputElem) {
                const newValue = inputElem.value.trim();
                if (newValue) {
                    li.querySelector('.todo-text').textContent = newValue;
                    li.classList.remove('editing');
                    li.removeChild(inputElem);
                    li.querySelector('.todo-text').style.display = 'inline';
                    li.querySelector('.todo-text').focus();
                    saveTasksToStorage();
                } else {
                    cancelEdit(li, inputElem);
                }
            }

            function cancelEdit(li, inputElem) {
                li.classList.remove('editing');
                li.removeChild(inputElem);
                li.querySelector('.todo-text').style.display = 'inline';
                li.querySelector('.todo-text').focus();
            }

            function createTodoItem(text) {
                const li = document.createElement('li');
                li.className = 'todo-item';

                const span = document.createElement('span');
                span.className = 'todo-text';
                span.tabIndex = 0;
                span.textContent = text;
                span.addEventListener('click', () => enterEditMode(li, span));
                span.addEventListener('keydown', e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        enterEditMode(li, span);
                    }
                });

                const button = document.createElement('button');
                button.className = 'delete-btn';
                button.setAttribute('aria-label', `Delete task: ${text}`);
                button.innerHTML = '&times;';
                button.title = `Delete task: ${text}`;
                button.addEventListener('click', () => {
                    li.remove();
                    updateEmptyState();
                    updateAddControls();
                    saveTasksToStorage();
                    input.focus();
                });

                li.appendChild(span);
                li.appendChild(button);
                return li;
            }

            function enterEditMode(li, span) {
                if (li.classList.contains('editing')) return;
                li.classList.add('editing');

                span.style.display = 'none';

                const inputEdit = document.createElement('input');
                inputEdit.type = 'text';
                inputEdit.className = 'edit-input';
                inputEdit.value = span.textContent;
                inputEdit.setAttribute('aria-label', 'Edit task');
                inputEdit.setAttribute('aria-live', 'polite');

                li.insertBefore(inputEdit, span);

                inputEdit.focus();
                inputEdit.setSelectionRange(inputEdit.value.length, inputEdit.value.length);

                inputEdit.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter') {
                        e.preventDefault();
                        saveEdit(li, inputEdit);
                    } else if (e.key === 'Escape') {
                        e.preventDefault();
                        cancelEdit(li, inputEdit);
                    }
                });

                inputEdit.addEventListener('blur', () => {
                    if (li.classList.contains('editing')) {
                        saveEdit(li, inputEdit);
                    }
                });
            }

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                const val = input.value.trim();
                if (val && list.children.length < MAX_TASKS) {
                    const item = createTodoItem(val);
                    list.appendChild(item);
                    input.value = '';
                    input.focus();
                    updateEmptyState();
                    updateAddControls();
                    saveTasksToStorage();
                }
            });

            loadTasksFromStorage();
            updateEmptyState();
            updateAddControls();

        })();
