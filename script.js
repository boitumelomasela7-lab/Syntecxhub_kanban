// -------------------------------
// Kanban Board - Drag & Drop + localStorage
// -------------------------------

const board = document.getElementById('board');
const columns = {
  todo:  document.getElementById('todo-list'),
  doing: document.getElementById('doing-list'),
  done:  document.getElementById('done-list')
};

let tasks = JSON.parse(localStorage.getItem('kanbanTasks')) || {
  todo:  [],
  doing: [],
  done:  []
};

// -------------------------------
// Render all tasks
// -------------------------------
function renderTasks() {
  Object.keys(columns).forEach(status => {
    const list = columns[status];
    list.innerHTML = '';

    tasks[status].forEach((taskText, index) => {
      const task = document.createElement('div');
      task.classList.add('task');
      task.draggable = true;
      task.dataset.status = status;
      task.dataset.index = index;

      task.innerHTML = `
        ${taskText}
        <button class="delete-btn">×</button>
      `;

      // Delete task
      task.querySelector('.delete-btn').addEventListener('click', () => {
        tasks[status].splice(index, 1);
        saveAndRender();
      });

      list.appendChild(task);
    });
  });
}

// -------------------------------
// Save to localStorage & re-render
// -------------------------------
function saveAndRender() {
  localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
  renderTasks();
}

// -------------------------------
// Drag & Drop logic
// -------------------------------
let draggedTask = null;

board.addEventListener('dragstart', e => {
  if (e.target.classList.contains('task')) {
    draggedTask = e.target;
    setTimeout(() => draggedTask.classList.add('dragging'), 0);
  }
});

board.addEventListener('dragend', e => {
  if (draggedTask) {
    draggedTask.classList.remove('dragging');
    draggedTask = null;
  }
});

board.addEventListener('dragover', e => {
  e.preventDefault();
});

board.addEventListener('drop', e => {
  e.preventDefault();
  if (!draggedTask) return;

  const dropTarget = e.target.closest('.task-list');
  if (!dropTarget) return;

  const newStatus = dropTarget.parentElement.dataset.status;
  const oldStatus = draggedTask.dataset.status;
  const oldIndex = parseInt(draggedTask.dataset.index);

  if (newStatus === oldStatus) {
    // Reordering within same column
    const afterElement = getDragAfterElement(dropTarget, e.clientY);
    if (afterElement == null) {
      dropTarget.appendChild(draggedTask);
    } else {
      dropTarget.insertBefore(draggedTask, afterElement);
    }
  } else {
    // Moving to different column
    tasks[oldStatus].splice(oldIndex, 1);
    tasks[newStatus].push(draggedTask.textContent.trim().replace('×',''));
  }

  saveAndRender();
});

// Helper: find where to insert dragged item
function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.task:not(.dragging)')];

  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    }
    return closest;
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// -------------------------------
// Add new task
// -------------------------------
document.querySelectorAll('.add-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const columnId = btn.dataset.column;
    const text = prompt('Enter task description:');
    if (text && text.trim()) {
      tasks[columnId].push(text.trim());
      saveAndRender();
    }
  });
});

// Initialize
renderTasks();