// U18: "Copy prompt" buttons on the audience and prompts pages. The prompt is always on the page as text; the
// button only copies it. Hidden without JavaScript (.js-only).
const LABEL = 'Copy prompt';

for (const button of document.querySelectorAll<HTMLButtonElement>('button[data-copy-prompt]')) {
  button.addEventListener('click', async () => {
    const text = button.dataset.prompt ?? '';
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = 'Copied';
    } catch {
      button.textContent = 'Select the text to copy';
    }
    window.setTimeout(() => (button.textContent = LABEL), 2000);
  });
}
