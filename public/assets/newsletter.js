/* Progressive enhancement for the existing newsletter JSON endpoint. */
(() => {
  document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
    const input = form.querySelector('input[type="email"]');
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('[role="status"]');
    if (!input || !button || !status) return;
    let pending = false;
    const label = button.textContent;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (pending || !form.reportValidity()) return;
      pending = true;
      button.disabled = true;
      button.textContent = 'subscribing…';
      form.setAttribute('aria-busy', 'true');
      status.textContent = 'Submitting your subscription…';
      try {
        const response = await fetch('/api/newsletter/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: input.value.trim(), tag: form.dataset.newsletterTag || 'website' }),
        });
        const data = await response.json().catch(() => null);
        if (!response.ok) {
          status.textContent = typeof data?.error === 'string' ? data.error : 'Something went wrong. Please try again.';
        } else {
          status.textContent = data?.alreadySubscribed
            ? 'You’re already subscribed. Thanks for reading.'
            : 'Thanks for subscribing. Check your inbox for the next step.';
          input.value = '';
        }
      } catch {
        status.textContent = 'Unable to connect. Please try again.';
      } finally {
        pending = false;
        button.disabled = false;
        button.textContent = label;
        form.removeAttribute('aria-busy');
      }
    });
  });
})();
