import { useContext, useMemo, useState } from "react";
import { StudyContext } from "./StudyContext";
import {
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar
} from "recharts";

import {
  computeOverallStats,
  computeSubjectProgress,
  computeWeeklyActivity,
  buildAIInsights,
} from "./studyAnalytics";

function Dashboard() {
  const { tasks } = useContext(StudyContext);
  const { subjects } = useContext(StudyContext);

  const [selectedSubjectId, setSelectedSubjectId] = useState("all");
  const [weeksToShow, setWeeksToShow] = useState(4);

  const subjectIdMap = useMemo(() => {
    const map = new Map();
    for (const s of subjects || []) {
      map.set(String(s.id), s);
    }
    return map;
  }, [subjects]);

  const subjectNameMap = useMemo(() => {
    const map = new Map();
    for (const s of subjects || []) {
      map.set(String(s.name || "").trim().toLowerCase(), s);
    }
    return map;
  }, [subjects]);

  const getTaskSubjectMeta = (task) => {
    const raw = task?.subject;
    if (raw === undefined || raw === null || raw === "") {
      return { subjectId: "", subjectName: "None" };
    }
    const rawKey = String(raw);
    const matchedById = subjectIdMap.get(rawKey);
    const matchedByName = subjectNameMap.get(rawKey.trim().toLowerCase());
    const matched = matchedById || matchedByName;
    if (matched) return { subjectId: String(matched.id), subjectName: matched.name };
    return { subjectId: rawKey, subjectName: rawKey };
  };

  const filteredTasks = useMemo(() => {
    if (selectedSubjectId === "all") return tasks || [];
    return (tasks || []).filter((t) => getTaskSubjectMeta(t).subjectId === String(selectedSubjectId));
  }, [tasks, selectedSubjectId, subjectIdMap, subjectNameMap]);

  const overall = useMemo(() => computeOverallStats(filteredTasks), [filteredTasks]);

  const subjectProgress = useMemo(() => {
    if (selectedSubjectId === "all") return computeSubjectProgress(filteredTasks, subjects);
    const single = (subjects || []).filter((s) => String(s.id) === String(selectedSubjectId));
    return computeSubjectProgress(filteredTasks, single);
  }, [filteredTasks, subjects, selectedSubjectId]);

  const { weeklyData } = useMemo(
    () => computeWeeklyActivity(filteredTasks, { weeksToShow, activityStatus: "completed" }),
    [filteredTasks, weeksToShow]
  );

  const insights = useMemo(
    () => buildAIInsights({ overall, subjectProgress, weeklyData }),
    [overall, subjectProgress, weeklyData]
  );

  const dayOrder = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const dayChartData = dayOrder.map((day) => ({
    day,
    value: weeklyData.byDayTotals?.[day] || 0,
  }));

  const trendChartData = weeklyData.trend || [];

  const completionPct = overall.total === 0 ? 0 : Math.round(overall.completionRate * 100);
  const exactTaskRows = filteredTasks.map((t) => {
    const { subjectName } = getTaskSubjectMeta(t);
    return {
      id: t.id,
      title: t.title || "Untitled",
      subjectName,
      topic: t.topic || "None",
      status: t.status || "Pending",
      deadline: t.deadline || "No date",
    };
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-indigo-50 p-6">
      <div className="mx-auto w-full max-w-7xl">
      <h1 className="mb-1 text-3xl font-bold text-slate-800">AI Study Companion Dashboard</h1>
      <p className="mb-6 text-slate-600">
        Track performance, identify weak areas, and plan your next study actions.
      </p>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <p className="mb-1 text-sm text-slate-600">Subject</p>
          <select
            value={selectedSubjectId}
            onChange={(e) => setSelectedSubjectId(e.target.value)}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">All subjects</option>
            {(subjects || []).map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-slate-200">
          <p className="mb-1 text-sm text-slate-600">Time range</p>
          <select
            value={weeksToShow}
            onChange={(e) => setWeeksToShow(Number(e.target.value))}
            className="rounded-md border border-slate-300 bg-white px-2 py-1 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value={4}>Last 4 weeks</option>
            <option value={6}>Last 6 weeks</option>
            <option value={8}>Last 8 weeks</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Total Tasks</p>
          <h2 className="text-xl font-bold text-slate-800">{overall.total}</h2>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Completed Tasks</p>
          <h2 className="text-xl font-bold text-green-600">{overall.completed}</h2>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Pending Tasks</p>
          <h2 className="text-xl font-bold text-yellow-600">{overall.pending}</h2>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <p className="text-slate-600">Revision Tasks</p>
          <h2 className="text-xl font-bold text-purple-600">{overall.revision}</h2>
        </div>
      </div>

      {/* Progress */}
      <div className="mt-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-2 font-semibold">Overall Performance</h2>

        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-blue-500 h-4 rounded-full"
            style={{ width: `${completionPct}%` }}
          />
        </div>

        <p className="mt-2 text-slate-700">
          {completionPct}% completed ({overall.completed}/{overall.total})
        </p>
      </div>

      <div className="mt-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 font-semibold">Subjects Progress</h2>

        {subjectProgress.length === 0 ? (
          <p className="text-slate-600">Add tasks with subjects to see progress.</p>
        ) : (
          <div className="space-y-4">
            {subjectProgress.slice(0, 6).map((sp) => (
              <div key={sp.subjectId} className="rounded-xl bg-slate-50 p-3">
                <div className="flex justify-between items-center mb-2">
                  <p className="font-semibold">{sp.subjectName}</p>
                  <p className="text-sm text-slate-600">
                    {Math.round(sp.completionRate * 100)}% completed
                  </p>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div
                    className="bg-green-500 h-3 rounded-full"
                    style={{ width: `${Math.round(sp.completionRate * 100)}%` }}
                  />
                </div>

                <div className="mt-2 flex gap-3 text-xs text-slate-600">
                  <span>Completed: {sp.completed}</span>
                  <span>Pending: {sp.pending}</span>
                  <span>Revision: {sp.revision}</span>
                </div>
              </div>
            ))}

            {subjectProgress.length > 6 && (
              <p className="text-sm text-slate-500">
                Showing top 6 subjects by total tasks.
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-4 font-semibold">Productivity Trend (Weekly)</h2>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#2563eb"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="mt-2 text-sm text-slate-600">{insights.trendHint}</p>
        </div>

        <div className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
          <h2 className="mb-2 font-semibold">Best & Least Productive Days</h2>
          <p className="mb-4 text-sm text-slate-600">
            Best: {weeklyData.bestDay} | Least: {weeklyData.leastDay}
          </p>

          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dayChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#7c3aed" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-1 text-sm text-slate-700">
            <p>Active days in range: {weeklyData.activeDaysCount}</p>
            <p>
              Weeks with activity: {weeklyData.weeksWithActivity}/{weeklyData.weeksToShow}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 font-semibold">AI Insights</h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold mb-2">Overall performance summary</p>
            <p className="text-slate-700 whitespace-pre-line">{insights.performanceSummary}</p>
            <div className="mt-4">
              <p className="font-semibold mb-2">Study consistency feedback</p>
              <p className="text-slate-700 whitespace-pre-line">{insights.consistencyFeedback}</p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 p-4">
            <p className="font-semibold mb-2">Areas of improvement</p>
            <p className="text-slate-700 whitespace-pre-line">{insights.areasOfImprovement}</p>

            <div className="mt-4">
              <p className="font-semibold mb-2">Suggestions for next steps</p>
              <p className="text-slate-700 whitespace-pre-line">{insights.nextSteps}</p>
            </div>
          </div>
        </div>
      </div>

     
      <div className="mt-6 rounded-xl bg-white p-4 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-1 font-semibold">Exact Task Data Used in Dashboard</h2>
        <p className="mb-4 text-sm text-slate-600">
          This table is the exact dataset used for subject stats and charts after current filters.
        </p>

        {exactTaskRows.length === 0 ? (
          <p className="text-sm text-slate-600">No tasks match current filters.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-separate border-spacing-y-2 text-sm">
              <thead>
                <tr className="text-left text-slate-600">
                  <th className="px-3 py-2">Task</th>
                  <th className="px-3 py-2">Subject</th>
                  <th className="px-3 py-2">Topic</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Deadline</th>
                </tr>
              </thead>
              <tbody>
                {exactTaskRows.map((row) => (
                  <tr key={row.id} className="rounded-lg bg-slate-50 text-slate-700">
                    <td className="px-3 py-2 font-medium text-slate-800">{row.title}</td>
                    <td className="px-3 py-2">{row.subjectName}</td>
                    <td className="px-3 py-2">{row.topic}</td>
                    <td className="px-3 py-2">{row.status}</td>
                    <td className="px-3 py-2">{row.deadline}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      </div>
    </div>
  );
}

export default Dashboard;