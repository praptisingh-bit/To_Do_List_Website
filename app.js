const addTodoBtn = document.getElementById("addTodoBtn");
const inputTag = document.getElementById("todoInput");
const todoListUl = document.getElementById("todoList");
const remaining = document.getElementById("remaining-count");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");

const allButton = document.getElementById("allButton");
const activeButton = document.getElementById("activeButton");
const completedButton = document.getElementById("completedButton");

let todoText;
let todos = [];
let currentFilter = "all"; // "all" | "active" | "completed"

let todosString = localStorage.getItem("todos");
if (todosString) {
    todos = JSON.parse(todosString);
}
updateRemainingCount();

// populateTodos renders todos according to currentFilter
function populateTodos() {
    // choose which todos to display based on current filter
    let filteredTodos;
    if (currentFilter === "all") {
        filteredTodos = todos;
    } else if (currentFilter === "active") {
        filteredTodos = todos.filter(todo => !todo.isCompleted);
    } else if (currentFilter === "completed") {
        filteredTodos = todos.filter(todo => todo.isCompleted);
    } else {
        filteredTodos = todos;
    }

    // build HTML
    let string = "";
    for (const todo of filteredTodos) {
        string += `<li id="${todo.id}" class="todo-item ${todo.isCompleted ? "completed" : ""}">
            <input type="checkbox" class="todo-checkbox" ${todo.isCompleted ? "checked" : ""} >
            <span class="todo-text">${escapeHtml(todo.title)}</span>
            <button class="delete-btn" aria-label="Delete todo">×</button>
        </li>`;
    }
    todoListUl.innerHTML = string;

    // wire up checkbox listeners for the newly-rendered items
    const todoCheckboxes = document.querySelectorAll(".todo-checkbox");
    todoCheckboxes.forEach((element) => {
        element.addEventListener("click", (e) => {
            const li = element.parentNode;
            const id = li.id;
            if (element.checked) {
                li.classList.add("completed");
            } else {
                li.classList.remove("completed");
            }

            // update the todos array
            todos = todos.map(todo => {
                if (todo.id === id) {
                    return { ...todo, isCompleted: element.checked };
                }
                return todo;
            });

            persistTodos();
            updateRemainingCount();
            // re-apply filter (in case we are viewing active/completed)
            applyFilterToDom();
        });
    });

    // wire up delete buttons
    const deleteBtns = document.querySelectorAll(".delete-btn");
    deleteBtns.forEach((element) => {
        element.addEventListener("click", (e) => {
            const confirmation = confirm("Do you want to delete this todo?");
            if (!confirmation) return;
            const li = e.target.parentNode;
            const id = li.id;
            todos = todos.filter(todo => todo.id !== id);
            persistTodos();
            updateRemainingCount();
            populateTodos(); // re-render after deletion
        });
    });

    // ensure filter UI matches currentFilter
    setActiveButtonClass();
}

// helper: escape user input for safety (simple)
function escapeHtml(unsafe) {
    return unsafe
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function persistTodos() {
    localStorage.setItem("todos", JSON.stringify(todos));
}

function updateRemainingCount() {
    const left = todos.filter(item => !item.isCompleted).length;
    remaining.innerText = left;
}

// Apply filter by hiding/showing rendered DOM nodes (used after updates)
function applyFilterToDom() {
    const items = document.querySelectorAll(".todo-item");
    items.forEach(item => {
        const completed = item.classList.contains("completed");
        if (currentFilter === "all") {
            item.style.display = "flex";
        } else if (currentFilter === "active") {
            item.style.display = completed ? "none" : "flex";
        } else if (currentFilter === "completed") {
            item.style.display = completed ? "flex" : "none";
        }
    });
}

// set active CSS class on the three filter buttons
function setActiveButtonClass() {
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    if (currentFilter === "all") allButton.classList.add("active");
    else if (currentFilter === "active") activeButton.classList.add("active");
    else if (currentFilter === "completed") completedButton.classList.add("active");
}

// Filter button listeners (only attached once)
allButton.addEventListener("click", () => {
    currentFilter = "all";
    setActiveButtonClass();
    populateTodos();
});

activeButton.addEventListener("click", () => {
    currentFilter = "active";
    setActiveButtonClass();
    populateTodos();
});

completedButton.addEventListener("click", () => {
    currentFilter = "completed";
    setActiveButtonClass();
    populateTodos();
});

// Clear completed - attach once (outside populateTodos to avoid duplicates)
clearCompletedBtn.addEventListener("click", () => {
    const hadAny = todos.some(t => t.isCompleted);
    if (!hadAny) return; // nothing to do
    todos = todos.filter(todo => !todo.isCompleted);
    persistTodos();
    updateRemainingCount();
    populateTodos();
});

// Add new todo
addTodoBtn.addEventListener("click", () => {
    addNewTodoFromInput();
});

// support Enter key in input
inputTag.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        addNewTodoFromInput();
    }
});

function addNewTodoFromInput() {
    todoText = inputTag.value;
    if (!todoText || todoText.trim().length < 4) {
        alert("You cannot add a todo that small!");
        return;
    }
    inputTag.value = "";
    const todo = {
        id: "todo-" + Date.now(),
        title: todoText.trim(),
        isCompleted: false
    };
    todos.push(todo);
    persistTodos();
    updateRemainingCount();
    populateTodos();
}

populateTodos();
