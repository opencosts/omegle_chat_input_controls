const ALLOWED_EVENTS = new Set([
  'chat_start',
  'stranger_connected',
  'chat_ended',
  'chat_message_sent',
]);

export function trackPageView(pathname, pageTitle) {
  if (typeof window === 'undefined' || !Array.isArray(window.dataLayer)) return false;
  if (typeof pathname !== 'string' || !pathname.startsWith('/')) return false;

  const pagePath = pathname.split(/[?#]/, 1)[0];
  window.dataLayer.push({
    event: 'page_view',
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    page_title: pageTitle,
  });
  return true;
}

export function trackEvent(eventName, parameters = {}) {
  if (typeof window === 'undefined' || !Array.isArray(window.dataLayer)) return false;
  if (!ALLOWED_EVENTS.has(eventName)) return false;

  const event = { event: eventName };
  if (parameters.chat_mode === 'text' || parameters.chat_mode === 'video') {
    event.chat_mode = parameters.chat_mode;
  }
  window.dataLayer.push(event);
  return true;
}
