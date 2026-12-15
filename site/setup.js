/* global document */
const theme = document.getElementById('theme');
const root = document.documentElement;

function labelThemeButton() {
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  theme.title = 'Switch to ' + next + ' mode';
  theme.setAttribute('aria-label', theme.title);
}

labelThemeButton();
theme.hidden = false;
theme.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  labelThemeButton();
  try {
    localStorage.setItem('vrchat-mcp-theme', root.dataset.theme);
  } catch {
    // The switch works for this visit even without storage.
  }
});

const copy = document.getElementById('copy');
const dialog = document.getElementById('instructions');
const instructions = document.getElementById('text');
const help = document.getElementById('help');
const statusMessage = document.getElementById('status');
const preview = document.getElementById('preview');

function showInstructions() {
  if (!dialog.open) dialog.showModal();
  instructions.focus();
  instructions.select();
}

async function copyInstructions() {
  try {
    await navigator.clipboard.writeText(instructions.value);
    if (dialog.open) dialog.close();
    statusMessage.textContent = 'Copied. Paste into your agent to start setup.';
  } catch {
    showInstructions();
    help.textContent =
      'Clipboard unavailable. Copy the selected text, then paste it into your agent.';
  }
}

if (typeof dialog.showModal === 'function') {
  copy.hidden = false;
  copy.addEventListener('click', copyInstructions);
  document.getElementById('copy-preview').addEventListener('click', copyInstructions);
  const hint = help.textContent;
  preview.addEventListener('click', (event) => {
    event.preventDefault();
    help.textContent = hint;
    showInstructions();
  });
}
