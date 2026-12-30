import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trackEvent, trackPageView } from '../src/services/analytics.js';
import { isAdSenseConfigured } from '../src/services/adsense.js';

test('page views enter the data layer without query-string values', () => {
  global.window = {
    dataLayer: [],
    location: { origin: 'https://omeglefriends.com' },
  };

  assert.equal(trackPageView('/admin/strangers?user=guest-secret', 'Admin'), true);
  assert.deepEqual(global.window.dataLayer[0], {
    event: 'page_view',
    page_path: '/admin/strangers',
    page_location: 'https://omeglefriends.com/admin/strangers',
    page_title: 'Admin',
  });
  delete global.window;
});

test('engagement events exclude message content and reject unsupported events', () => {
  global.window = { dataLayer: [] };

  assert.equal(trackEvent('chat_message_sent', { chat_mode: 'text', message: 'private text' }), true);
  assert.deepEqual(global.window.dataLayer[0], {
    event: 'chat_message_sent',
    chat_mode: 'text',
  });
  assert.equal(trackEvent('custom_event', { chat_mode: 'video' }), false);
  assert.equal(global.window.dataLayer.length, 1);
  delete global.window;
});

test('AdSense stays disabled unless approval and valid publisher and slot IDs are supplied', () => {
  assert.equal(isAdSenseConfigured({ approved: false, client: 'ca-pub-123456', slot: '123456' }), false);
  assert.equal(isAdSenseConfigured({ approved: true, client: '', slot: '123456' }), false);
  assert.equal(isAdSenseConfigured({ approved: true, client: 'ca-pub-123456', slot: '' }), false);
  assert.equal(isAdSenseConfigured({ approved: true, client: 'ca-pub-123456', slot: '123456' }), true);
});
