const root = document.documentElement;
const text = (key: string) => root.dataset[key] ?? '';
const toast = document.querySelector<HTMLElement>('[data-toast]')!;

function showToast(message: string, action?: { label: string; run: () => void }) {
  toast.replaceChildren(Object.assign(document.createElement('span'), { textContent: message }));
  if (action) {
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: action.label });
    button.addEventListener('click', action.run);
    toast.append(button);
  } else {
    window.setTimeout(() => {
      if (toast.firstChild?.textContent === message) toast.replaceChildren();
    }, 4000);
  }
}

/* Offline state */
addEventListener('offline', () => showToast(text('offlineMsg')));
addEventListener('online', () => toast.replaceChildren());
if (!navigator.onLine) showToast(text('offlineMsg'));

/* Keep the saved pages from being evicted once the app has been installed. */
if (matchMedia('(display-mode: standalone)').matches) void navigator.storage?.persist?.();

/* Service worker: a new version waits for the person to accept it, so a page never changes mid-read. */
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  let updateAccepted = false;
  const offerUpdate = (worker: ServiceWorker) =>
    showToast(text('updateMsg'), {
      label: text('updateAction'),
      run: () => {
        updateAccepted = true;
        // A worker's postMessage has no target origin, unlike a window's.
        // oxlint-disable-next-line unicorn/require-post-message-target-origin
        worker.postMessage('activate-update');
      },
    });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (updateAccepted) location.reload();
  });

  // Saves this language for offline use. Switching language saves that one too.
  void navigator.serviceWorker.ready.then((registration) =>
    // oxlint-disable-next-line unicorn/require-post-message-target-origin
    registration.active?.postMessage({ saveLanguage: root.lang }),
  );

  navigator.serviceWorker.register('/sw.js').then((registration) => {
    if (registration.waiting && navigator.serviceWorker.controller) offerUpdate(registration.waiting);
    registration.addEventListener('updatefound', () => {
      const worker = registration.installing;
      worker?.addEventListener('statechange', () => {
        if (worker.state === 'installed' && navigator.serviceWorker.controller) offerUpdate(worker);
      });
    });
  });
}
