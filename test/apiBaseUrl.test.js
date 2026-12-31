import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getApiBaseUrl } from '../src/services/api/apiBaseUrl.js';

test('same-origin API requests use the /api prefix', () => {
  assert.equal(getApiBaseUrl(false, ''), '/api');
});

test('direct API origin gets the backend /api prefix', () => {
  assert.equal(
    getApiBaseUrl(true, 'https://omeglefriends.online'),
    'https://omeglefriends.online/api',
  );
});

test('direct API URL already ending in /api is not duplicated', () => {
  assert.equal(
    getApiBaseUrl(true, 'https://omeglefriends.online/api/'),
    'https://omeglefriends.online/api',
  );
});

test('direct API mode requires a configured backend URL', () => {
  assert.throws(
    () => getApiBaseUrl(true, ''),
    /VITE_API_BASE_URL is required/,
  );
});
