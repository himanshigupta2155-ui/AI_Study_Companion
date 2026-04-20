import { useContext, useState } from "react";
import { StudyContext } from "./StudyContext";

function Tasks() {
  const { tasks, setTasks, subjects, topics } = useContext(StudyContext);

  const [title, setTitle] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [deadline, setDeadline] = useState("");
  const [filter, setFilter] = useState("All");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");

  const addTask = () => {
    if (!title.trim()) return;

    const newTask = {
      id: Date.now(),
      title: title.trim(),
      status: "Pending",
      priority,
      deadline,
      subject,
      topic,
    };

    setTasks([...tasks, newTask]);
    setTitle("");
    setDeadline("");
    setPriority("Medium");
    setSubject("");
    setTopic("");
  };

  const deleteTask = (id) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const cycleStatus = (id) => {
    const cycle = ["Pending", "Completed", "Revision"];
    setTasks(
      tasks.map((t) =>
        t.id === id
          ? {
              ...t,
              status:
                cycle[(Math.max(0, cycle.indexOf(t.status)) + 1) % cycle.length] ||
                "Pending",
            }
          : t
      )
    );
  };

  const filteredTasks = tasks.filter((t) => {
    if (filter === "Pending") return t.status === "Pending";
    if (filter === "Completed") return t.status === "Completed";
    if (filter === "Revision") return t.status === "Revision";
    if (filter === "Overdue") {
      return (
        t.deadline &&
        new Date(t.deadline) < new Date() &&
        t.status !== "Completed"
      );
    }
    return true;
  });

  const statusColor = {
    Pending: "text-amber-600 bg-amber-50",
    Completed: "text-emerald-700 bg-emerald-50",
    Revision: "text-purple-700 bg-purple-50",
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 p-6">
      <div className="mx-auto w-full max-w-6xl">
        <h1 className="text-3xl font-bold text-slate-800">Tasks</h1>
        <p className="mt-2 text-slate-600">
          Create focused tasks and track progress through pending, completed, and revision.
        </p>

        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">Add Task</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-6">
            <input
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 xl:col-span-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter task"
            />

            <select
              value={subject}
              onChange={(e) => {
                setSubject(e.target.value);
                setTopic("");
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id} className="text-slate-800">
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select Topic</option>
              {topics
                .filter((t) => String(t.subjectId) === String(subject))
                .map((t) => (
                  <option key={t.id} value={t.name} className="text-slate-800">
                    {t.name}
                  </option>
                ))}
            </select>

            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>

            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <button
            onClick={addTask}
            className="mt-4 rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-sm transition hover:bg-blue-700"
          >
            Add Task
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {["All", "Pending", "Completed", "Revision", "Overdue"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === f
                  ? "bg-blue-600 text-white shadow-sm"
                  : "bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <ul className="mt-5 space-y-3">
          {filteredTasks.map((t) => (
            <li
              key={t.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:flex md:items-start md:justify-between"
            >
              <div>
                <p
                  className={`text-base font-semibold ${
                    t.status === "Completed" ? "text-slate-400 line-through" : "text-slate-800"
                  }`}
                >
                  {t.title}
                </p>

                <span
                  className={`mt-2 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                    statusColor[t.status] || "text-slate-700 bg-slate-100"
                  }`}
                >
                  {t.status}
                </span>

                <div className="mt-2 grid gap-1 text-sm text-slate-600">
                  <p>Priority: {t.priority}</p>
                  <p>Deadline: {t.deadline || "No date"}</p>
                  <p>
                    Subject: {subjects.find((s) => String(s.id) === String(t.subject))?.name || "None"}
                  </p>
                  <p>Topic: {t.topic || "None"}</p>
                </div>
              </div>

              <div className="mt-4 flex gap-2 md:mt-0">
                <button
                  onClick={() => cycleStatus(t.id)}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                >
                  Cycle Status
                </button>
                <button
                  onClick={() => deleteTask(t.id)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Tasks;
