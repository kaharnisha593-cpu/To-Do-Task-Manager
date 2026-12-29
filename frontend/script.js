
// ========================================
// 1. BACKEND API
// ========================================

const API_URL = 'http://localhost:5000/api/tasks';


// ========================================
// 2. HTML ELEMENTS
// ========================================

const taskForm = document.getElementById('taskForm');
const taskFormSection = document.getElementById('taskFormSection');
const taskList = document.getElementById('taskList');

const addTaskBtn = document.getElementById('addTaskBtn');
const cancelBtn = document.getElementById('cancelBtn');

const titleInput = document.getElementById('title');
const descriptionInput = document.getElementById('description');
const priorityInput = document.getElementById('priority');
const categoryInput = document.getElementById('category');
const dueDateInput = document.getElementById('dueDate');
const taskIdInput = document.getElementById('taskId');

const formTitle = document.getElementById('formTitle');

const searchInput = document.getElementById('searchInput');
const priorityFilter = document.getElementById('priorityFilter');
const statusFilter = document.getElementById('statusFilter');
const categoryFilter = document.getElementById('categoryFilter');
const sortFilter = document.getElementById('sortFilter');

const totalTasksElement = document.getElementById('totalTasks');
const pendingTasksElement = document.getElementById('pendingTasks');
const completedTasksElement = document.getElementById('completedTasks');
const overdueTasksElement = document.getElementById('overdueTasks');
const upcomingTasksElement = document.getElementById('upcomingTasks');

const progressBar = document.getElementById('progressBar');
const progressPercentage = document.getElementById('progressPercentage');
const progressText = document.getElementById('progressText');

const upcomingList = document.getElementById('upcomingList');

let tasks = [];


// ========================================
// 3. DATE HELPER FUNCTIONS
// ========================================

function getTodayString() {

    const today = new Date();

    return today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0');

}


function getDatePart(dateValue) {

    if (!dateValue) return '';

    return String(dateValue).split('T')[0];

}


function formatDate(dateValue) {

    if (!dateValue) return 'No due date';

    const datePart = getDatePart(dateValue);

    const date = new Date(datePart + 'T00:00:00');

    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });

}


// ========================================
// 4. LOAD ALL TASKS
// ========================================

async function loadTasks() {

    try {

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Unable to load tasks');
        }

        tasks = await response.json();

        displayTasks();
        updateDashboard();

    } catch (error) {

        taskList.textContent =
            'Error loading tasks. Check whether the backend server is running.';

        console.error(error);

    }

}


// ========================================
// 5. DISPLAY, SEARCH, FILTER AND SORT
// ========================================

function displayTasks() {

    taskList.innerHTML = '';

    const searchText = searchInput.value.toLowerCase().trim();

    const selectedPriority = priorityFilter.value;
    const selectedStatus = statusFilter.value;
    const selectedCategory = categoryFilter.value;
    const selectedSort = sortFilter.value;


    // Search and filter
    let filteredTasks = tasks.filter(task => {

        const matchesSearch =
            (task.title || '').toLowerCase().includes(searchText) ||
            (task.description || '').toLowerCase().includes(searchText);

        const matchesPriority =
            selectedPriority === 'All' ||
            task.priority === selectedPriority;

        const matchesStatus =
            selectedStatus === 'All' ||
            (selectedStatus === 'Completed' && task.completed) ||
            (selectedStatus === 'Pending' && !task.completed);

        const matchesCategory =
            selectedCategory === 'All' ||
            (task.category || 'Personal') === selectedCategory;

        return matchesSearch &&
            matchesPriority &&
            matchesStatus &&
            matchesCategory;

    });


    // Sorting
    const priorityOrder = {
        High: 3,
        Medium: 2,
        Low: 1
    };

    filteredTasks.sort((a, b) => {

        if (selectedSort === 'newest') {
            return new Date(b.createdAt || 0) -
                new Date(a.createdAt || 0);
        }

        if (selectedSort === 'oldest') {
            return new Date(a.createdAt || 0) -
                new Date(b.createdAt || 0);
        }

        if (selectedSort === 'dueSoon') {

            const dateA = getDatePart(a.dueDate) || '9999-12-31';
            const dateB = getDatePart(b.dueDate) || '9999-12-31';

            return dateA.localeCompare(dateB);

        }

        if (selectedSort === 'dueLate') {

            const dateA = getDatePart(a.dueDate) || '0000-01-01';
            const dateB = getDatePart(b.dueDate) || '0000-01-01';

            return dateB.localeCompare(dateA);

        }

        if (selectedSort === 'priorityHigh') {
            return (priorityOrder[b.priority] || 0) -
                (priorityOrder[a.priority] || 0);
        }

        if (selectedSort === 'priorityLow') {
            return (priorityOrder[a.priority] || 0) -
                (priorityOrder[b.priority] || 0);
        }

        return 0;

    });


    // No tasks
    if (filteredTasks.length === 0) {

        taskList.textContent = tasks.length === 0
            ? 'No tasks available. Add your first task!'
            : 'No matching tasks found!';

        return;

    }


    // Display task cards
    filteredTasks.forEach(task => {

        const card = document.createElement('div');
        card.className = 'task-card';


        // Title
        const heading = document.createElement('h3');
        heading.textContent = task.title || 'Untitled Task';

        if (task.completed) {
            heading.classList.add('completed-title');
        }


        // Description
        const description = document.createElement('p');
        description.textContent =
            task.description || 'No description';


        // Priority
        const priority = document.createElement('span');
        priority.className =
            'priority ' + (task.priority || 'Medium').toLowerCase();

        priority.textContent = task.priority || 'Medium';


        // Category
        const category = document.createElement('span');
        category.className = 'category-badge';
        category.textContent = task.category || 'Personal';


        // Status
        const status = document.createElement('span');
        status.className = 'status-badge';
        status.textContent = task.completed ? 'Completed' : 'Pending';


        // Due date
        const dueDateText = document.createElement('p');

        if (task.dueDate) {

            const datePart = getDatePart(task.dueDate);

            dueDateText.textContent = 'Due Date: ' + formatDate(task.dueDate);

            if (!task.completed && datePart < getTodayString()) {

                dueDateText.textContent += ' - OVERDUE';
                dueDateText.style.color = '#dc2626';
                dueDateText.style.fontWeight = 'bold';

            } else if (!task.completed && datePart === getTodayString()) {

                dueDateText.textContent += ' - DUE TODAY';
                dueDateText.style.color = '#d97706';
                dueDateText.style.fontWeight = 'bold';

            }

        } else {

            dueDateText.textContent = 'No due date';

        }


        // Complete / Undo button
        const completeBtn = document.createElement('button');

        completeBtn.textContent = task.completed
            ? 'Undo'
            : 'Complete';

        completeBtn.className = 'complete-btn';
        completeBtn.dataset.action = 'complete';
        completeBtn.dataset.id = task._id;


        // Edit button
        const editBtn = document.createElement('button');

        editBtn.textContent = 'Edit';
        editBtn.className = 'edit-btn';
        editBtn.dataset.action = 'edit';
        editBtn.dataset.id = task._id;


        // Delete button
        const deleteBtn = document.createElement('button');

        deleteBtn.textContent = 'Delete';
        deleteBtn.className = 'delete-btn';
        deleteBtn.dataset.action = 'delete';
        deleteBtn.dataset.id = task._id;


        // Meta information
        const meta = document.createElement('div');
        meta.className = 'task-meta';

        meta.append(priority, category, status);


        // Buttons container
        const actions = document.createElement('div');
        actions.className = 'task-actions';

        actions.append(completeBtn, editBtn, deleteBtn);


        // Add card content
        card.append(
            heading,
            description,
            meta,
            dueDateText,
            actions
        );

        taskList.appendChild(card);

    });

}


// ========================================
// 6. ADD OR UPDATE TASK
// ========================================

taskForm.addEventListener('submit', async (event) => {

    event.preventDefault();

    const title = titleInput.value.trim();

    if (!title) {

        alert('Please enter a task title.');
        return;

    }


    const taskData = {

        title: title,

        description: descriptionInput.value.trim(),

        priority: priorityInput.value,

        category: categoryInput.value,

        dueDate: dueDateInput.value || null

    };


    try {

        const taskId = taskIdInput.value;

        const response = await fetch(
            taskId ? `${API_URL}/${taskId}` : API_URL,
            {
                method: taskId ? 'PUT' : 'POST',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify(taskData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || 'Unable to save task');
        }

        alert(taskId
            ? 'Task updated successfully!'
            : 'Task added successfully!');

        resetForm();

        await loadTasks();

    } catch (error) {

        alert(error.message);
        console.error(error);

    }

});


// ========================================
// 7. OPEN ADD TASK FORM
// ========================================

addTaskBtn.addEventListener('click', () => {

    resetForm();

    taskFormSection.classList.remove('hidden');

    formTitle.textContent = 'Add New Task';

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });

});


// ========================================
// 8. RESET AND CANCEL FORM
// ========================================

function resetForm() {

    taskForm.reset();

    taskIdInput.value = '';

    priorityInput.value = 'Medium';
    categoryInput.value = 'Personal';

    formTitle.textContent = 'Add New Task';

    taskFormSection.classList.add('hidden');

}


cancelBtn.addEventListener('click', resetForm);


// ========================================
// 9. EDIT, DELETE AND COMPLETE TASK
// ========================================

taskList.addEventListener('click', async (event) => {

    const button = event.target.closest('button[data-action]');

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    const task = tasks.find(item => item._id === id);

    if (!task) return;


    // Edit task
    if (action === 'edit') {

        taskIdInput.value = task._id;

        titleInput.value = task.title || '';
        descriptionInput.value = task.description || '';

        priorityInput.value = task.priority || 'Medium';
        categoryInput.value = task.category || 'Personal';

        dueDateInput.value = task.dueDate
            ? getDatePart(task.dueDate)
            : '';

        formTitle.textContent = 'Edit Task';

        taskFormSection.classList.remove('hidden');

        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });

        return;

    }


    // Delete task
    if (action === 'delete') {

        const confirmDelete = confirm(
            'Are you sure you want to delete this task?'
        );

        if (!confirmDelete) return;

        try {

            const response = await fetch(`${API_URL}/${id}`, {
                method: 'DELETE'
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to delete task');
            }

            alert('Task deleted successfully!');

            await loadTasks();

        } catch (error) {

            alert(error.message);

        }

        return;

    }


    // Complete or undo task
    if (action === 'complete') {

        try {

            const response = await fetch(`${API_URL}/${id}`, {

                method: 'PUT',

                headers: {
                    'Content-Type': 'application/json'
                },

                body: JSON.stringify({
                    completed: !task.completed
                })

            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Unable to update task');
            }

            await loadTasks();

        } catch (error) {

            alert(error.message);

        }

    }

});


// ========================================
// 10. UPDATE DASHBOARD STATISTICS
// ========================================

function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const today = getTodayString();


    // Overdue tasks
    const overdue = tasks.filter(task => {

        return !task.completed &&
            task.dueDate &&
            getDatePart(task.dueDate) < today;

    }).length;


    // Upcoming tasks: pending tasks due today or later
    const upcoming = tasks.filter(task => {

        return !task.completed &&
            task.dueDate &&
            getDatePart(task.dueDate) >= today;

    }).length;


    // Display statistics
    totalTasksElement.textContent = total;
    pendingTasksElement.textContent = pending;
    completedTasksElement.textContent = completed;
    overdueTasksElement.textContent = overdue;
    upcomingTasksElement.textContent = upcoming;


    // Progress percentage
    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    progressBar.style.width = percentage + '%';

    progressPercentage.textContent = percentage + '%';

    progressText.textContent = total === 0
        ? 'You have not added any tasks yet.'
        : `${completed} out of ${total} tasks completed.`;


    // Update upcoming task list
    displayUpcomingTasks();

}


// ========================================
// 11. UPCOMING TASK REMINDERS
// ========================================

function displayUpcomingTasks() {

    upcomingList.innerHTML = '';

    const today = getTodayString();

    const upcoming = tasks
        .filter(task => {

            return !task.completed &&
                task.dueDate &&
                getDatePart(task.dueDate) >= today;

        })
        .sort((a, b) => {

            return getDatePart(a.dueDate)
                .localeCompare(getDatePart(b.dueDate));

        })
        .slice(0, 5);


    if (upcoming.length === 0) {

        upcomingList.textContent = 'No upcoming tasks.';
        upcomingList.className = 'empty-message';

        return;

    }

    upcomingList.className = '';

    upcoming.forEach(task => {

        const item = document.createElement('div');
        item.className = 'upcoming-item';

        const title = document.createElement('strong');
        title.textContent = task.title;

        const date = document.createElement('small');

        date.textContent =
            `${formatDate(task.dueDate)} | ${task.priority} Priority`;

        item.append(title, date);

        upcomingList.appendChild(item);

    });

}


// ========================================
// 12. SEARCH TASKS
// ========================================

searchInput.addEventListener('input', displayTasks);


// ========================================
// 13. FILTER TASKS
// ========================================

priorityFilter.addEventListener('change', displayTasks);

statusFilter.addEventListener('change', displayTasks);

categoryFilter.addEventListener('change', displayTasks);


// ========================================
// 14. SORT TASKS
// ========================================

sortFilter.addEventListener('change', displayTasks);


// ========================================
// 15. LOAD TASKS WHEN WEBSITE OPENS
// ========================================

loadTasks();
