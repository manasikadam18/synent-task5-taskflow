
// =============================================
// TASKFLOW 2.0 - PREMIUM PRODUCTIVITY DASHBOARD
// =============================================


// 1. SELECT HTML ELEMENTS

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

const totalTasks = document.getElementById("totalTasks");
const activeTasks = document.getElementById("activeTasks");
const completedTasks = document.getElementById("completedTasks");

const emptyState = document.getElementById("emptyState");
const remainingTasks = document.getElementById("remainingTasks");

const clearCompleted = document.getElementById("clearCompleted");
const currentDate = document.getElementById("currentDate");

const filterButtons = document.querySelectorAll(".filter-btn");

const progressFill = document.getElementById("progressFill");
const progressPercentage = document.getElementById("progressPercentage");
const progressMessage = document.getElementById("progressMessage");
const progressTrack = document.getElementById("progressTrack");

const filterCount = document.getElementById("filterCount");

const toast = document.getElementById("toast");


// 2. LOAD SAVED TASKS

const STORAGE_KEY = "taskflowTasks";

function loadTasks() {

    try {

        const savedTasks = localStorage.getItem(STORAGE_KEY);

        if (!savedTasks) {
            return [];
        }

        const parsedTasks = JSON.parse(savedTasks);

        if (!Array.isArray(parsedTasks)) {
            return [];
        }

        // Validate saved task data
        return parsedTasks.filter(task =>
            task &&
            (typeof task.id === "string" ||
             typeof task.id === "number") &&
            typeof task.text === "string" &&
            typeof task.completed === "boolean"
        );

    } catch (error) {

        console.error("Unable to load saved tasks:", error);

        showToast("Unable to load saved tasks.");

        return [];

    }

}

let tasks = loadTasks();

let currentFilter = "all";
let toastTimeout;


// 3. DISPLAY CURRENT DATE

currentDate.textContent = new Date().toLocaleDateString(
    "en-IN",
    {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }
);


// 4. SAVE TASKS TO LOCAL STORAGE

function saveTasks() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(tasks)
        );

        return true;

    } catch (error) {

        console.error("Unable to save tasks:", error);

        showToast("Could not save tasks. Check browser storage.");

        return false;

    }

}


// 5. SHOW NOTIFICATION

function showToast(message) {

    toast.textContent = message;

    toast.classList.add("show");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {

        toast.classList.remove("show");

    }, 2500);

}


// 6. ADD NEW TASK

taskForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const taskName = taskInput.value.trim();

    if (taskName === "") {

        showToast("Please enter a task first.");

        return;

    }

    const newTask = {

        id: Date.now().toString() +
            Math.random().toString(36).slice(2),

        text: taskName,

        completed: false

    };

    tasks.push(newTask);

    if (!saveTasks()) {

        tasks.pop();

        return;

    }

    taskInput.value = "";

    renderTasks();

    taskInput.focus();

    showToast("Your new task has been added!");

});


// 7. RENDER TASKS

function renderTasks() {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "active") {

            return !task.completed;

        }

        if (currentFilter === "completed") {

            return task.completed;

        }

        return true;

    });


    // Display each task

    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {

            li.classList.add("completed");

        }


        // Checkbox

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";

        checkbox.checked = task.completed;

        checkbox.setAttribute(
            "aria-label",
            "Mark task as completed"
        );


        checkbox.addEventListener("change", function() {

            task.completed = checkbox.checked;

            if (!saveTasks()) {

                task.completed = !checkbox.checked;

                renderTasks();

                return;

            }

            renderTasks();

            showToast(
                task.completed
                    ? "Great job! Task completed."
                    : "Task marked as active."
            );

        });


        // Task text

        const span = document.createElement("span");

        span.className = "task-text";

        span.textContent = task.text;


        // Delete button

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";

        deleteButton.type = "button";

        deleteButton.setAttribute(
            "aria-label",
            "Delete task: " + task.text
        );


        deleteButton.addEventListener("click", function() {

            const previousTasks = tasks;

            tasks = tasks.filter(item => item.id !== task.id);

            if (!saveTasks()) {

                tasks = previousTasks;

                return;

            }

            renderTasks();

            showToast("Task deleted successfully.");

        });


        // Add elements to task item

        li.appendChild(checkbox);

        li.appendChild(span);

        li.appendChild(deleteButton);

        taskList.appendChild(li);

    });


    // Update the empty state

    updateEmptyState(filteredTasks);


    // Update statistics

    updateStatistics(filteredTasks);

}


// 8. EMPTY STATE

function updateEmptyState(filteredTasks) {

    if (filteredTasks.length === 0) {

        emptyState.style.display = "block";

        const heading = emptyState.querySelector("h3");

        const description = emptyState.querySelector("p");

        if (currentFilter === "active" && tasks.length > 0) {

            heading.textContent = "All caught up!";

            description.textContent =
                "You don't have any active tasks.";

        } else if (
            currentFilter === "completed" &&
            tasks.length > 0
        ) {

            heading.textContent = "Nothing completed yet";

            description.textContent =
                "Complete a task to see it here.";

        } else {

            heading.textContent = "No tasks here yet";

            description.textContent =
                "A fresh start is always a good idea. Add your first task above!";

        }

    } else {

        emptyState.style.display = "none";

    }

}


// 9. UPDATE STATISTICS AND PROGRESS

function updateStatistics(filteredTasks) {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const active = total - completed;


    // Statistics

    totalTasks.textContent = total;

    activeTasks.textContent = active;

    completedTasks.textContent = completed;


    // Remaining tasks

    remainingTasks.textContent =
        `${active} ${active === 1 ? "task" : "tasks"} remaining`;


    // Filter count

    filterCount.textContent =
        `${filteredTasks.length} ${
            filteredTasks.length === 1 ? "task" : "tasks"
        }`;


    // Calculate progress percentage

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    progressPercentage.textContent = `${percentage}%`;

    progressFill.style.width = `${percentage}%`;

    progressTrack.setAttribute(
        "aria-valuenow",
        percentage
    );


    // Progress message

    if (total === 0) {

        progressMessage.textContent =
            "Start completing tasks to track your progress.";

    } else if (percentage === 100) {

        progressMessage.textContent =
            "Amazing! You completed all your tasks. Keep it up!";

    } else if (percentage >= 50) {

        progressMessage.textContent =
            "Great progress! You're more than halfway there.";

    } else {

        progressMessage.textContent =
            "Keep going! Every completed task brings you closer.";

    }

}


// 10. FILTER TASKS

filterButtons.forEach(button => {

    button.addEventListener("click", function() {

        currentFilter = button.dataset.filter;


        // Update active filter styling

        filterButtons.forEach(btn => {

            btn.classList.remove("active");

            btn.setAttribute("aria-pressed", "false");

        });


        button.classList.add("active");

        button.setAttribute("aria-pressed", "true");


        renderTasks();

    });

});


// 11. CLEAR COMPLETED TASKS

clearCompleted.addEventListener("click", function() {

    const previousTasks = tasks;

    const completedCount = tasks.filter(
        task => task.completed
    ).length;


    if (completedCount === 0) {

        showToast("There are no completed tasks to clear.");

        return;

    }


    tasks = tasks.filter(
        task => !task.completed
    );


    if (!saveTasks()) {

        tasks = previousTasks;

        return;

    }


    renderTasks();

    showToast(
        `${completedCount} completed ${
            completedCount === 1 ? "task" : "tasks"
        } cleared!`
    );

});


// 12. INITIALIZE APPLICATION

renderTasks();

