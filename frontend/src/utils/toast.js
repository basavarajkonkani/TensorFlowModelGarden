// Toast notification system
let toastContainer = null;
let toastId = 0;

// Initialize toast container
const initToastContainer = () => {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toast-container';
    toastContainer.className = 'fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none';
    toastContainer.setAttribute('aria-live', 'polite');
    toastContainer.setAttribute('aria-atomic', 'true');
    document.body.appendChild(toastContainer);
  }
  return toastContainer;
};

// Create toast element
const createToastElement = (message, type, duration) => {
  const id = `toast-${toastId++}`;
  const toast = document.createElement('div');
  toast.id = id;
  toast.className = `pointer-events-auto transform transition-all duration-300 ease-out translate-x-0 opacity-100`;
  
  const bgColors = {
    success: 'bg-green-600',
    error: 'bg-red-600',
    info: 'bg-blue-600',
    warning: 'bg-yellow-600',
  };

  const icons = {
    success: '✓',
    error: '✕',
    info: 'ℹ',
    warning: '⚠',
  };

  toast.innerHTML = `
    <div class="${bgColors[type]} text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3 min-w-[300px] max-w-md">
      <span class="text-xl font-bold">${icons[type]}</span>
      <span class="flex-1">${message}</span>
      <button 
        class="text-white hover:text-gray-200 transition-colors ml-2"
        onclick="document.getElementById('${id}').remove()"
        aria-label="Close notification"
      >
        ✕
      </button>
    </div>
  `;

  // Auto-remove after duration
  setTimeout(() => {
    const element = document.getElementById(id);
    if (element) {
      element.classList.add('translate-x-full', 'opacity-0');
      setTimeout(() => element.remove(), 300);
    }
  }, duration);

  return toast;
};

// Main toast function
const toast = (message, type = 'info', duration = 3000) => {
  // Check for reduced motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const actualDuration = prefersReducedMotion ? duration : duration;

  const container = initToastContainer();
  const toastElement = createToastElement(message, type, actualDuration);
  
  container.appendChild(toastElement);

  // Limit number of toasts
  const toasts = container.children;
  if (toasts.length > 5) {
    toasts[0].remove();
  }
};

// Convenience methods
toast.success = (message, duration) => toast(message, 'success', duration);
toast.error = (message, duration) => toast(message, 'error', duration);
toast.info = (message, duration) => toast(message, 'info', duration);
toast.warning = (message, duration) => toast(message, 'warning', duration);

export default toast;
