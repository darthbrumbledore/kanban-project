import { useState } from 'react';
import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { exportAll, exportBoard, parseImport } from '../../utils/exportImport';
import { BOARD_BACKGROUNDS } from '../common/ColorPicker';
import styles from './Header.module.css';

export default function Header() {
  const state = useAppState();
  const { boards, ui } = state;
  const dispatch = useDispatch();

  const [showExportMenu, setShowExportMenu] = useState(false);
  const currentBoard = ui.currentBoardId ? boards[ui.currentBoardId] : null;

  function goHome() {
    dispatch({ type: ACTIONS.GO_HOME });
  }

  function openSearch() {
    dispatch({ type: ACTIONS.TOGGLE_SEARCH });
  }

  function toggleTheme() {
    dispatch({ type: ACTIONS.TOGGLE_THEME });
  }

  function handleExportAll() {
    exportAll(state);
    setShowExportMenu(false);
  }

  function handleExportBoard() {
    if (ui.currentBoardId) exportBoard(state, ui.currentBoardId);
    setShowExportMenu(false);
  }

  function handleImport() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => {
        const result = parseImport(ev.target.result);
        if (!result.ok) {
          alert(`Import failed: ${result.error}`);
          return;
        }
        const { boards, lists, cards, labels } = result.data;
        dispatch({ type: ACTIONS.IMPORT_DATA, payload: { boards, lists, cards, labels } });
        dispatch({ type: ACTIONS.GO_HOME });
        alert('Import successful!');
      };
      reader.readAsText(file);
    };
    input.click();
    setShowExportMenu(false);
  }

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button className={styles.logoBtn} onClick={goHome} title="Go to home">
          <span className={styles.logoIcon}>▦</span>
          <span className={styles.logoText}>KanFlow</span>
        </button>

        {currentBoard && (
          <>
            <span className={styles.breadcrumbSep}>/</span>
            <span className={styles.boardName}>{currentBoard.title}</span>
          </>
        )}
      </div>

      <div className={styles.right}>
        <button className={styles.iconBtn} onClick={openSearch} title="Search (/)">
          <span>⌕</span>
          <span className={styles.btnLabel}>Search</span>
        </button>

        <div className={styles.menuWrapper}>
          <button
            className={styles.iconBtn}
            onClick={() => setShowExportMenu(!showExportMenu)}
            title="Export / Import"
          >
            <span>⬇</span>
            <span className={styles.btnLabel}>Data</span>
          </button>
          {showExportMenu && (
            <div className={styles.menu}>
              {ui.currentBoardId && (
                <button className={styles.menuItem} onClick={handleExportBoard}>
                  Export this board
                </button>
              )}
              <button className={styles.menuItem} onClick={handleExportAll}>
                Export all data
              </button>
              <div className={styles.menuDivider} />
              <button className={styles.menuItem} onClick={handleImport}>
                Import from JSON
              </button>
            </div>
          )}
        </div>

        <button
          className={styles.themeBtn}
          onClick={toggleTheme}
          title={`Switch to ${ui.theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {ui.theme === 'dark' ? '☀' : '☾'}
        </button>
      </div>
    </header>
  );
}
