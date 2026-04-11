chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message && message.action === 'getSelection') {
    sendResponse({ selection: window.getSelection().toString() });
  }
});

const PINBOARD_HOSTS = new Set(['pinboard.in', 'www.pinboard.in']);
const QUICK_SAVE_HASH = '#pinboard-quick-save';
const QUICK_SAVE_MARKER_KEY = 'pinboardQuickSavePopup';
const QUICK_SAVE_SUBMITTED_KEY = 'pinboardQuickSaveSubmitted';

function isPinboardPage() {
  return location.protocol === 'https:' && PINBOARD_HOSTS.has(location.hostname);
}

function isPinboardAddPage() {
  return isPinboardPage() && location.pathname.replace(/\/+$/, '') === '/add';
}

function rememberQuickSavePopup() {
  if (isPinboardAddPage() && location.hash === QUICK_SAVE_HASH) {
    sessionStorage.setItem(QUICK_SAVE_MARKER_KEY, '1');
  }
}

function isQuickSavePopup() {
  return sessionStorage.getItem(QUICK_SAVE_MARKER_KEY) === '1';
}

function markSubmitStarted(event) {
  if (!isQuickSavePopup()) return;

  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;

  sessionStorage.setItem(QUICK_SAVE_SUBMITTED_KEY, '1');
}

function closeAfterCompletedSubmit() {
  if (!isPinboardPage()) return;
  if (!isQuickSavePopup()) return;
  if (sessionStorage.getItem(QUICK_SAVE_SUBMITTED_KEY) !== '1') return;

  sessionStorage.removeItem(QUICK_SAVE_SUBMITTED_KEY);
  chrome.runtime.sendMessage({ action: 'closePinboardPopup' });
}

rememberQuickSavePopup();

if (isPinboardAddPage()) {
  document.addEventListener('submit', markSubmitStarted, true);
}

closeAfterCompletedSubmit();
