
// 1. HTML 요소 가져오기
const taskInput = document.getElementById("task-input");
const dateInput = document.getElementById("date-input");
const addButton = document.getElementById("add-button");
const taskList = document.getElementById("task-list");
const archiveList = document.getElementById("archive-list");
const editModal = document.getElementById("edit-modal");
const editTitleInput = document.getElementById("edit-title");
const editDateInput = document.getElementById("edit-date");
const cancelEditButton = document.getElementById("cancel-edit");
const saveEditButton = document.getElementById("save-edit");
const deleteModal = document.getElementById("delete-modal");
const cancelDeleteButton = document.getElementById("cancel-delete");
const confirmDeleteButton = document.getElementById("confirm-delete");

let deletingTask = null;

let editingTask = null;
// 2. localStorage에서 기존 할 일 데이터 불러오기
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

// 3. 할 일 목록과 보관함을 화면에 표시하는 함수
function renderTasks() {
    // 기존 화면 초기화
    taskList.innerHTML = "";
    archiveList.innerHTML = "";


    tasks.sort(function(a, b) {
        return a.date.localeCompare(b.date);
    });

    // 배열에 저장된 할 일을 하나씩 화면에 표시
    tasks.forEach(function(task) {
        const newTask = document.createElement("li");

        // 체크박스 생성
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // 할 일 내용과 마감일 표시
        const taskInfo = document.createElement("div");
        taskInfo.classList.add("task-info");

        const taskTitle = document.createElement("span");
        taskTitle.classList.add("task-title");
        taskTitle.textContent = task.title;

        const taskDate = document.createElement("span");
        taskDate.classList.add("task-date");
        taskDate.textContent = task.date.replaceAll("-", ".");

        taskInfo.appendChild(taskTitle);
        taskInfo.appendChild(taskDate);

        const editButton = document.createElement("button");
        editButton.innerHTML = '<i data-lucide="pencil"></i>';
        editButton.classList.add("edit-button");
        editButton.setAttribute("aria-label", "수정");

        editButton.addEventListener("click", function() {
            editingTask = task;

            editTitleInput.value = task.title;
            editDateInput.value = task.date;

            editModal.showModal();
        });

        const deleteButton = document.createElement("button");
        deleteButton.innerHTML = '<i data-lucide="trash-2"></i>';
        deleteButton.classList.add("delete-button");
        deleteButton.setAttribute("aria-label", "삭제");

        deleteButton.addEventListener("click", function() {
            deletingTask = task;
            deleteModal.showModal();
        });

        // li 안에 체크박스와 텍스트, 삭제/수정 버튼 추가
        newTask.appendChild(checkbox);
        newTask.appendChild(taskInfo);
        newTask.appendChild(editButton);
        newTask.appendChild(deleteButton);

        // 완료 여부에 따라 목록 구분
        if (task.completed) {
            archiveList.appendChild(newTask);
        } else {
            taskList.appendChild(newTask);
        }

        // 체크박스 상태가 바뀌었을 때
        checkbox.addEventListener("change", function() {
            task.completed = checkbox.checked;

            // 변경된 데이터 저장
            localStorage.setItem("tasks", JSON.stringify(tasks));

            // 화면 다시 그리기
            renderTasks();
        });

    });

    lucide.createIcons();

    
}

confirmDeleteButton.addEventListener("click", function() {
    if (deletingTask === null) {
        return;
    }

    tasks = tasks.filter(function(item) {
        return item.id !== deletingTask.id;
    });

    localStorage.setItem("tasks", JSON.stringify(tasks));

    renderTasks();
    deleteModal.close();
    deletingTask = null;
});

cancelDeleteButton.addEventListener("click", function() {
    deleteModal.close();
    deletingTask = null;
});

deleteModal.addEventListener("close", function() {
    deletingTask = null;
});

cancelEditButton.addEventListener("click", function() {
    editModal.close();
    editingTask = null;
});

saveEditButton.addEventListener("click", function() {
    const newTitle = editTitleInput.value.trim();
    const newDate = editDateInput.value;

    // 입력값 검사
    if (newTitle === "" || newDate === "") {
        alert("할 일을 입력해주세요.");
        return;
    }

    // 수정 중인 할 일이 있는지 확인
    if (editingTask === null) {
        return;
    }

    // 데이터 수정
    editingTask.title = newTitle;
    editingTask.date = newDate;

    // localStorage 저장
    localStorage.setItem("tasks", JSON.stringify(tasks));

    // 화면 갱신
    renderTasks();

    // 팝업 닫기
    editModal.close();
    editingTask = null;
});

// 4. 추가 버튼을 눌렀을 때
addButton.addEventListener("click", function() {
    const task = taskInput.value.trim();
    const date = dateInput.value;

    // 입력값 검사
    if (task === "" || date === "") {
        alert("할 일과 마감일을 모두 입력해주세요.");
        return;
    }

    // 새로운 할 일 객체 생성
    const newTaskData = {
        id: Date.now(),
        title: task,
        date: date,
        completed: false
    };

    // 배열에 새로운 할 일 추가
    tasks.push(newTaskData);

    // localStorage에 저장
    localStorage.setItem("tasks", JSON.stringify(tasks));

    // 화면 갱신
    renderTasks();

    // 입력창 초기화
    taskInput.value = "";
    dateInput.value = "";
});

// 5. 페이지를 처음 열었을 때 저장된 할 일 표시
renderTasks();

taskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        addButton.click();
    }
});

dateInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        addButton.click();
    }
});

taskInput.value = "";
dateInput.value = "";
taskInput.focus();