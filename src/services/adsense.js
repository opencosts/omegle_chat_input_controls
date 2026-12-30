export function isAdSenseConfigured({ approved, client, slot }) {
  return approved === true
    && /^ca-pub-\d+$/.test(client || '')
    && /^\d+$/.test(slot || '');
}
