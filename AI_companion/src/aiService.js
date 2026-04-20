export const runAI = async (prompt) => {
  const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;
  const url = "https://api.groq.com/openai/v1/chat/completions";

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: "You are a helpful academic assistant." },
          { role: "user", content: prompt }
        ],
        temperature: 0.7,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401)
        throw new Error("Invalid API Key. Please check your Groq key.");
      throw new Error(data.error?.message || `Groq Error: ${response.status}`);
    }

    return data.choices[0].message.content;
  } catch (error) {
    console.error("AI Service Error:", error);
    throw error;
  }
};
export async function generateRevisionPlan({ subjectName, topicName, availableHours, days }) {
  const prompt = `System Instruction: You are a Revision Specialist using the Traffic Light System.
  Create a ${days}-day revision plan for Subject: ${subjectName || "General"}, Topic: ${topicName}.
  Available: ${availableHours} hours/day. 
  Include active recall, spaced repetition, and prioritization.`;
  return runAI(prompt);
}

export async function generateStudyPlanJSON({ subjectName, durationDays, availableHours, examDate }) {
  const prompt = `Create a ${durationDays}-day study plan for ${subjectName}.
Exam date: ${examDate}. Available study time: ${availableHours} hours per day.

Write the plan in simple English (NOT JSON).
Format:
- Day 1, Day 2, ... up to Day ${durationDays}
- For each day include:
  1) Topics to study
  2) Time blocks
  3) Technique to use (Pomodoro, active recall, spaced repetition)
  4) Clear daily learning goal

Keep it realistic and student-friendly.`;

  const result = await runAI(prompt);
  return result.replace(/```/g, "").trim();
}

export async function solveDoubt({ topicName, doubtText }) {
  const prompt = `System Instruction: You are a Socratic Tutor. Identify misconceptions and ask leading questions.
  Topic: ${topicName || "General"}. Student Thinking: ${doubtText}. 
  Help them find the solution themselves.`;
  return runAI(prompt);
}

export async function generateTopicSummary({ topicName, summaryGoal, sourceText }) {
  const prompt = `Act as a Professional Summarizer. 
  Summarize Topic: ${topicName} for Goal: ${summaryGoal || "Exam Prep"}.
  Text: ${sourceText || topicName}.
  Include Overview, Key Concepts, Big Picture, and 5 Active Recall questions.`;
  return runAI(prompt);
}

export async function askLearningChatbot({ userPrompt }) {
  const prompt = `You are an AI study companion. User request: ${userPrompt}.
  Explain simply, provide structure, examples, and a mini-quiz.`;
  return runAI(prompt);
}

export async function generateQuizAndFlashcards({ notesText }) {
  const prompt = `Act as an Exam Examiner. Generate:
  1) 5 MCQs with explanations.
  2) 3 Short Answer Questions.
  3) 1 Challenge question.
  Notes: ${notesText}`;
  return runAI(prompt);
}