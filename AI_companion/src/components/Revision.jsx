import { useContext } from "react";
import { StudyContext } from "./StudyContext";

function Revision() {
  const { tasks, setTasks, subjects } = useContext(StudyContext);

  const revisionTasks = (tasks || []).filter((t) => String(t?.status).toLowerCase() === "revision");

  const setTaskStatus = (id, status) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-purple-50 p-6">
      <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-3xl font-bold text-slate-800">Revision</h1>

      <p className="mt-2 text-sm text-slate-600">
        Tasks you marked as needing review.
      </p>

      {revisionTasks.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-white p-5 text-slate-700 shadow-sm ring-1 ring-slate-200">
          No revision tasks yet. Go to `Tasks` and cycle a task to `Revision`.
        </div>
      ) : (
        <ul className="mt-6 space-y-3">
          {revisionTasks.map((t) => (
            <li
              key={t.id}
              className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:flex md:items-start md:justify-between md:gap-4"
            >
              <div>
                <p className="text-base font-semibold text-slate-800">{t.title}</p>
                <p className="mt-1 text-sm text-slate-600">
                  Deadline: {t.deadline || "No date"}
                </p>
                <p className="text-sm text-slate-600">
                  Subject: {subjects?.find((s) => s.id == t.subject)?.name || "None"}
                </p>
                <p className="text-sm text-slate-600">Topic: {t.topic || "None"}</p>
              </div>

              <div className="mt-4 flex flex-col gap-2 md:mt-0">
                <button
                  onClick={() => setTaskStatus(t.id, "Completed")}
                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700"
                >
                  Mark Completed
                </button>
                <button
                  onClick={() => setTaskStatus(t.id, "Pending")}
                  className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-medium text-white transition hover:bg-amber-600"
                >
                  Back to Pending
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  );
}

export default Revision;

