(() => {
  const message = document.querySelector('#copy-status');

  function copyWithSelection(text) {
    const input = document.createElement('textarea');
    input.value = text;
    input.readOnly = true;
    input.className = 'sr-only';
    document.body.append(input);
    input.select();
    try {
      return document.execCommand('copy');
    } finally {
      input.remove();
    }
  }

  function openLinkedFile() {
    const panel = document.getElementById(location.hash.slice(1));
    if (panel?.classList.contains('source-file')) panel.querySelector('details').open = true;
  }
  window.addEventListener('hashchange', openLinkedFile);
  openLinkedFile();

  document.addEventListener('click', async event => {
    const button = event.target.closest('[data-copy-source]');
    if (!button) return;
    const code = document.getElementById(button.dataset.copySource);
    if (!code) return;
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code.textContent);
        copied = true;
      }
    } catch {
      // Some browsers allow selection-based copying when clipboard access is denied.
    }
    if (!copied) {
      try {
        copied = copyWithSelection(code.textContent);
      } catch {
        copied = false;
      }
    }
    button.focus();
    const filename = button.dataset.filename;
    message.textContent = copied
      ? `${filename} 전체를 복사했습니다.`
      : `${filename}을 복사하지 못했습니다. 소스 코드에서 파일을 열어 직접 복사해 주세요.`;
    if (copied) {
      button.textContent = '복사 완료';
      window.setTimeout(() => { button.textContent = '코드 복사'; }, 1800);
    } else {
      code.closest('details').open = true;
      code.closest('pre').focus();
    }
  });
})();
