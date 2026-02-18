const ALARM_NAME = "constitution-quiz-alarm";
const QUIZ_INTERVAL_MINUTES = 10;

async function ensureAlarm() {
  const existing = await chrome.alarms.get(ALARM_NAME);
  if (!existing) {
    await chrome.alarms.create(ALARM_NAME, {
      delayInMinutes: QUIZ_INTERVAL_MINUTES,
      periodInMinutes: QUIZ_INTERVAL_MINUTES
    });
  }
}

async function openQuizWindow() {
  await chrome.windows.create({
    url: chrome.runtime.getURL("popup.html?auto=1"),
    type: "popup",
    width: 420,
    height: 560
  });
}

chrome.runtime.onInstalled.addListener(async (details) => {
  await ensureAlarm();
  if (details.reason === "install" || details.reason === "update") {
    await openQuizWindow();
  }
});

chrome.runtime.onStartup.addListener(async () => {
  await ensureAlarm();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== ALARM_NAME) {
    return;
  }
  await openQuizWindow();
});
