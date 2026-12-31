import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getSocketUrl } from '../src/services/socketUrl.js';

test('same-origin sockets use the current page origin', () => {
  assert.equal(
    getSocketUrl(false, '', 'https://omeglefriends.com'),
    'https://omeglefriends.com',
  );
});

test('direct sockets use the backend origin, not its API path', () => {
  assert.equal(
    getSocketUrl(true, 'https://omeglefriends.online/api', ''),
    'https://omeglefriends.online',
  );
});

test('direct sockets require an absolute HTTP(S) backend URL', () => {
  assert.throws(() => getSocketUrl(true, '', ''), /VITE_SOCKET_URL is required/);
  assert.throws(() => getSocketUrl(true, '/api', ''), /absolute backend URL/);
  assert.throws(() => getSocketUrl(true, 'ws://omeglefriends.online', ''), /HTTP or HTTPS/);
});
