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
        '&description=' + encodeURIComponent(description);

      chrome.windows.create({
        url: pinboardUrl,
        type: 'popup',
        width: 700,
        height: 600
      });
    });
  });
});
