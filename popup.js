import {
  getStats,
  loadQuestions,
  pickQuestion,
  saveStats,
  validateAnswer
} from "./quiz.js";

const questionTextEl = document.getElementById("questionText");
const optionsFormEl = document.getElementById("optionsForm");
const submitBtnEl = document.getElementById("submitBtn");
const feedbackEl = document.getElementById("feedback");
const scoreEl = document.getElementById("score");

let activeQuestion = null;
let stats = null;
let hasSubmittedCorrect = false;
let hasCountedQuestion = false;

function renderOptions(question) {
  optionsFormEl.innerHTML = "";
  question.options.forEach((option, index) => {
    const label = document.createElement("label");
    label.className = "option";

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "quizOption";
    input.value = String(index);

    const text = document.createElement("span");
    text.textContent = option;

    label.appendChild(input);
    label.appendChild(text);
    optionsFormEl.appendChild(label);
  });
}

function renderScore() {
  scoreEl.textContent = `Answered: ${stats.totalAnswered} | Correct: ${stats.totalCorrect}`;
}

function showFeedback(result) {
  feedbackEl.classList.remove("correct", "incorrect");
  if (result.isCorrect) {
    feedbackEl.classList.add("correct");
    feedbackEl.textContent = `Correct. ${result.explanation}`;
  } else {
    feedbackEl.classList.add("incorrect");
    feedbackEl.textContent = `Incorrect. Correct answer: ${result.correctAnswer}. ${result.explanation}`;
  }
}

async function handleSubmit() {
  if (!activeQuestion || hasSubmittedCorrect) {
    return;
  }

  const selected = optionsFormEl.querySelector("input[name='quizOption']:checked");
  if (!selected) {
    feedbackEl.classList.remove("correct", "incorrect");
    feedbackEl.textContent = "Select an option before submitting.";
    return;
  }

  const result = validateAnswer(activeQuestion, selected.value);
  showFeedback(result);

  if (!hasCountedQuestion) {
    stats.totalAnswered += 1;
    hasCountedQuestion = true;
  }

  if (result.isCorrect) {
    stats.totalCorrect += 1;
    hasSubmittedCorrect = true;
    submitBtnEl.disabled = true;
  }

  stats.lastQuestionId = activeQuestion.id;
  await saveStats(stats);
  renderScore();

  if (result.isCorrect) {
    setTimeout(() => {
      window.close();
    }, 1200);
  }
}

async function initQuiz() {
  submitBtnEl.disabled = true;
  submitBtnEl.addEventListener("click", handleSubmit);
  optionsFormEl.addEventListener("change", () => {
    if (!hasSubmittedCorrect) {
      submitBtnEl.disabled = false;
    }
  });

  try {
    stats = await getStats();
    renderScore();

    const questions = await loadQuestions();
    activeQuestion = pickQuestion(questions, stats.lastQuestionId);

    questionTextEl.textContent = activeQuestion.question;
    renderOptions(activeQuestion);
  } catch (error) {
    questionTextEl.textContent = "Unable to load quiz.";
    feedbackEl.classList.remove("correct", "incorrect");
    feedbackEl.textContent = error.message;
    submitBtnEl.disabled = true;
  }
}

void initQuiz();
