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
const copyReadOnly = document.getElementById('copy-read-only');
const dialog = document.getElementById('instructions');
const instructions = document.getElementById('text');
const help = document.getElementById('help');
const hint = help.textContent;
const statusMessage = document.getElementById('status');
const preview = document.getElementById('preview');
const copyPreview = document.getElementById('copy-preview');
const otherVersion = document.getElementById('other-version');
const standard = {
  text: instructions.defaultValue,
  button: copy,
  heading: 'Agent instructions',
  success: 'Copied. Actions enabled after sign-in.',
};
const readOnly = {
  text: document.getElementById('read-only-text').content.textContent,
  button: copyReadOnly,
  heading: 'Read-only instructions',
  success: 'Read-only instructions copied.',
};
let current = standard;

function showInstructions(version, selectForCopy = false) {
  current = version;
  instructions.value = version.text;
  document.getElementById('heading').textContent = version.heading;
  copyPreview.textContent = version.button.textContent.trim();
  otherVersion.textContent =
    version === standard ? 'View read-only version' : 'View standard version';
  help.textContent = selectForCopy
    ? 'Clipboard unavailable. Copy the selected text, then paste it into your agent.'
    : hint;
  if (!dialog.open) dialog.showModal();
  instructions.focus();
  if (selectForCopy) instructions.select();
  else instructions.setSelectionRange(0, 0);
  instructions.scrollTop = 0;
}

async function copyInstructions(version) {
  try {
    await navigator.clipboard.writeText(version.text);
    if (dialog.open) dialog.close();
    statusMessage.textContent = version.success;
  } catch {
    showInstructions(version, true);
  }
}

if (typeof dialog.showModal === 'function') {
  document.getElementById('read-only-link').hidden = true;
  statusMessage.hidden = false;
  for (const version of [standard, readOnly]) {
    version.button.hidden = false;
    version.button.addEventListener('click', () => copyInstructions(version));
  }
  copyPreview.addEventListener('click', () => copyInstructions(current));
  otherVersion.addEventListener('click', () =>
    showInstructions(current === standard ? readOnly : standard)
  );
  preview.addEventListener('click', (event) => {
    event.preventDefault();
    showInstructions(standard);
  });
}
