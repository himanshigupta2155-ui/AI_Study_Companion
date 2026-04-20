

import { useEffect, useState } from "react";
import { StudyContext } from "./StudyContext";

const STORAGE_KEYS = {
  subjects: "ai_companion_subjects",
  tasks: "ai_companion_tasks",
  topics: "ai_companion_topics",
};

function readArrayFromStorage(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function makeId(prefix, i) {
  return `${prefix}-${Date.now()}-${i}`;
}

function normalizeSubjects(input) {
  return (input || [])
    .map((s, i) => ({
      id: s?.id ?? makeId("subject", i),
      name: String(s?.name || "").trim(),
      description: String(s?.description || "").trim(),
    }))
    .filter((s) => s.name.length > 0);
}

function normalizeTopics(input) {
  return (input || [])
    .map((t, i) => ({
      id: t?.id ?? makeId("topic", i),
      subjectId: t?.subjectId ?? "",
      name: String(t?.name || "").trim(),
    }))
    .filter((t) => String(t.subjectId) !== "" && t.name.length > 0);
}

function normalizeTasks(input) {
  return (input || [])
    .map((t, i) => ({
      id: t?.id ?? makeId("task", i),
      title: String(t?.title || "").trim(),
      status: String(t?.status || "Pending"),
      priority: String(t?.priority || "Medium"),
      deadline: t?.deadline || "",
      subject: t?.subject ?? "",
      topic: t?.topic || "",
    }))
    .filter((t) => t.title.length > 0);
}

export const StudyProvider = ({ children }) => {
  const [subjects, setSubjects] = useState(() =>
    normalizeSubjects(readArrayFromStorage(STORAGE_KEYS.subjects))
  );
  const [tasks, setTasks] = useState(() =>
    normalizeTasks(readArrayFromStorage(STORAGE_KEYS.tasks))
  );
  const [topics, setTopics] = useState(() =>
    normalizeTopics(readArrayFromStorage(STORAGE_KEYS.topics))
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.subjects, JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.topics, JSON.stringify(topics));
  }, [topics]);

  return (
    <StudyContext.Provider value={{
      subjects, setSubjects,
      tasks, setTasks,
      topics, setTopics
    }}>
      {children}
    </StudyContext.Provider>
  );
};