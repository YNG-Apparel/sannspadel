export function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.add('open');
  modal.setAttribute('aria-hidden', 'false');
}

export function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.remove('open');
  modal.setAttribute('aria-hidden', 'true');
}

export function setupModalClosers() {
  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    const closeId = target.dataset.close;
    if (closeId) {
      closeModal(closeId);
      return;
    }

    if (target.classList.contains('modal')) {
      closeModal(target.id);
    }
  });
}

export function switchView(viewId) {
  document.querySelectorAll('.panel').forEach((section) => {
    section.classList.toggle('active', section.id === viewId);
  });

  document.querySelectorAll('.nav-link').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === viewId);
  });
}

export function setTheme(theme) {
  document.body.classList.toggle('dark', theme === 'dark');
  localStorage.setItem('sanns-theme', theme);
}

export function toggleTheme() {
  const current = localStorage.getItem('sanns-theme') || 'light';
  setTheme(current === 'light' ? 'dark' : 'light');
}

export function restoreTheme() {
  const stored = localStorage.getItem('sanns-theme') || 'light';
  setTheme(stored);
}
