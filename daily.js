
// 1. HTML 요소 가져오기
const dtaskInput = document.getElementById("daily-task-input");
const daddButton = document.getElementById("daily-add-button");
const dtaskList = document.getElementById("daily-task-list");
const darchiveList = document.getElementById("daily-archive-list");
const historyList = document.getElementById("history-list");

// 수정 팝업 요소
const deditModal = document.getElementById("daily-edit-modal");
const deditTitleInput = document.getElementById("daily-edit-title");
const dcancelEditButton = document.getElementById("daily-cancel-edit");
const dsaveEditButton = document.getElementById("daily-save-edit");

let editingDailyTask = null;

const ddeleteModal = document.getElementById("delete-modal");
const dcancelDeleteButton = document.getElementById("cancel-delete");
const dconfirmDeleteButton = document.getElementById("confirm-delete");

let deletingDailyTask = null;
// 2. 날짜 관련 함수
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getToday() {
    return formatDate(new Date());
}

function getPastDate(days) {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return formatDate(date);
}

// 3. 날짜별 데이터 불러오기
let dailyHistory = JSON.parse(
    localStorage.getItem("dailyHistory")
) || {};

// 기존 버전의 데이터가 남아 있다면 이전하기
function migrateOldData() {
    const oldDate = localStorage.getItem("dailyDate");
    const oldTasks = localStorage.getItem("dailytasks");

    if (oldDate && oldTasks && !(oldDate in dailyHistory)) {
        try {
            dailyHistory[oldDate] = JSON.parse(oldTasks);
        } catch (error) {
            console.error("기존 데이터 변환 실패:", error);
        }
    }

    localStorage.removeItem("dailyDate");
    localStorage.removeItem("dailytasks");
}

migrateOldData();

// 4. 지난 7일 + 오늘만 보관
function cleanupHistory() {
    const validDates = [];

    for (let i = 0; i <= 7; i++) {
        validDates.push(getPastDate(i));
    }

    Object.keys(dailyHistory).forEach(function(date) {
        if (!validDates.includes(date)) {
            delete dailyHistory[date];
        }
    });
}

function saveDailyHistory() {
    localStorage.setItem(
        "dailyHistory",
        JSON.stringify(dailyHistory)
    );
}

function getTodayTasks() {
    const today = getToday();

    if (!dailyHistory[today]) {
        dailyHistory[today] = [];
    }

    return dailyHistory[today];
}

// 5. 날짜 변경 감지
let currentDate = getToday();

function checkDateChange() {
    const today = getToday();

    if (currentDate !== today) {
        currentDate = today;

        cleanupHistory();
        getTodayTasks();
        saveDailyHistory();

        // 날짜가 바뀌면 열려 있던 수정 팝업 닫기
        if (deditModal.open) {
            deditModal.close();
        }

        editingDailyTask = null;

        drenderTasks();
        renderHistory();
    }

    if (ddeleteModal.open) {
        ddeleteModal.close();
    }

    deletingDailyTask = null;
}

// 초기 데이터 준비
cleanupHistory();
getTodayTasks();
saveDailyHistory();

// 6. 오늘의 할 일 화면 그리기
function drenderTasks() {
    dtaskList.innerHTML = "";
    darchiveList.innerHTML = "";

    const tasks = getTodayTasks();

    tasks.forEach(function(task) {
        const newTask = document.createElement("li");

        // 체크박스 생성
        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        // 할 일 제목
        const taskText = document.createElement("span");
        taskText.textContent = task.title;
        taskText.classList.add("task-title");

        // 수정 버튼
        const editButton = document.createElement("button");
        editButton.innerHTML = '<i data-lucide="pencil"></i>';
        editButton.classList.add("edit-button");
        editButton.setAttribute("aria-label", "수정");

        // 삭제 버튼
        const deleteButton = document.createElement("button");
        deleteButton.innerHTML = '<i data-lucide="trash-2"></i>';
        deleteButton.classList.add("delete-button");
        deleteButton.setAttribute("aria-label", "삭제");

        newTask.appendChild(checkbox);
        newTask.appendChild(taskText);
        newTask.appendChild(editButton);
        newTask.appendChild(deleteButton);

        // 완료 여부에 따라 분류
        if (task.completed) {
            darchiveList.appendChild(newTask);
        } else {
            dtaskList.appendChild(newTask);
        }

        // 체크박스 변경
        checkbox.addEventListener("change", function() {
            if (getToday() !== currentDate) {
                checkDateChange();
                return;
            }

            task.completed = checkbox.checked;

            saveDailyHistory();
            drenderTasks();
        });

        // 수정 팝업 열기
        editButton.addEventListener("click", function() {
            if (getToday() !== currentDate) {
                checkDateChange();
                return;
            }

            editingDailyTask = task;
            deditTitleInput.value = task.title;

            deditModal.showModal();
        });

        // 삭제
        deleteButton.addEventListener("click", function() {
            if (getToday() !== currentDate) {
                checkDateChange();
                return;
            }

            deletingDailyTask = task;
            ddeleteModal.showModal();
        });
    });

    // Lucide 아이콘 표시
    lucide.createIcons();
}

dconfirmDeleteButton.addEventListener("click", function() {
    if (getToday() !== currentDate) {
        checkDateChange();
        ddeleteModal.close();
        return;
    }

    if (deletingDailyTask === null) {
        return;
    }

    const today = getToday();

    dailyHistory[today] = dailyHistory[today].filter(
        function(item) {
            return item.id !== deletingDailyTask.id;
        }
    );

    saveDailyHistory();
    drenderTasks();

    ddeleteModal.close();
    deletingDailyTask = null;
});

dcancelDeleteButton.addEventListener("click", function() {
    ddeleteModal.close();
    deletingDailyTask = null;
});

ddeleteModal.addEventListener("close", function() {
    deletingDailyTask = null;
});

// 7. 수정 팝업 - 저장
dsaveEditButton.addEventListener("click", function() {
    if (getToday() !== currentDate) {
        checkDateChange();
        return;
    }

    if (editingDailyTask === null) {
        return;
    }

    const newTitle = deditTitleInput.value.trim();

    if (newTitle === "") {
        alert("할 일을 입력해주세요.");
        return;
    }

    editingDailyTask.title = newTitle;

    saveDailyHistory();
    drenderTasks();

    deditModal.close();
    editingDailyTask = null;
});

// 수정 팝업 - 취소
dcancelEditButton.addEventListener("click", function() {
    deditModal.close();
    editingDailyTask = null;
});

// ESC 키로 닫았을 때도 상태 초기화
deditModal.addEventListener("close", function() {
    editingDailyTask = null;
});

// 8. 할 일 추가
daddButton.addEventListener("click", function() {
    checkDateChange();

    const title = dtaskInput.value.trim();

    if (title === "") {
        alert("할 일을 입력해주세요.");
        return;
    }

    const newTaskData = {
        id: crypto.randomUUID(),
        title: title,
        completed: false
    };

    getTodayTasks().push(newTaskData);

    saveDailyHistory();
    drenderTasks();

    dtaskInput.value = "";
});

// 9. 지난 7일 기록 표시

function renderHistory() {
    historyList.innerHTML = "";

    for (let i = 1; i <= 7; i++) {
        const date = getPastDate(i);
        const tasks = dailyHistory[date] || [];

        // 날짜별 카드
        const section = document.createElement("section");
        section.classList.add("history-section");

        // 카드 상단: 날짜와 완료 개수
        const header = document.createElement("div");
        header.classList.add("history-header");

        const heading = document.createElement("h3");
        heading.textContent = date;

        const completedCount = tasks.filter(function(task) {
            return task.completed;
        }).length;

        const countText = document.createElement("span");
        countText.classList.add("history-count");
        countText.textContent =
            completedCount + "/" + tasks.length + " 완료";

        header.appendChild(heading);
        header.appendChild(countText);
        section.appendChild(header);

        // 완료율 계산
        const percentage = tasks.length === 0
            ? 0
            : (completedCount / tasks.length) * 100;

        // 진행률 바
        const progressBar = document.createElement("div");
        progressBar.classList.add("history-progress");

        const progressFill = document.createElement("div");
        progressFill.classList.add("history-progress-fill");
        progressFill.style.width = percentage + "%";

        progressBar.appendChild(progressFill);
        section.appendChild(progressBar);

        // 할 일 목록
        if (tasks.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.classList.add("history-empty");
            emptyMessage.textContent = "기록이 없습니다.";
            section.appendChild(emptyMessage);
        } else {
            const ul = document.createElement("ul");
            ul.classList.add("history-tasks");

            tasks.forEach(function(task) {
                const li = document.createElement("li");
                li.classList.add("history-task");

                const icon = document.createElement("span");
                icon.classList.add("history-status-icon");
                icon.textContent = task.completed ? "✓" : "○";

                const title = document.createElement("span");
                title.classList.add("history-task-title");
                title.textContent = task.title;

                if (task.completed) {
                    title.classList.add("completed");
                }

                const status = document.createElement("span");
                status.classList.add("history-status");
                status.textContent =
                    task.completed ? "완료" : "미완료";

                li.appendChild(icon);
                li.appendChild(title);
                li.appendChild(status);

                ul.appendChild(li);
            });

            section.appendChild(ul);
        }

        historyList.appendChild(section);
    }
}


// 10. 날짜 변경 주기적으로 확인
setInterval(function() {
    checkDateChange();
}, 60000);

// 11. 첫 화면 표시
drenderTasks();
renderHistory();

dtaskInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter" && !event.isComposing) {
        event.preventDefault();
        daddButton.click();
    }
});

dtaskInput.value = "";
dtaskInput.focus();