const PINBOARD_HOSTS = new Set(['pinboard.in', 'www.pinboard.in']);

function isPinboardUrl(urlString) {
  try {
    const url = new URL(urlString);
    return url.protocol === 'https:' && PINBOARD_HOSTS.has(url.hostname);
  } catch (error) {
    return false;
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.action !== 'closePinboardPopup') return false;
  if (!sender.url || !isPinboardUrl(sender.url)) return false;

  const windowId = sender.tab && sender.tab.windowId;
  if (typeof windowId !== 'number') return false;

  chrome.windows.remove(windowId, () => {
    sendResponse({ ok: !chrome.runtime.lastError });
  });

  return true;
});

chrome.commands.onCommand.addListener((command) => {
  if (command !== 'save-to-pinboard') return;

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs[0];
    if (!tab) return;

    const url = tab.url || '';
    const title = tab.title || '';

    chrome.tabs.sendMessage(tab.id, { action: 'getSelection' }, (response) => {
      const description = (response && response.selection) || '';
      const pinboardUrl =
        'https://pinboard.in/add?showtags=yes' +
        '&url=' + encodeURIComponent(url) +
        '&title=' + encodeURIComponent(title) +
        '&description=' + encodeURIComponent(description) +
        '#pinboard-quick-save';

      chrome.windows.create({
        url: pinboardUrl,
        type: 'popup',
        width: 700,
        height: 600
      });
    });
  });
});
