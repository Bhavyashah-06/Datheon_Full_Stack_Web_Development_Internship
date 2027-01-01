(() => {
  "use strict";
  const STORAGE_KEY = "taskflow.tasks.v1";
  const THEME_KEY = "taskflow.theme.v1";
  const $ = (selector) => document.querySelector(selector);
  const taskList = $("#taskList");
  const dialog = $("#taskDialog");
  let tasks = loadTasks();
  let currentFilter = "all";
  let currentCategory = null;
  let searchTerm = "";

  function loadTasks() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      return Array.isArray(parsed) ? parsed.filter(task => task && typeof task.id === "string" && typeof task.title === "string") : [];
    } catch { return []; }
  }
  function saveTasks() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
    catch { toast("Could not save data. Your browser storage may be full."); }
  }
  function escapeText(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
  }
  function dateOnly(value) {
    if (!value) return null;
    const date = new Date(value + "T00:00:00");
    return Number.isNaN(date.getTime()) ? null : date;
  }
  function formatDate(value, options = {day:"numeric",month:"short"}) {
    const date = dateOnly(value);
    return date ? new Intl.DateTimeFormat(undefined, options).format(date) : "";
  }
  function isOverdue(task) {
    const due = dateOnly(task.dueDate);
    if (!due || task.completed) return false;
    const today = new Date(); today.setHours(0,0,0,0);
    return due < today;
  }
  function toast(message) {
    const node = document.createElement("div");
    node.className = "toast"; node.textContent = message;
    $("#toastRegion").append(node);
    window.setTimeout(() => node.remove(), 2800);
  }
  function visibleTasks() {
    let result = [...tasks];
    if (currentFilter === "active") result = result.filter(task => !task.completed);
    if (currentFilter === "completed") result = result.filter(task => task.completed);
    if (currentCategory) result = result.filter(task => task.category === currentCategory);
    if (searchTerm) result = result.filter(task => (task.title + " " + (task.description || "") + " " + task.category).toLowerCase().includes(searchTerm));
    const sort = $("#sortSelect").value;
    if (sort === "newest") result.sort((a,b) => b.createdAt - a.createdAt);
    if (sort === "oldest") result.sort((a,b) => a.createdAt - b.createdAt);
    if (sort === "deadline") result.sort((a,b) => (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99"));
    if (sort === "priority") { const rank = {High:0,Medium:1,Low:2}; result.sort((a,b) => rank[a.priority] - rank[b.priority]); }
    return result;
  }
  function renderTask(task) {
    const row = document.createElement("article");
    row.className = "task-row" + (task.completed ? " is-complete" : "");
    const dueText = task.dueDate ? (isOverdue(task) ? "Overdue · " : "Due ") + formatDate(task.dueDate) : "No due date";
    row.innerHTML = `
      <input class="task-check" type="checkbox" aria-label="Mark ${escapeText(task.title)} complete" ${task.completed ? "checked" : ""}>
      <div class="task-main">
        <div class="task-title" title="${escapeText(task.title)}">${escapeText(task.title)}</div>
        ${task.description ? `<div class="task-description">${escapeText(task.description)}</div>` : ""}
        <div class="task-meta"><span class="tag">${escapeText(task.category || "Personal")}</span><span class="priority ${String(task.priority || "Medium").toLowerCase()}">${escapeText(task.priority || "Medium")} priority</span><span class="due-label ${isOverdue(task) ? "overdue" : ""}">${escapeText(dueText)}</span></div>
      </div>
      <div class="task-actions"><button class="task-action edit-task" aria-label="Edit task" title="Edit">✎</button><button class="task-action delete-task" aria-label="Delete task" title="Delete">⌫</button></div>`;
    row.querySelector(".task-check").addEventListener("change", event => {
      updateTask(task.id, {completed:event.target.checked, completedAt:event.target.checked ? Date.now() : null});
      toast(event.target.checked ? "Task completed" : "Task reopened");
    });
    row.querySelector(".edit-task").addEventListener("click", () => openEditor(task));
    row.querySelector(".delete-task").addEventListener("click", () => {
      if (window.confirm("Delete this task? This cannot be undone.")) {
        tasks = tasks.filter(item => item.id !== task.id); saveTasks(); render(); toast("Task deleted");
      }
    });
    return row;
  }
  function render() {
    const active = tasks.filter(task => !task.completed).length;
    const completed = tasks.filter(task => task.completed).length;
    const overdue = tasks.filter(isOverdue).length;
    $("#totalStat").textContent = tasks.length;
    $("#activeStat").textContent = active;
    $("#completedStat").textContent = completed;
    $("#overdueStat").textContent = overdue;
    $("#navAll").textContent = tasks.length;
    $("#navActive").textContent = active;
    $("#completionCaption").textContent = tasks.length ? "Your progress so far" : "Add your first task";
    const percent = tasks.length ? Math.round(completed / tasks.length * 100) : 0;
    $("#progressPercent").textContent = percent + "%";
    $("#progressFill").style.width = percent + "%";
    const visible = visibleTasks();
    taskList.replaceChildren(...visible.map(renderTask));
    $("#emptyState").classList.toggle("visible", visible.length === 0);
    $("#taskCountLabel").textContent = visible.length + (visible.length === 1 ? " task" : " tasks");
    renderUpcoming();
    document.querySelectorAll(".filter-tab").forEach(button => button.classList.toggle("selected", button.dataset.filter === currentFilter && !currentCategory));
    document.querySelectorAll(".nav-item[data-filter]").forEach(button => button.classList.toggle("active", button.dataset.filter === currentFilter && !currentCategory));
    document.querySelectorAll(".nav-item[data-category]").forEach(button => button.classList.toggle("active", button.dataset.category === currentCategory));
  }
  function renderUpcoming() {
    const upcoming = tasks.filter(task => !task.completed && task.dueDate && !isOverdue(task)).sort((a,b) => a.dueDate.localeCompare(b.dueDate)).slice(0,4);
    const container = $("#upcomingList"); container.replaceChildren();
    if (!upcoming.length) {
      const empty = document.createElement("p"); empty.className = "upcoming-empty"; empty.textContent = "No upcoming deadlines. You're all clear!";
      container.append(empty); return;
    }
    upcoming.forEach(task => {
      const date = dateOnly(task.dueDate);
      const item = document.createElement("div"); item.className = "upcoming-item";
      item.innerHTML = `<div class="date-chip"><b>${date.getDate()}</b><span>${escapeText(date.toLocaleDateString(undefined,{month:"short"}))}</span></div><div class="upcoming-copy"><strong>${escapeText(task.title)}</strong><span>${escapeText(task.category)} · ${escapeText(task.priority)} priority</span></div>`;
      container.append(item);
    });
  }
  function updateTask(id, changes) {
    tasks = tasks.map(task => task.id === id ? {...task,...changes} : task);
    saveTasks(); render();
  }
  function openEditor(task = null) {
    $("#taskForm").reset();
    $("#taskId").value = task?.id || "";
    $("#dialogTitle").textContent = task ? "Edit task" : "Create a task";
    $("#taskTitle").value = task?.title || "";
    $("#taskDescription").value = task?.description || "";
    $("#taskCategory").value = task?.category || "Personal";
    $("#taskPriority").value = task?.priority || "Medium";
    $("#taskDueDate").value = task?.dueDate || "";
    $("#taskReminder").value = task?.reminder || "";
    dialog.showModal();
    $("#taskTitle").focus();
  }
  function closeDialog() { dialog.close(); }
  $("#taskForm").addEventListener("submit", event => {
    event.preventDefault();
    const title = $("#taskTitle").value.trim();
    if (!title) { $("#taskTitle").focus(); return; }
    const id = $("#taskId").value;
    const existing = tasks.find(task => task.id === id);
    const record = {
      id: id || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)),
      title, description: $("#taskDescription").value.trim(),
      category: $("#taskCategory").value, priority: $("#taskPriority").value,
      dueDate: $("#taskDueDate").value, reminder: $("#taskReminder").value,
      completed: existing?.completed || false, completedAt: existing?.completedAt || null,
      createdAt: existing?.createdAt || Date.now()
    };
    tasks = existing ? tasks.map(task => task.id === id ? record : task) : [record,...tasks];
    saveTasks(); render(); closeDialog(); toast(existing ? "Task updated" : "Task added");
    if (record.reminder) requestNotificationPermission();
  });
  $("#openTaskModal").addEventListener("click", () => openEditor());
  $("#emptyAddTask").addEventListener("click", () => openEditor());
  $("#closeTaskModal").addEventListener("click", closeDialog);
  $("#cancelTask").addEventListener("click", closeDialog);
  dialog.addEventListener("click", event => { if (event.target === dialog) closeDialog(); });
  document.querySelectorAll("[data-filter]").forEach(button => button.addEventListener("click", () => {
    currentFilter = button.dataset.filter; currentCategory = null; render();
  }));
  document.querySelectorAll("[data-category]").forEach(button => button.addEventListener("click", () => {
    currentCategory = currentCategory === button.dataset.category ? null : button.dataset.category;
    currentFilter = "all"; render();
  }));
  $("#sortSelect").addEventListener("change", render);
  $("#searchInput").addEventListener("input", event => { searchTerm = event.target.value.trim().toLowerCase(); render(); });
  $("#clearCompleted").addEventListener("click", () => {
    const count = tasks.filter(task => task.completed).length;
    if (!count) { toast("There are no completed tasks to clear"); return; }
    if (window.confirm(`Remove all ${count} completed task(s)?`)) {
      tasks = tasks.filter(task => !task.completed); saveTasks(); render(); toast("Completed tasks cleared");
    }
  });
  function downloadFile(filename, content, type) {
    const blob = new Blob([content], {type});
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a"); link.href = url; link.download = filename;
    document.body.append(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  }
  $("#exportJson").addEventListener("click", () => {
    downloadFile("taskflow-tasks.json", JSON.stringify(tasks,null,2), "application/json");
    toast("JSON export ready");
  });
  $("#exportCsv").addEventListener("click", () => {
    const fields = ["title","description","category","priority","dueDate","completed","createdAt"];
    const quote = value => '"' + String(value ?? "").replace(/"/g,'""') + '"';
    const csv = [fields.join(","),...tasks.map(task => fields.map(field => quote(task[field])).join(","))].join("\r\n");
    downloadFile("taskflow-tasks.csv", "\ufeff" + csv, "text/csv;charset=utf-8");
    toast("CSV export ready");
  });
  function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");
    $("#themeToggle").textContent = theme === "dark" ? "☀" : "☾";
    $("#themeToggle").setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
  }
  let savedTheme = "light";
  try { savedTheme = localStorage.getItem(THEME_KEY) || "light"; } catch {}
  applyTheme(savedTheme);
  $("#themeToggle").addEventListener("click", () => applyTheme(document.body.classList.contains("dark") ? "light" : "dark"));
  $("#todayLabel").textContent = new Intl.DateTimeFormat(undefined,{weekday:"long",month:"long",day:"numeric"}).format(new Date()).toUpperCase();
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault(); $("#searchInput").focus();
    }
    if (event.key === "Escape" && dialog.open) closeDialog();
  });
  function requestNotificationPermission() {
    if (!("Notification" in window)) { toast("Notifications are not supported in this browser"); return; }
    if (Notification.permission === "default") Notification.requestPermission().then(permission => {
      toast(permission === "granted" ? "Notifications enabled" : "Notifications not enabled");
    });
  }
  // Reminder checks run only while this page is open; the browser may throttle background tabs.
  const notified = new Set();
  function checkReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const now = Date.now();
    tasks.forEach(task => {
      if (!task.completed && task.reminder) {
        const reminderTime = new Date(task.reminder).getTime();
        if (Number.isFinite(reminderTime) && reminderTime <= now && !notified.has(task.id)) {
          new Notification("Task reminder", {body:task.title});
          notified.add(task.id);
        }
      }
    });
  }
  window.setInterval(checkReminders, 30000);
  render();
})();