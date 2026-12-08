// StudyMate uses one array for all task data and one LocalStorage key.
const STORAGE_KEY = "studymate-tasks";
let tasks = loadTasks();
let currentFilter = "all";
let toastTimer;

// HTML elements
const taskForm = document.getElementById("task-form");
const subjectInput = document.getElementById("subject");
const descriptionInput = document.getElementById("description");
const subjectError = document.getElementById("subject-error");
const descriptionError = document.getElementById("description-error");
const formFeedback = document.getElementById("form-feedback");
const characterCount = document.getElementById("character-count");
const characterCountWrapper = document.getElementById("character-count-wrapper");
const taskList = document.getElementById("task-list");
const emptyState = document.getElementById("empty-state");
const emptyTitle = document.getElementById("empty-title");
const emptyMessage = document.getElementById("empty-message");
const emptyAddTaskButton = document.getElementById("empty-add-task");
const taskCountLabel = document.getElementById("task-count-label");
const filterButtons = document.querySelectorAll(".filter-button");
const storageStatus = document.getElementById("storage-status");
const toast = document.getElementById("toast");

// Read saved tasks. If storage is empty or invalid, start with an empty list.
function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch (error) {
    return [];
  }
}

// Save the current array. The return value lets the form show a useful message.
function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    storageStatus.classList.add("storage-error");
    storageStatus.querySelector("span").textContent = "Storage unavailable";
    return false;
  }
}

function showError(input, errorElement, message) {
  input.classList.add("invalid");
  input.setAttribute("aria-invalid", "true");
  errorElement.textContent = message;
}

function clearErrors() {
  [subjectInput, descriptionInput].forEach((input) => {
    input.classList.remove("invalid");
    input.removeAttribute("aria-invalid");
  });
  subjectError.textContent = "";
  descriptionError.textContent = "";
}

function addTask(event) {
  event.preventDefault();
  clearErrors();
  formFeedback.textContent = "";

  const subject = subjectInput.value.trim();
  const description = descriptionInput.value.trim();
  let isValid = true;

  if (subject.length === 0) {
    showError(subjectInput, subjectError, "Please enter a subject name.");
    isValid = false;
  } else if (subject.length < 2) {
    showError(subjectInput, subjectError, "Subject must be at least 2 characters.");
    isValid = false;
  }

  if (description.length === 0) {
    showError(descriptionInput, descriptionError, "Please describe your study task.");
    isValid = false;
  } else if (description.length < 5) {
    showError(descriptionInput, descriptionError, "Description must be at least 5 characters.");
    isValid = false;
  }

  if (!isValid) {
    // Move keyboard and screen-reader users to the first invalid field.
    const firstInvalidInput = taskForm.querySelector(".invalid");
    firstInvalidInput.focus();
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    subject: subject,
    description: description,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  const wasSaved = saveTasks();
  currentFilter = "all";
  updateFilterButtons();
  renderApp();

  taskForm.reset();
  updateCharacterCount();
  subjectInput.focus();
  formFeedback.textContent = wasSaved
    ? "Task added! You're one step closer to your goal."
    : "Task added for this visit, but your browser could not save it.";
}

function createTaskElement(task) {
  const taskItem = document.createElement("article");
  taskItem.className = task.completed ? "task-item completed" : "task-item";
  taskItem.dataset.taskId = task.id;

  // This markup contains only our own static interface elements.
  taskItem.innerHTML = `
    <label class="task-check">
      <input type="checkbox" data-action="toggle" ${task.completed ? "checked" : ""}
        aria-label="${task.completed ? "Mark task as pending" : "Mark task as completed"}">
      <span class="custom-checkbox" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <path d="m5 12 4 4L19 6"/>
        </svg>
      </span>
    </label>
    <div class="task-content">
      <div class="task-meta">
        <span class="subject-tag"></span>
        <time class="task-date"></time>
      </div>
      <p class="task-description"></p>
    </div>
    <button class="delete-task" type="button" data-action="delete" aria-label="Delete task" title="Delete task">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v5M14 11v5"/>
      </svg>
    </button>
  `;

  // textContent safely displays user-entered text instead of treating it as HTML.
  taskItem.querySelector(".subject-tag").textContent = task.subject;
  taskItem.querySelector(".task-description").textContent = task.description;

  const taskDate = taskItem.querySelector(".task-date");
  taskDate.dateTime = task.createdAt;
  taskDate.textContent = formatTaskDate(task.createdAt);

  return taskItem;
}

function formatTaskDate(dateString) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const today = new Date();
  const isToday = date.toDateString() === today.toDateString();

  if (isToday) {
    return "Added today";
  }

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric"
  }).format(date);

  return `Added ${formattedDate}`;
}

function renderTasks() {
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "completed") return task.completed;
    if (currentFilter === "pending") return !task.completed;
    return true;
  });

  taskList.innerHTML = "";
  visibleTasks.forEach((task) => {
    taskList.appendChild(createTaskElement(task));
  });

  const hasVisibleTasks = visibleTasks.length > 0;
  taskList.hidden = !hasVisibleTasks;
  emptyState.hidden = hasVisibleTasks;

  if (!hasVisibleTasks) {
    updateEmptyState();
  }
}

function updateEmptyState() {
  emptyAddTaskButton.hidden = true;

  if (tasks.length === 0) {
    emptyTitle.textContent = "Your next win starts here";
    emptyMessage.textContent = "Add your first study task and turn your plans into progress.";
    emptyAddTaskButton.hidden = false;
  } else if (currentFilter === "completed") {
    emptyTitle.textContent = "No completed tasks yet";
    emptyMessage.textContent = "Select a task's checkbox and your first win will appear here.";
  } else if (currentFilter === "pending") {
    emptyTitle.textContent = "You're all caught up!";
    emptyMessage.textContent = "Every task is complete. Great work—enjoy the moment!";
  }
}

function updateStats() {
  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  document.getElementById("total-tasks").textContent = tasks.length;
  document.getElementById("completed-tasks").textContent = completedCount;
  document.getElementById("pending-tasks").textContent = pendingCount;
  document.getElementById("nav-task-count").textContent = tasks.length;
  taskCountLabel.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;

  document.getElementById("progress-percent").textContent = `${progress}%`;
  document.getElementById("progress-bar").style.width = `${progress}%`;
  document.getElementById("progress-track").setAttribute("aria-valuenow", progress);

  let progressMessage = "Add a task to get started.";
  if (tasks.length > 0 && progress === 100) {
    progressMessage = "Amazing! Every task is complete.";
  } else if (tasks.length > 0) {
    progressMessage = `${completedCount} of ${tasks.length} completed — keep going!`;
  }
  document.getElementById("progress-message").textContent = progressMessage;
}

function renderApp() {
  renderTasks();
  updateStats();
}

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", isActive);
  });
}

function updateCharacterCount() {
  const length = descriptionInput.value.length;
  characterCount.textContent = length;
  characterCountWrapper.classList.toggle("near-limit", length >= 210);
}

function showToast(message) {
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("show");
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

function focusTaskForm(event) {
  event.preventDefault();
  document.getElementById("add-task").scrollIntoView({
    behavior: "smooth",
    block: "center"
  });
  subjectInput.focus({ preventScroll: true });
}

// Form events
taskForm.addEventListener("submit", addTask);

subjectInput.addEventListener("input", () => {
  subjectInput.classList.remove("invalid");
  subjectInput.removeAttribute("aria-invalid");
  subjectError.textContent = "";
  formFeedback.textContent = "";
});

descriptionInput.addEventListener("input", () => {
  descriptionInput.classList.remove("invalid");
  descriptionInput.removeAttribute("aria-invalid");
  descriptionError.textContent = "";
  formFeedback.textContent = "";
  updateCharacterCount();
});

// One click listener handles every delete button, including buttons added later.
taskList.addEventListener("click", (event) => {
  const deleteButton = event.target.closest('[data-action="delete"]');
  if (!deleteButton) return;

  const taskItem = deleteButton.closest(".task-item");
  const taskId = taskItem.dataset.taskId;
  tasks = tasks.filter((task) => task.id !== taskId);

  saveTasks();
  renderApp();
  showToast("Task deleted.");
});

// One change listener handles every task checkbox.
taskList.addEventListener("change", (event) => {
  const checkbox = event.target.closest('[data-action="toggle"]');
  if (!checkbox) return;

  const taskItem = checkbox.closest(".task-item");
  const taskId = taskItem.dataset.taskId;
  const task = tasks.find((item) => item.id === taskId);
  if (!task) return;

  task.completed = checkbox.checked;
  saveTasks();
  renderApp();
  showToast(task.completed ? "Nice work! Task completed." : "Task moved back to pending.");
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    updateFilterButtons();
    renderTasks();
  });
});

document.querySelectorAll("[data-focus-form]").forEach((button) => {
  button.addEventListener("click", focusTaskForm);
});

// Set up the initial dashboard.
document.getElementById("current-date").textContent = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric"
}).format(new Date());

updateCharacterCount();
renderApp();
