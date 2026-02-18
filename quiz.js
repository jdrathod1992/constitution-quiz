const QUESTIONS_PATH = "data/questions.json";
const STORAGE_KEY = "constitutionQuizStats";

let questionCache = null;

function hasText(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function isStatementComboOption(option) {
  if (!hasText(option)) {
    return false;
  }
  const text = option.toLowerCase();
  const hasComboWord = /(?:only|both|neither)/.test(text);
  const hasStatementNumber = /\b[1-4]\b/.test(text);
  return hasComboWord && hasStatementNumber;
}

function hasVisibleStatements(questionText) {
  if (!hasText(questionText)) {
    return false;
  }
  return /(?:\(\s*[1-4]\s*\)|\bstatement\s*[1-4]\b|\b[1-4][\.\)])/.test(
    questionText.toLowerCase()
  );
}

function isRenderableQuestion(question) {
  if (!question || !hasText(question.question)) {
    return false;
  }
  if (!Array.isArray(question.options) || question.options.length !== 4) {
    return false;
  }
  if (question.options.some((opt) => !hasText(opt))) {
    return false;
  }

  const requiresStatements = question.options.some((opt) =>
    isStatementComboOption(opt)
  );
  if (requiresStatements && !hasVisibleStatements(question.question)) {
    return false;
  }

  return true;
}

export async function loadQuestions() {
  if (questionCache) {
    return questionCache;
  }
  const response = await fetch(chrome.runtime.getURL(QUESTIONS_PATH));
  if (!response.ok) {
    throw new Error("Failed to load questions.");
  }
  questionCache = await response.json();
  return questionCache;
}

export function pickQuestion(questions, lastQuestionId) {
  const renderableQuestions = questions.filter((q) => isRenderableQuestion(q));
  if (!renderableQuestions.length) {
    throw new Error("No questions available.");
  }
  const eligible = renderableQuestions.filter((q) => q.id !== lastQuestionId);
  const pool = eligible.length ? eligible : renderableQuestions;
  const index = Math.floor(Math.random() * pool.length);
  return pool[index];
}

export function validateAnswer(question, selectedIndex) {
  const isCorrect = Number(selectedIndex) === question.answerIndex;
  return {
    isCorrect,
    correctAnswer: question.options[question.answerIndex],
    explanation: question.explanation
  };
}

export async function getStats() {
  const data = await chrome.storage.local.get(STORAGE_KEY);
  return (
    data[STORAGE_KEY] || {
      totalAnswered: 0,
      totalCorrect: 0,
      lastQuestionId: null
    }
  );
}

export async function saveStats(nextStats) {
  await chrome.storage.local.set({ [STORAGE_KEY]: nextStats });
}
