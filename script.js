// script.js
// Persisting To-Do tasks with Local Storage
document.addEventListener('DOMContentLoaded', () => {
  // Select DOM elements
  const addButton = document.getElementById('add-task-btn');
  const taskInput = document.getElementById('task-input');
  const taskList = document.getElementById('task-list');

  // In-memory tasks array (each task: { id: string, text: string })
  let tasks = [];

  // Utility: generate a reasonably-unique id for tasks
  function generateId() {
    return Date.now().toString() + '-' + Math.random().toString(36).slice(2, 9);
  }

  // Save the current tasks array to localStorage
  function saveTasks() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }

  // Create and append a task <li> element to the DOM for a task object
  function createTaskElement(task) {
    const li = document.createElement('li');
    li.dataset.id = task.id; // attach id for later lookup/removal

    // Task text (use a span so layout stays flexible)
    const span = document.createElement('span');
    span.textContent = task.text;
    span.style.flex = '1'; // ensure text takes available space

    // Remove button
    const removeButton = document.createElement('button');
    removeButton.textContent = 'Remove';
    removeButton.className = 'remove-btn';
    removeButton.setAttribute('aria-label', `Remove task: ${task.text}`);

    // Append children and append to the list
    li.appendChild(span);
    li.appendChild(removeButton);
    taskList.appendChild(li);
  }

  /**
   * Add a task.
   * - If `taskText` is provided (string), that text will be used and the function will not clear the input.
   * - If `taskText` is omitted/undefined, the function reads from the input field.
   * - `save` controls whether to persist to localStorage (pass false when loading from storage).
   */
  function addTask(taskText, save = true) {
    const text = (typeof taskText === 'string') ? taskText.trim() : taskInput.value.trim();

    if (text === '') {
      alert('Please enter a task before adding.');
      return;
    }

    const task = {
      id: generateId(),
      text
    };

    // Update in-memory array and DOM
    tasks.push(task);
    createTaskElement(task);

    // Persist if requested
    if (save) saveTasks();

    // Clear & focus input only when user typed into the input (not when loading)
    if (typeof taskText !== 'string') {
      taskInput.value = '';
      taskInput.focus();
    }
  }

  // Remove a task by id (updates in-memory array, DOM, and localStorage)
  function removeTaskById(id) {
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return; // not found

    // Remove from array
    tasks.splice(index, 1);

    // Remove from DOM
    const li = taskList.querySelector(`li[data-id="${id}"]`);
    if (li) li.remove();

    // Persist change
    saveTasks();
  }

  // Load tasks from localStorage and render them
  function loadTasks() {
    const raw = JSON.parse(localStorage.getItem('tasks') || '[]');

    // Normalize stored data:
    // - if items are strings (older format), convert to {id, text}
    // - if items are objects with id & text, keep them
    const normalized = raw.map(item => {
      if (typeof item === 'string') {
        return { id: generateId(), text: item };
      } else if (item && typeof item === 'object' && 'text' in item) {
        // If an id is missing, generate one
        return {
          id: item.id ? String(item.id) : generateId(),
          text: String(item.text)
        };
      } else {
        return { id: generateId(), text: String(item) };
      }
    });

    // Replace in-memory tasks with normalized list and render
    tasks = normalized;
    taskList.innerHTML = '';
    tasks.forEach(createTaskElement);

    // If normalization changed the stored format, persist it
    saveTasks();
  }

  // Event listeners --------------------------------------------------------

  // Add button click -> add task
  addButton.addEventListener('click', () => addTask(undefined, true));

  // Enter key in input -> add task
  taskInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      addTask(undefined, true);
    }
  });

  // Event delegation for remove buttons (works for dynamically added items)
  taskList.addEventListener('click', (event) => {
    if (event.target && event.target.classList.contains('remove-btn')) {
      const li = event.target.closest('li');
      if (!li) return;
      const id = li.dataset.id;
      removeTaskById(id);
    }
  });

  // Initialize: load saved tasks when page is ready
  loadTasks();
});
