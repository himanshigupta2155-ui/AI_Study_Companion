
import { useContext, useMemo, useState } from "react";
import { StudyContext } from "./StudyContext";
import {
  askLearningChatbot,
  generateQuizAndFlashcards,
  generateRevisionPlan,
  generateStudyPlanJSON,
  generateTopicSummary,
  solveDoubt,
} from "../aiService";

function AI_Tools() {
  const { subjects, topics } = useContext(StudyContext);

  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [availableHours, setAvailableHours] = useState("2");
  const [days, setDays] = useState("3");
  const [summaryGoal, setSummaryGoal] = useState("Exam preparation");
  const [summaryText, setSummaryText] = useState("");
  const [doubtText, setDoubtText] = useState("");
  const [chatPrompt, setChatPrompt] = useState("");
  const [quizNotes, setQuizNotes] = useState("");
  const [examDate, setExamDate] = useState("");
  const [studyPlanDays, setStudyPlanDays] = useState("7");

  const [revisionPlan, setRevisionPlan] = useState("");
  const [studyPlanText, setStudyPlanText] = useState("");
  const [summary, setSummary] = useState("");
  const [doubtAnswer, setDoubtAnswer] = useState("");
  const [chatAnswer, setChatAnswer] = useState("");
  const [quizOutput, setQuizOutput] = useState("");
  const [isLoading, setIsLoading] = useState("");
  const [error, setError] = useState("");

  const filteredTopics = useMemo(() => {
    if (!selectedSubject) return [];
    return (topics || []).filter(
      (t) => String(t.subjectId) === String(selectedSubject)
    );
  }, [topics, selectedSubject]);

  const selectedSubjectName =
    subjects.find((s) => String(s.id) === String(selectedSubject))?.name || "";
  const selectedTopicName =
    filteredTopics.find((t) => String(t.id) === String(selectedTopic))?.name || "";

  const withRequest = async (key, runner) => {
    setError("");
    setIsLoading(key);
    try {
      await runner();
    } catch (err) {
      setError(err?.message || "An unexpected AI error occurred.");
      console.error("AI Error Details:", err);
    } finally {
      setIsLoading("");
    }
  };

  const handleGenerateRevisionPlan = () =>
    withRequest("revision", async () => {
      if (!selectedTopicName) {
        setError("Select a subject and topic for revision plan.");
        return;
      }
      const result = await generateRevisionPlan({
        subjectName: selectedSubjectName,
        topicName: selectedTopicName,
        availableHours,
        days,
      });
      setRevisionPlan(result);
    });

  const handleGenerateSummary = () =>
    withRequest("summary", async () => {
      if (!selectedTopicName) {
        setError("Select a topic to generate summary.");
        return;
      }
      const result = await generateTopicSummary({
        topicName: selectedTopicName,
        summaryGoal,
        sourceText: summaryText,
      });
      setSummary(result);
    });

  const handleGenerateStudyPlan = () =>
    withRequest("studyplan", async () => {
      if (!selectedSubjectName) {
        setError("Select a subject first for study plan.");
        return;
      }
      if (!examDate) {
        setError("Choose exam date.");
        return;
      }
      const result = await generateStudyPlanJSON({
        subjectName: selectedSubjectName,
        durationDays: studyPlanDays,
        availableHours,
        examDate,
      });
      setStudyPlanText(result);
    });

  const handleSolveDoubt = () =>
    withRequest("doubt", async () => {
      if (!doubtText.trim()) {
        setError("Enter your doubt first.");
        return;
      }
      const result = await solveDoubt({
        topicName: selectedTopicName || "General",
        doubtText,
      });
      setDoubtAnswer(result);
    });

  const handleChatLearn = () =>
    withRequest("chat", async () => {
      if (!chatPrompt.trim()) {
        setError("Enter what you want to learn.");
        return;
      }
      const result = await askLearningChatbot({ userPrompt: chatPrompt });
      setChatAnswer(result);
    });

  const handleGenerateQuiz = () =>
    withRequest("quiz", async () => {
      if (!quizNotes.trim()) {
        setError("Paste notes first for quiz generation.");
        return;
      }
      const result = await generateQuizAndFlashcards({ notesText: quizNotes });
      setQuizOutput(result);
    });

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-cyan-50 p-6">
      <div className="mx-auto w-full max-w-7xl">
        <h1 className="text-3xl font-bold text-slate-800">AI Study Tools</h1>
        <p className="mt-2 text-slate-600">
          Create revision plans, solve doubts, summarize topics, and learn anything with AI.
        </p>

        <div className="mt-6 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <h2 className="text-lg font-semibold text-slate-800">Topic Selection</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <select
              value={selectedSubject}
              onChange={(e) => {
                setSelectedSubject(e.target.value);
                setSelectedTopic("");
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select Subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            <select
              value={selectedTopic}
              onChange={(e) => setSelectedTopic(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select Topic</option>
              {filteredTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 ring-1 ring-red-200">
            {error}
          </div>
        )}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Study Plan (Simple English)</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <input
                value={studyPlanDays}
                onChange={(e) => setStudyPlanDays(e.target.value)}
                placeholder="Duration days"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <input
                value={availableHours}
                onChange={(e) => setAvailableHours(e.target.value)}
                placeholder="Hours/day"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>
            <button
              onClick={handleGenerateStudyPlan}
              className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-700"
            >
              {isLoading === "studyplan" ? "Generating..." : "Generate Study Plan"}
            </button>
            {studyPlanText && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {studyPlanText}
              </pre>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Revision Plan Generator</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                value={days}
                onChange={(e) => setDays(e.target.value)}
                placeholder="Days (e.g. 5)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              <input
                value={availableHours}
                onChange={(e) => setAvailableHours(e.target.value)}
                placeholder="Hours/day (e.g. 2)"
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <button
              onClick={handleGenerateRevisionPlan}
              className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
            >
              {isLoading === "revision" ? "Generating..." : "Generate Revision Plan"}
            </button>
            {revisionPlan && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {revisionPlan}
              </pre>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Topic Summary Generator</h3>
            <input
              value={summaryGoal}
              onChange={(e) => setSummaryGoal(e.target.value)}
              placeholder="Summary goal (exam prep, quick revision, etc.)"
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
            <textarea
              value={summaryText}
              onChange={(e) => setSummaryText(e.target.value)}
              rows={4}
              placeholder="Paste text to summarize (optional)"
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
            <button
              onClick={handleGenerateSummary}
              className="mt-3 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-purple-700"
            >
              {isLoading === "summary" ? "Generating..." : "Generate Summary"}
            </button>
            {summary && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {summary}
              </pre>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Doubt Solver</h3>
            <textarea
              value={doubtText}
              onChange={(e) => setDoubtText(e.target.value)}
              rows={4}
              placeholder="Type your doubt..."
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
            />
            <button
              onClick={handleSolveDoubt}
              className="mt-3 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
            >
              {isLoading === "doubt" ? "Solving..." : "Solve Doubt"}
            </button>
            {doubtAnswer && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {doubtAnswer}
              </pre>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h3 className="text-lg font-semibold text-slate-800">Learn Any Topic (Chatbot)</h3>
            <textarea
              value={chatPrompt}
              onChange={(e) => setChatPrompt(e.target.value)}
              rows={4}
              placeholder="Example: Teach me recursion from basics with examples."
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-100"
            />
            <button
              onClick={handleChatLearn}
              className="mt-3 rounded-lg bg-cyan-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-cyan-700"
            >
              {isLoading === "chat" ? "Thinking..." : "Ask Chatbot"}
            </button>
            {chatAnswer && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {chatAnswer}
              </pre>
            )}
          </div>

          <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-slate-200 lg:col-span-2">
            <h3 className="text-lg font-semibold text-slate-800">Quiz & Flashcard Generator</h3>
            <textarea
              value={quizNotes}
              onChange={(e) => setQuizNotes(e.target.value)}
              rows={5}
              placeholder="Paste your notes here to generate MCQs, short answers, and challenge question."
              className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
            />
            <button
              onClick={handleGenerateQuiz}
              className="mt-3 rounded-lg bg-orange-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-orange-700"
            >
              {isLoading === "quiz" ? "Generating..." : "Generate Quiz"}
            </button>
            {quizOutput && (
              <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                {quizOutput}
              </pre>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AI_Tools;
