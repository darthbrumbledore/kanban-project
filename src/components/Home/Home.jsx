import { useState } from 'react';
import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { generateId } from '../../utils/id';
import { BOARD_BACKGROUNDS } from '../common/ColorPicker';
import { BoardBackgroundPicker } from '../common/ColorPicker';
import Modal from '../common/Modal';
import styles from './Home.module.css';

export default function Home() {
  const { boards, lists, cards } = useAppState();
  const dispatch = useDispatch();
  const [showCreate, setShowCreate] = useState(false);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [newBoardBg, setNewBoardBg] = useState(BOARD_BACKGROUNDS[0].value);

  const boardList = Object.values(boards);

  function openBoard(boardId) {
    dispatch({ type: ACTIONS.SET_CURRENT_BOARD, payload: { boardId } });
  }

  function createBoard() {
    const t = newBoardTitle.trim();
    if (!t) return;
    const board = {
      id: generateId(),
      title: t,
      background: newBoardBg,
      listIds: [],
      createdAt: new Date().toISOString(),
    };
    dispatch({ type: ACTIONS.CREATE_BOARD, payload: { board } });
    setShowCreate(false);
    setNewBoardTitle('');
    setNewBoardBg(BOARD_BACKGROUNDS[0].value);
    dispatch({ type: ACTIONS.SET_CURRENT_BOARD, payload: { boardId: board.id } });
  }

  function deleteBoard(e, boardId) {
    e.stopPropagation();
    if (window.confirm(`Delete board "${boards[boardId].title}" and all its data?`)) {
      dispatch({ type: ACTIONS.DELETE_BOARD, payload: { boardId } });
    }
  }

  function getBoardStats(board) {
    const listCount = board.listIds.length;
    const cardCount = board.listIds.reduce((total, lid) => {
      const list = lists[lid];
      if (!list) return total;
      return total + list.cardIds.filter(cid => {
        const card = cards[cid];
        return card && !card.archived;
      }).length;
    }, 0);
    return { listCount, cardCount };
  }

  return (
    <div className={styles.home}>
      <div className={styles.heroSection}>
        <h1 className={styles.heading}>My Boards</h1>
        <p className={styles.sub}>Personal project management — fast, local, no fluff.</p>
      </div>

      <div className={styles.grid}>
        {boardList.map(board => {
          const { listCount, cardCount } = getBoardStats(board);
          return (
            <div
              key={board.id}
              className={styles.boardCard}
              style={{ background: board.background }}
              onClick={() => openBoard(board.id)}
            >
              <div className={styles.boardCardOverlay} />
              <div className={styles.boardCardContent}>
                <h3 className={styles.boardCardTitle}>{board.title}</h3>
                <div className={styles.boardCardMeta}>
                  <span>{listCount} list{listCount !== 1 ? 's' : ''}</span>
                  <span>·</span>
                  <span>{cardCount} card{cardCount !== 1 ? 's' : ''}</span>
                </div>
              </div>
              <button
                className={styles.deleteBoardBtn}
                onClick={e => deleteBoard(e, board.id)}
                title="Delete board"
              >
                ✕
              </button>
            </div>
          );
        })}

        <button
          className={styles.newBoardCard}
          onClick={() => setShowCreate(true)}
        >
          <span className={styles.newBoardIcon}>+</span>
          <span className={styles.newBoardLabel}>New board</span>
        </button>
      </div>

      {showCreate && (
        <Modal onClose={() => setShowCreate(false)} size="sm">
          <div className={styles.createForm}>
            <h3 className={styles.createTitle}>Create board</h3>

            <div className={styles.bgPreview} style={{ background: newBoardBg }}>
              <span className={styles.bgPreviewText}>{newBoardTitle || 'Board name'}</span>
            </div>

            <label className={styles.label}>Background</label>
            <BoardBackgroundPicker value={newBoardBg} onChange={setNewBoardBg} />

            <label className={styles.label}>Title</label>
            <input
              className={styles.input}
              placeholder="My board"
              value={newBoardTitle}
              onChange={e => setNewBoardTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') createBoard(); }}
              autoFocus
            />

            <div className={styles.createActions}>
              <button
                className={styles.createBtn}
                onClick={createBoard}
                disabled={!newBoardTitle.trim()}
              >
                Create board
              </button>
              <button
                className={styles.cancelBtn}
                onClick={() => setShowCreate(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
