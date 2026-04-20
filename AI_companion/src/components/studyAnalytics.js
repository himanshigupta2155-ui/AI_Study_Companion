const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function normalizeStatus(status) {
  if (!status) return "pending";
  const s = String(status).trim().toLowerCase();
  if (s === "completed") return "completed";
  if (s === "pending") return "pending";
  if (s === "revision") return "revision";
  return "pending";
}

function toDate(deadline) {
  if (!deadline) return null;
  const d = new Date(deadline);
  return Number.isNaN(d.getTime()) ? null : d;
}

function startOfISOWeekMonday(date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
 
  const mondayIndex = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - mondayIndex);
  return d;
}

function dateKeyLocal(d) {
  
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function weekKeyFromMonday(mondayDate) {

  return dateKeyLocal(mondayDate);
}

function clampInt(n, min, max) {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function computeOverallStats(tasks) {
  const normalized = tasks.map((t) => normalizeStatus(t?.status));
  const total = normalized.length;
  const completed = normalized.filter((s) => s === "completed").length;
  const pending = normalized.filter((s) => s === "pending").length;
  const revision = normalized.filter((s) => s === "revision").length;

  return {
    total,
    completed,
    pending,
    revision,
    completionRate: total === 0 ? 0 : completed / total,
    revisionRate: total === 0 ? 0 : revision / total,
    pendingRate: total === 0 ? 0 : pending / total,
  };
}

export function computeSubjectProgress(tasks, subjects) {
  const bySubject = new Map();
  const byId = new Map();
  const byNameLower = new Map();

  for (const s of subjects || []) {
    const idKey = String(s.id);
    const nameKey = String(s.name || "").trim().toLowerCase();
    byId.set(idKey, s);
    if (nameKey) byNameLower.set(nameKey, s);
    bySubject.set(idKey, {
      subjectId: s.id,
      subjectName: s.name,
      total: 0,
      completed: 0,
      pending: 0,
      revision: 0,
    });
  }

  for (const t of tasks || []) {
    const rawSubject = t?.subject;
    if (rawSubject === undefined || rawSubject === null || rawSubject === "") continue;

    const rawKey = String(rawSubject);
    const rawNameKey = rawKey.trim().toLowerCase();

    
    const matchedById = byId.get(rawKey);
    const matchedByName = byNameLower.get(rawNameKey);
    const matched = matchedById || matchedByName;

    const key = matched ? String(matched.id) : rawKey;
    const label = matched ? matched.name : rawKey;

    if (!bySubject.has(key)) {
      bySubject.set(key, {
        subjectId: key,
        subjectName: label,
        total: 0,
        completed: 0,
        pending: 0,
        revision: 0,
      });
    }

    const s = normalizeStatus(t?.status);
    const row = bySubject.get(key);
    row.total += 1;
    if (s === "completed") row.completed += 1;
    if (s === "pending") row.pending += 1;
    if (s === "revision") row.revision += 1;
  }

  const result = Array.from(bySubject.values()).map((row) => {
    const completionRate = row.total === 0 ? 0 : row.completed / row.total;
    return { ...row, completionRate };
  });


  result.sort((a, b) => b.total - a.total);
  return result;
}

export function computeWeeklyActivity(tasks, { weeksToShow = 4, activityStatus = "completed" } = {}) {
  const normalizedActivityStatus = normalizeStatus(activityStatus);

  const now = new Date();
  const currentMonday = startOfISOWeekMonday(now);
  const startMonday = new Date(currentMonday);
  startMonday.setDate(startMonday.getDate() - (weeksToShow - 1) * 7);

  const startMs = startMonday.getTime();
  const endMs = currentMonday.getTime() + 7 * 24 * 60 * 60 * 1000; 
 
  const trendMap = new Map(); 
  
  const byDayMap = {
    Sun: 0,
    Mon: 0,
    Tue: 0,
    Wed: 0,
    Thu: 0,
    Fri: 0,
    Sat: 0,
  };

  
  const activeDateSet = new Set();

  for (const t of tasks || []) {
    const d = toDate(t?.deadline);
    if (!d) continue;
    const ms = d.getTime();
    if (ms < startMs || ms > endMs) continue;

    const status = normalizeStatus(t?.status);
    if (status !== normalizedActivityStatus) continue;

    const monday = startOfISOWeekMonday(d);
    const weekKey = weekKeyFromMonday(monday);

    trendMap.set(weekKey, (trendMap.get(weekKey) || 0) + 1);
    byDayMap[DAY_LABELS[d.getDay()]] += 1;
    activeDateSet.add(dateKeyLocal(d));
  }

  
  const weeks = [];
  for (let i = 0; i < weeksToShow; i += 1) {
    const m = new Date(startMonday);
    m.setDate(m.getDate() + i * 7);
    const key = weekKeyFromMonday(m);
    weeks.push({
      weekKey: key,
      weekLabel: key, 
      value: trendMap.get(key) || 0,
    });
  }

  const trend = weeks.map((w) => ({ week: w.weekLabel, value: w.value }));

 
  const activeDays = Object.keys(byDayMap).filter((k) => byDayMap[k] > 0);
  let bestDay = null;
  let leastDay = null;
  if (activeDays.length > 0) {
    bestDay = activeDays.reduce((best, day) => (byDayMap[day] > byDayMap[best] ? day : best), activeDays[0]);
    leastDay = activeDays.reduce((least, day) => (byDayMap[day] < byDayMap[least] ? day : least), activeDays[0]);
  } else {
    bestDay = "Mon";
    leastDay = "Sun";
  }

  
  const sortedDates = Array.from(activeDateSet).sort();
  let longestStreak = 0;
  let currentStreak = 0;
  let prev = null;
  for (const dk of sortedDates) {
    if (!prev) {
      currentStreak = 1;
    } else {
      const prevD = new Date(prev);
      const curD = new Date(dk);
      const diffDays = Math.round((curD.getTime() - prevD.getTime()) / (24 * 60 * 60 * 1000));
      currentStreak = diffDays === 1 ? currentStreak + 1 : 1;
    }
    longestStreak = Math.max(longestStreak, currentStreak);
    prev = dk;
  }

  const activeDaysCount = sortedDates.length;
  const activeWeeksSet = new Set(
    sortedDates.map((dk) => {
      const d = new Date(dk);
      return weekKeyFromMonday(startOfISOWeekMonday(d));
    })
  );

  const weeksWithActivity = activeWeeksSet.size;
  const consistencyScore = clampInt(Math.round((weeksWithActivity / weeksToShow) * 100), 0, 100);

  return {
    weeklyData: {
      weeksToShow,
      trend,
      byDayTotals: { ...byDayMap },
      bestDay,
      leastDay,
      activeDaysCount,
      weeksWithActivity,
      consistencyScore,
      longestStreak,
    },
  };
}

export function buildAIInsights({ overall, subjectProgress, weeklyData }) {
  const completedRatePct = Math.round(overall.completionRate * 100);
  const revisionRatePct = Math.round(overall.revisionRate * 100);

  let performanceSummary = "";
  if (overall.total === 0) {
    performanceSummary = "No tasks found yet. Start by adding study tasks with a `deadline` date so the dashboard can track your progress.";
  } else if (completedRatePct >= 70 && revisionRatePct <= 15) {
    performanceSummary = `Strong mastery: ${completedRatePct}% of tasks are completed and only ${revisionRatePct}% are marked for revision. Keep this pace by continuing to finish tasks on time.`;
  } else if (revisionRatePct > 20) {
    performanceSummary = `Revision is high (${revisionRatePct}%). This usually means topics need earlier review or smaller “learn + test” cycles.`;
  } else if (overall.pendingRate >= 0.4) {
    performanceSummary = `Backlog risk: ${Math.round(overall.pendingRate * 100)}% of tasks are pending. Try focusing on the next 1-2 tasks first to boost momentum.`;
  } else {
    performanceSummary = `Steady progress: ${completedRatePct}% completed. A little more consistency and finishing pending items will improve outcomes.`;
  }

 
  let consistencyFeedback = "";
  if (weeklyData.activeDaysCount === 0) {
    consistencyFeedback = "No completed activity in this range. Pick a small daily study habit (even 15 minutes) and record it as a task with today’s date.";
  } else if (weeklyData.consistencyScore < 50) {
    consistencyFeedback = `Your activity is sporadic (${weeklyData.weeksWithActivity}/${weeklyData.weeksToShow} weeks). Aim for at least 3 study days per week to create a smoother learning rhythm.`;
  } else {
    consistencyFeedback = `Nice consistency: active in ${weeklyData.weeksWithActivity} of the last ${weeklyData.weeksToShow} weeks (longest streak: ${weeklyData.longestStreak} days).`;
  }

  
  const subjectsWithWork = (subjectProgress || []).filter((s) => s.total > 0);
  const worstSubjects = [...subjectsWithWork]
    .sort((a, b) => a.completionRate - b.completionRate)
    .slice(0, 2);

  let areasOfImprovement = "Areas of improvement:\n";
  if (overall.total > 0) {
    if (worstSubjects.length > 0) {
      areasOfImprovement += worstSubjects
        .map((s) => `- ${s.subjectName}: ${Math.round(s.completionRate * 100)}% completed`)
        .join("\n");
    } else {
      areasOfImprovement += "- Add subjects/tasks so we can identify weak areas.";
    }
    if (overall.pendingRate >= 0.35) {
      areasOfImprovement += `\n- Prioritize finishing pending tasks to reduce backlog.`;
    }
    if (overall.revisionRate >= 0.15) {
      areasOfImprovement += `\n- Schedule earlier review to reduce future revision needs.`;
    }
  }

 
  const best = weeklyData.bestDay;
  const least = weeklyData.leastDay;
  const suggestionBullets = [];
  suggestionBullets.push(`- Put your “hardest” tasks on your best day (${best}) to maximize focus.`);
  suggestionBullets.push(`- Use your least productive day (${least}) for low-friction work (flashcards, quick summaries, or starting 1 task).`);
  if (overall.revision > 0) {
    suggestionBullets.push(`- After completing tasks, immediately create a short revision checklist for the next ${best} session.`);
  }
  suggestionBullets.push(`- Choose 1 subject to improve next, and aim for 2 completed tasks before moving on.`);

  const nextSteps = `Next steps:\n${suggestionBullets.join("\n")}`;

  
  const trend = weeklyData.trend || [];
  const lastNonZero = [...trend].reverse().find((p) => p.value > 0);
  const trendHint = lastNonZero ? `Your most recent week had ${lastNonZero.value} completed tasks.` : "No completed activity in the selected time range.";

  return {
    performanceSummary,
    consistencyFeedback,
    areasOfImprovement,
    nextSteps,
    trendHint,
  };
}

