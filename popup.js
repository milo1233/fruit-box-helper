chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const tab = tabs[0];
  const status = document.getElementById('status');
  if (tab && tab.url && tab.url.includes('gamesaien.com/game/fruit_box')) {
    status.textContent = 'Active on this page.';
    status.style.background = '#d4edda';
  } else {
    status.textContent = 'Navigate to the Fruit Box game to activate.';
  }
});
