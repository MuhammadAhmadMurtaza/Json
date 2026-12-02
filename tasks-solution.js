const tasks = [
  { id: 1, title: "Design homepage", assignee: "Ali", priority: "high", status: "done", dueDate: "2026-11-20",
    tags: ["design", "frontend"], subtasks: [{ title: "Wireframe", done: true }, { title: "Colors", done: true }] },
  { id: 2, title: "Setup database", assignee: "Sara", priority: "high", status: "in-progress", dueDate: "2026-11-28",
    tags: ["backend"], subtasks: [{ title: "Schema", done: true }, { title: "Migrations", done: false }, { title: "Seed data", done: false }] },
  { id: 3, title: "Write API docs", assignee: "Ali", priority: "low", status: "todo", dueDate: "2026-12-10",
    tags: ["docs", "backend"], subtasks: [] },
  { id: 4, title: "Login page", assignee: "Hamza", priority: "medium", status: "in-progress", dueDate: "2026-12-01",
    tags: ["frontend", "auth"], subtasks: [{ title: "Form", done: true }, { title: "Validation", done: false }] },
  { id: 5, title: "Fix payment bug", assignee: "Sara", priority: "high", status: "todo", dueDate: "2026-12-05",
    tags: ["backend", "bug"], subtasks: [{ title: "Reproduce", done: false }] },
  { id: 6, title: "Update logo", assignee: "Hamza", priority: "low", status: "done", dueDate: "2026-11-15",
    tags: ["design"], subtasks: [{ title: "Draft", done: true }] }
];

const TODAY = "2026-12-02";
const DAY_MS = 24 * 60 * 60 * 1000;

// 1. Kitne % subtasks done hain (round). Subtask na hon to: done → 100, warna 0
function getProgress(task) {
  if (task.subtasks.length === 0) return task.status === "done" ? 100 : 0;
  const doneCount = task.subtasks.filter(s => s.done).length;
  return Math.round((doneCount / task.subtasks.length) * 100);
}

// 2. Due date guzar gayi aur task done nahi
function isOverdue(task, today) {
  return task.status !== "done" && new Date(task.dueDate) < new Date(today);
}

// 3. Overdue tasks ke titles
function getOverdueTasks(tasks, today) {
  return tasks.filter(t => isOverdue(t, today)).map(t => t.title);
}

// 4. Days left: aaj se due date tak kitne din (guzar gayi ho to minus)
function getDaysLeft(task, today) {
  return Math.round((new Date(task.dueDate) - new Date(today)) / DAY_MS);
}

// 5. Pehle priority (high → medium → low), barabar ho to jis ki due date pehle
function sortByPriority(tasks) {
  const rank = { high: 1, medium: 2, low: 3 };
  return [...tasks].sort((a, b) =>
    rank[a.priority] - rank[b.priority] || new Date(a.dueDate) - new Date(b.dueDate)
  );
}

// 6. Har assignee ke kitne tasks abhi baqi hain (done nahi)
function getWorkload(tasks) {
  return tasks
    .filter(t => t.status !== "done")
    .reduce((load, t) => {
      load[t.assignee] = (load[t.assignee] || 0) + 1;
      return load;
    }, {});
}

// 7. Sab se zyada baqi tasks wala assignee — Object.entries se
function getBusiestPerson(tasks) {
  const entries = Object.entries(getWorkload(tasks)); // [["Sara", 2], ["Ali", 1], ...]
  return entries.reduce((top, entry) => (entry[1] > top[1] ? entry : top))[0];
}

// 8. Unique tags, alphabetical order mein
function getAllTags(tasks) {
  return [...new Set(tasks.flatMap(t => t.tags))].sort();
}

// 9. Destructuring se ek line ka summary
function getTaskSummary(task) {
  const { title, assignee, subtasks } = task;
  const doneCount = subtasks.filter(s => s.done).length;
  return `${title} (${assignee}) - ${doneCount}/${subtasks.length} subtasks done`;
}

// 10. Ek subtask ka done ulta karo, phir status khud set karo:
//     sab done → "done", kuch done → "in-progress", koi nahi → "todo".
//     Original task aur subtasks change na hon.
function toggleSubtask(task, subtaskTitle) {
  const subtasks = task.subtasks.map(s =>
    s.title === subtaskTitle ? { ...s, done: !s.done } : s
  );
  let status = "todo";
  if (subtasks.length > 0 && subtasks.every(s => s.done)) status = "done";
  else if (subtasks.some(s => s.done)) status = "in-progress";
  return { ...task, subtasks, status };
}

// ---------- Test ----------
console.log("getProgress:", tasks.map(t => `${t.id}: ${getProgress(t)}%`));
console.log("isOverdue(task 2):", isOverdue(tasks[1], TODAY), "| isOverdue(task 1, done):", isOverdue(tasks[0], TODAY));
console.log("getOverdueTasks:", getOverdueTasks(tasks, TODAY));
console.log("getDaysLeft:", tasks.map(t => `${t.id}: ${getDaysLeft(t, TODAY)}`));
console.log("sortByPriority:", sortByPriority(tasks).map(t => `${t.id} ${t.priority} ${t.dueDate}`));
console.log("original unchanged:", tasks.map(t => t.id));
console.log("getWorkload:", getWorkload(tasks));
console.log("getBusiestPerson:", getBusiestPerson(tasks));
console.log("getAllTags:", getAllTags(tasks));
console.log("getTaskSummary(task 2):", getTaskSummary(tasks[1]));

const finished = toggleSubtask(tasks[3], "Validation");
console.log("toggleSubtask(task 4, Validation):", finished.status, finished.subtasks);
const reopened = toggleSubtask(tasks[0], "Wireframe");
console.log("toggleSubtask(task 1, Wireframe):", reopened.status);
console.log("original unchanged:", tasks[3].status, tasks[3].subtasks[1], tasks[0].status);
