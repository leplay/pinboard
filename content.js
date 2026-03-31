chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'getSelection') {
    sendResponse({ selection: window.getSelection().toString() });
  }
});
