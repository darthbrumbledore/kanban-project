export function exportBoard(state, boardId) {
  const board = state.boards[boardId];
  if (!board) return;

  const lists = {};
  const cards = {};
  const usedLabelIds = new Set();

  board.listIds.forEach(lid => {
    const list = state.lists[lid];
    if (!list) return;
    lists[lid] = list;
    list.cardIds.forEach(cid => {
      const card = state.cards[cid];
      if (!card) return;
      cards[cid] = card;
      card.labelIds?.forEach(l => usedLabelIds.add(l));
    });
  });

  const labels = {};
  usedLabelIds.forEach(lid => {
    if (state.labels[lid]) labels[lid] = state.labels[lid];
  });

  const data = { version: 1, board, lists, cards, labels, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${board.title.replace(/\s+/g, '-').toLowerCase()}-export.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportAll(state) {
  const { boards, lists, cards, labels } = state;
  const data = { version: 1, boards, lists, cards, labels, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kanflow-export-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImport(json) {
  try {
    const data = JSON.parse(json);
    if (!data.version || !data.boards) throw new Error('Invalid format');
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}
