export function pendingAlerts(rows: { id: string; read: boolean }[]) {
  return rows.filter(row => !row.read).map(row => row.id);
}

export function incomingUnread(rows: { sender_id: string; recipient_id: string; read_at: string | null }[], me: string, peer: string) {
  return rows.some(row => row.sender_id === peer && row.recipient_id === me && !row.read_at);
}
