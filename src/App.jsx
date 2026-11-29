
import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, ClipboardList, Columns3, CalendarDays,
  Plus, Search, Bell, ChevronDown, MoreHorizontal,
  Clock3, CheckCircle2, Circle, AlertCircle, Trash2,
  Pencil, X, Menu, GripVertical, ArrowUpRight
} from "lucide-react";

const initialTasks = [
  { id: 1, title: "Design landing page", project: "Website Redesign", status: "progress", priority: "High", due: "2026-12-02" },
  { id: 2, title: "Create responsive navbar", project: "Website Redesign", status: "todo", priority: "Medium", due: "2026-12-04" },
  { id: 3, title: "Build authentication UI", project: "TaskFlow App", status: "review", priority: "High", due: "2026-12-01" },
  { id: 4, title: "Prepare project presentation", project: "Marketing", status: "done", priority: "Low", due: "2026-11-25" },
  { id: 5, title: "Fix mobile layout issues", project: "TaskFlow App", status: "progress", priority: "High", due: "2026-12-05" },
  { id: 6, title: "Write API documentation", project: "Backend", status: "todo", priority: "Low", due: "2026-12-09" },
  { id: 7, title: "Review website typography", project: "Website Redesign", status: "done", priority: "Medium", due: "2026-11-27" },
  { id: 8, title: "Test dashboard components", project: "TaskFlow App", status: "review", priority: "Medium", due: "2026-12-03" },
];

const columns = [
  { id: "todo", title: "To do", color: "#9298a9" },
  { id: "progress", title: "In progress", color: "#8b7cf6" },
  { id: "review", title: "In review", color: "#e7a54a" },
  { id: "done", title: "Completed", color: "#42c99a" },
];

const emptyForm = {
  title: "", project: "", priority: "Medium",
  status: "todo", due: ""
};

function readTasks() {
  try {
    const saved = localStorage.getItem("taskflow-tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  } catch {
    return initialTasks;
  }
}

function App() {
  const [tasks, setTasks] = useState(readTasks);
  const [page, setPage] = useState("Overview");
  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [dragged, setDragged] = useState(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));
  }, [tasks]);

  const notify = (message) => {
    setToast(message);
    setTimeout(() => setToast(""), 2500);
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch =
        task.title.toLowerCase().includes(search.toLowerCase()) ||
        task.project.toLowerCase().includes(search.toLowerCase());

      const matchesPriority =
        priorityFilter === "All" || task.priority === priorityFilter;

      return matchesSearch && matchesPriority;
    });
  }, [tasks, search, priorityFilter]);

  const completed = tasks.filter(t => t.status === "done").length;
  const inProgress = tasks.filter(t => t.status === "progress").length;
  const pending = tasks.filter(t => t.status === "todo").length;
  const completion = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModal(true);
  }

  function openEdit(task) {
    setEditing(task.id);
    setForm({
      title: task.title,
      project: task.project,
      priority: task.priority,
      status: task.status,
      due: task.due
    });
    setModal(true);
  }

  function saveTask(e) {
    e.preventDefault();

    if (!form.title.trim() || !form.project.trim()) {
      notify("Please complete the required fields.");
      return;
    }

    if (editing) {
      setTasks(old =>
        old.map(task =>
          task.id === editing ? { ...task, ...form } : task
        )
      );
      notify("Task updated successfully.");
    } else {
      setTasks(old => [
        { ...form, id: Date.now() },
        ...old
      ]);
      notify("New task created.");
    }

    setModal(false);
    setEditing(null);
    setForm(emptyForm);
  }

  function deleteTask(id) {
    if (!window.confirm("Delete this task permanently?")) return;
    setTasks(old => old.filter(task => task.id !== id));
    notify("Task deleted.");
  }

  function moveTask(id, status) {
    setTasks(old =>
      old.map(task => task.id === id ? { ...task, status } : task)
    );
  }

  function handleDrop(status) {
    if (dragged === null) return;
    moveTask(dragged, status);
    setDragged(null);
    notify("Task moved.");
  }

  function TaskCard({ task }) {
    return (
      <article
        className="task-card"
        draggable
        onDragStart={() => setDragged(task.id)}
        onDragEnd={() => setDragged(null)}
      >
        <div className="task-card-top">
          <span className={`priority priority-${task.priority.toLowerCase()}`}>
            {task.priority}
          </span>
          <div className="card-actions">
            <button title="Edit task" onClick={() => openEdit(task)}>
              <Pencil size={14} />
            </button>
            <button title="Delete task" onClick={() => deleteTask(task.id)}>
              <Trash2 size={14} />
            </button>
          </div>
        </div>

        <h4>{task.title}</h4>
        <p className="task-project">{task.project}</p>

        <div className="task-card-bottom">
          <span><CalendarDays size={13} /> {task.due || "No due date"}</span>
          <GripVertical size={16} className="grip" />
        </div>
      </article>
    );
  }

  function Board() {
    return (
      <div className="kanban-board">
        {columns.map(column => {
          const columnTasks = filteredTasks.filter(
            task => task.status === column.id
          );

          return (
            <section
              className="kanban-column"
              key={column.id}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDrop(column.id)}
            >
              <div className="column-heading">
                <div>
                  <span className="column-dot" style={{ background: column.color }} />
                  <strong>{column.title}</strong>
                  <span className="task-count">{columnTasks.length}</span>
                </div>
                <button onClick={openCreate}><Plus size={17} /></button>
              </div>

              <div className="column-content">
                {columnTasks.map(task => (
                  <TaskCard key={task.id} task={task} />
                ))}
                {columnTasks.length === 0 && (
                  <div className="empty-column">Drop tasks here</div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    );
  }

  const navigation = [
    { name: "Overview", icon: LayoutDashboard },
    { name: "My tasks", icon: ClipboardList },
    { name: "Board view", icon: Columns3 },
    { name: "Calendar", icon: CalendarDays },
  ];

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Columns3 size={22} /></div>
          <span>task<span className="brand-light">flow</span></span>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
            <X size={18} />
          </button>
        </div>

        <div className="workspace">
          <div className="workspace-avatar">S</div>
          <div>
            <strong>Studio Workspace</strong>
            <small>Free plan</small>
          </div>
          <ChevronDown size={15} />
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav>
          {navigation.map(item => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`nav-item ${page === item.name ? "active" : ""}`}
                onClick={() => {
                  setPage(item.name);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                {item.name}
                {item.name === "My tasks" && <span className="nav-number">{tasks.length}</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon">✦</div>
            <strong>Make work flow.</strong>
            <p>Keep all your projects organized in one place.</p>
            <button onClick={() => notify("You're already using TaskFlow!")}>
              Explore features <ArrowUpRight size={14} />
            </button>
          </div>
          <div className="profile">
            <div className="profile-avatar">SS</div>
            <div><strong>Shivansh Sharma</strong><small>Administrator</small></div>
            <MoreHorizontal size={18} />
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileMenu(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">Workspace <span>/</span> <strong>{page}</strong></div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                placeholder="Search tasks..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
            </div>
            <button className="notification" onClick={() => notify("You're all caught up!")}>
              <Bell size={18} /><i />
            </button>
            <div className="top-avatar">SS</div>
          </div>
        </header>

        <div className="page-container">
          <div className="page-heading">
            <div>
              <p className="eyebrow">MONDAY, YOUR WORKSPACE</p>
              <h1>{page === "Overview" ? "Good morning, Shivansh" : page}</h1>
              <p className="subheading">
                {page === "Overview"
                  ? "Here's what's happening with your projects today."
                  : "Manage your work and keep everything moving."}
              </p>
            </div>
            <button className="primary-button" onClick={openCreate}>
              <Plus size={17} /> New task
            </button>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total tasks</span><ClipboardList /></div>
              <h2>{tasks.length}</h2>
              <small><span className="positive">●</span> All workspace tasks</small>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>In progress</span><Clock3 /></div>
              <h2>{inProgress}</h2>
              <small>Currently being worked on</small>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Completed</span><CheckCircle2 /></div>
              <h2>{completed}</h2>
              <small><span className="positive">●</span> {completion}% completion rate</small>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>To do</span><AlertCircle /></div>
              <h2>{pending}</h2>
              <small>Waiting to get started</small>
            </div>
          </div>

          {page === "Overview" && (
            <div className="overview-grid">
              <section className="panel progress-panel">
                <div className="panel-heading">
                  <div><h3>Project progress</h3><p>Your overall productivity</p></div>
                  <span className="muted-label">THIS WORKSPACE</span>
                </div>
                <div className="progress-summary">
                  <div><strong>{completion}%</strong><span>completed</span></div>
                  <div className="progress-ring" style={{ "--progress": `${completion * 3.6}deg` }}>
                    <div>{completion}%</div>
                  </div>
                </div>
                <div className="progress-bar"><span style={{ width: `${completion}%` }} /></div>
                <div className="progress-legend">
                  <span><i className="legend-green" /> Completed <b>{completed}</b></span>
                  <span><i className="legend-purple" /> In progress <b>{inProgress}</b></span>
                  <span><i className="legend-gray" /> To do <b>{pending}</b></span>
                </div>
              </section>

              <section className="panel activity-panel">
                <div className="panel-heading">
                  <div><h3>Recent tasks</h3><p>Your latest workspace activity</p></div>
                  <button className="text-button" onClick={() => setPage("My tasks")}>View all →</button>
                </div>
                <div className="recent-list">
                  {tasks.slice(0, 5).map(task => (
                    <div className="recent-item" key={task.id}>
                      <span className={`status-icon status-${task.status}`}>
                        {task.status === "done" ? <CheckCircle2 size={17} /> :
                         task.status === "progress" ? <Clock3 size={17} /> :
                         task.status === "review" ? <AlertCircle size={17} /> :
                         <Circle size={17} />}
                      </span>
                      <div className="recent-info"><strong>{task.title}</strong><small>{task.project}</small></div>
                      <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                    </div>
                  ))}
                  {tasks.length === 0 && <p className="empty-column">No tasks yet.</p>}
                </div>
              </section>
            </div>
          )}

          {(page === "Board view" || page === "Overview") && (
            <section className="board-section">
              <div className="section-heading">
                <div><h3>Task board</h3><p>Drag and drop tasks to update their status.</p></div>
                <button className="secondary-button" onClick={() => setPage("Board view")}>Full board <ArrowUpRight size={15} /></button>
              </div>
              <div className="filter-row">
                <span className="filter-label">Filter priority:</span>
                {["All", "High", "Medium", "Low"].map(p => (
                  <button
                    key={p}
                    className={`filter-chip ${priorityFilter === p ? "selected" : ""}`}
                    onClick={() => setPriorityFilter(p)}
                  >{p}</button>
                ))}
              </div>
              <Board />
            </section>
          )}

          {page === "My tasks" && (
            <section className="panel task-list-panel">
              <div className="panel-heading">
                <div><h3>All tasks</h3><p>{filteredTasks.length} tasks found</p></div>
                <select value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}>
                  {["All", "High", "Medium", "Low"].map(p => <option key={p}>{p}</option>)}
                </select>
              </div>
              {filteredTasks.map(task => (
                <div className="list-task" key={task.id}>
                  <div className="recent-info"><strong>{task.title}</strong><small>{task.project} · Due {task.due || "not set"}</small></div>
                  <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                  <select value={task.status} onChange={e => moveTask(task.id, e.target.value)}>
                    {columns.map(c => <option value={c.id} key={c.id}>{c.title}</option>)}
                  </select>
                  <button onClick={() => openEdit(task)}><Pencil size={15}/></button>
                  <button onClick={() => deleteTask(task.id)}><Trash2 size={15}/></button>
                </div>
              ))}
            </section>
          )}

          {page === "Calendar" && (
            <section className="panel calendar-panel">
              <div className="panel-heading">
                <div><h3>Upcoming deadlines</h3><p>Tasks sorted by due date</p></div>
              </div>
              {[...filteredTasks].sort((a,b) => (a.due || "9999").localeCompare(b.due || "9999")).map(task => (
                <div className="list-task" key={task.id}>
                  <CalendarDays size={18} />
                  <div className="recent-info"><strong>{task.title}</strong><small>{task.project}</small></div>
                  <span>{task.due || "No date"}</span>
                  <span className={`priority priority-${task.priority.toLowerCase()}`}>{task.priority}</span>
                </div>
              ))}
            </section>
          )}

        </div>
      </main>

      {modal && (
        <div className="modal-overlay" onMouseDown={e => {
          if (e.target === e.currentTarget) setModal(false);
        }}>
          <form className="task-modal" onSubmit={saveTask}>
            <div className="modal-heading">
              <div><h2>{editing ? "Edit task" : "Create a task"}</h2><p>Fill in the details below.</p></div>
              <button type="button" onClick={() => setModal(false)}><X /></button>
            </div>

            <label>Task title *</label>
            <input
              autoFocus
              placeholder="e.g. Design homepage"
              value={form.title}
              onChange={e => setForm({ ...form, title: e.target.value })}
              required
            />

            <label>Project *</label>
            <input
              placeholder="e.g. Website redesign"
              value={form.project}
              onChange={e => setForm({ ...form, project: e.target.value })}
              required
            />

            <div className="form-row">
              <div><label>Priority</label>
                <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>
                  <option>Low</option><option>Medium</option><option>High</option>
                </select>
              </div>
              <div><label>Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  {columns.map(c => <option value={c.id} key={c.id}>{c.title}</option>)}
                </select>
              </div>
            </div>

            <label>Due date</label>
            <input type="date" value={form.due} onChange={e => setForm({ ...form, due: e.target.value })} />

            <div className="modal-actions">
              <button type="button" className="cancel-button" onClick={() => setModal(false)}>Cancel</button>
              <button type="submit" className="primary-button">{editing ? "Save changes" : "Create task"}</button>
            </div>
          </form>
        </div>
      )}

      {toast && <div className="toast"><CheckCircle2 size={17}/>{toast}</div>}
    </div>
  );
}

export default App;
