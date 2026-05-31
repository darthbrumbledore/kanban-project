const STORAGE_KEY = 'kanflow_state';

function isElectron() {
  return typeof window !== 'undefined' && typeof window.electronAPI !== 'undefined';
}

export async function loadState() {
  if (isElectron()) {
    return window.electronAPI.loadData();
  }
  try {
    const serialized = localStorage.getItem(STORAGE_KEY);
    if (!serialized) return null;
    return JSON.parse(serialized);
  } catch {
    return null;
  }
}

export function saveState(state) {
  const { boards, lists, cards, labels } = state;
  const theme = state.ui?.theme ?? 'dark';
  const data = { boards, lists, cards, labels, theme };

  if (isElectron()) {
    window.electronAPI.saveData(data);
    return;
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // quota exceeded — fail silently
  }
}

export function clearState() {
  if (isElectron()) {
    window.electronAPI.saveData(null);
    return;
  }
  localStorage.removeItem(STORAGE_KEY);
}
