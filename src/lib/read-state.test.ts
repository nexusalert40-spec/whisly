import { expect, it } from 'vitest';
import { pendingAlerts, incomingUnread } from './read-state';

it('acknowledges only unread notifications on the loaded page', () => {
  expect(pendingAlerts([{id:'new', read:false}, {id:'seen',read:true}])).toEqual(['new']);
});
it('only clears incoming unread messages in the open conversation', () => {
  const row = {sender_id:'a', recipient_id:'me', read_at:null};
  expect(incomingUnread([row], 'me', 'a')).toBe(true);
  expect(incomingUnread([row], 'me', 'b')).toBe(false);
  expect(incomingUnread([row], 'a', 'me')).toBe(false);
  expect(incomingUnread([{...row, read_at:'today'}], 'me', 'a')).toBe(false);
});
