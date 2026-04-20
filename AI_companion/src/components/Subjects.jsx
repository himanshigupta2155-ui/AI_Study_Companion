import { useContext, useState } from "react";
import { StudyContext } from "./StudyContext";

function Subjects() {
  const { subjects, setSubjects, topics, setTopics } = useContext(StudyContext);

  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [topicInputs, setTopicInputs] = useState({});

  const nextId = () => `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

  const addSubject = () => {
    if (!name.trim()) return;

    const newSubject = {
      id: nextId(),
      name,
      description: desc
    };

    setSubjects([...subjects, newSubject]);
    setName("");
    setDesc("");
  };

  const addTopic = (subjectId) => {
    const value = topicInputs[subjectId] || "";
    if (!value.trim()) return;

    const newTopic = {
      id: nextId(),
      subjectId: subjectId,
      name: value.trim()
    };

    setTopics([...topics, newTopic]);
    setTopicInputs((prev) => ({ ...prev, [subjectId]: "" }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-blue-50 p-6">
      <div className="mx-auto w-full max-w-6xl">
      <h1 className="text-3xl font-bold text-slate-800">Subjects</h1>
      <p className="mt-2 text-slate-600">
        Organize your study plan by subject and topic.
      </p>

     
      <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
        <h2 className="text-lg font-semibold text-slate-800">Add New Subject</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Subject name"
            className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <input
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Description"
            className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />

        <button
          onClick={addSubject}
            className="rounded-lg bg-blue-600 px-4 py-2 font-medium text-white shadow-sm transition hover:bg-blue-700"
        >
          Add Subject
        </button>
        </div>
      </div>

     
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {subjects.map((s) => (
          <div
            key={s.id}
            className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200"
          >

            <h2 className="text-lg font-bold text-slate-800">{s.name}</h2>
            <p className="mt-1 text-sm text-slate-500">
              {s.description || "No description yet"}
            </p>

           
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                value={topicInputs[s.id] || ""}
                onChange={(e) =>
                  setTopicInputs((prev) => ({ ...prev, [s.id]: e.target.value }))
                }
                placeholder="Add topic"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />

              <button
                onClick={() => addTopic(s.id)}
                className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-emerald-700"
              >
                Add Topic
              </button>
            </div>

           
            <ul className="mt-4 space-y-2">
              {topics
                .filter((t) => String(t.subjectId) === String(s.id))
                .map((t) => (
                  <li
                    key={t.id}
                    className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700"
                  >
                    {t.name}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
      </div>
    </div>
  );
}

export default Subjects;