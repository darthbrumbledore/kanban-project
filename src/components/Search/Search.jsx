import { useState, useEffect, useRef } from 'react';
import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import Modal from '../common/Modal';
import styles from './Search.module.css';

export default function Search() {
  const { boards, lists, cards } = useAppState();
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 50);
  }, []);

  function close() {
    dispatch({ type: ACTIONS.TOGGLE_SEARCH });
  }

  const results = query.trim().length >= 2
    ? Object.values(cards).filter(card => {
        if (card.archived) return false;
        const q = query.toLowerCase();
        return (
          card.title.toLowerCase().includes(q) ||
          (card.description || '').toLowerCase().includes(q)
        );
      }).slice(0, 20)
    : [];

  function openCard(cardId) {
    const card = cards[cardId];
    if (!card) return;
    dispatch({ type: ACTIONS.SET_CURRENT_BOARD, payload: { boardId: card.boardId } });
    dispatch({ type: ACTIONS.SET_ACTIVE_CARD, payload: { cardId } });
    close();
  }

  function highlight(text, query) {
    if (!query.trim()) return text;
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase()
        ? <mark key={i} className={styles.highlight}>{part}</mark>
        : part
    );
  }

  return (
    <Modal onClose={close} size="md">
      <div className={styles.container}>
        <div className={styles.inputRow}>
          <span className={styles.searchIcon}>⌕</span>
          <input
            ref={inputRef}
            className={styles.input}
            placeholder="Search across all boards..."
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
          {query && (
            <button className={styles.clearBtn} onClick={() => setQuery('')}>✕</button>
          )}
        </div>

        {query.trim().length >= 2 && (
          <div className={styles.results}>
            {results.length === 0 ? (
              <p className={styles.empty}>No cards found for "{query}"</p>
            ) : (
              <>
                <p className={styles.resultCount}>{results.length} result{results.length !== 1 ? 's' : ''}</p>
                {results.map(card => {
                  const list = lists[card.listId];
                  const board = boards[card.boardId];
                  const descSnippet = card.description
                    ? card.description.replace(/[#*`_\[\]]/g, '').slice(0, 100)
                    : null;

                  return (
                    <button
                      key={card.id}
                      className={styles.result}
                      onClick={() => openCard(card.id)}
                    >
                      <div className={styles.resultBoardBadge} style={{ background: board?.background ?? 'var(--surface)' }}>
                        <span>{board?.title?.slice(0, 2).toUpperCase() ?? '??'}</span>
                      </div>
                      <div className={styles.resultContent}>
                        <p className={styles.resultTitle}>{highlight(card.title, query)}</p>
                        <p className={styles.resultMeta}>
                          {board?.title} · {list?.title}
                        </p>
                        {descSnippet && (
                          <p className={styles.resultDesc}>{highlight(descSnippet, query)}</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </>
            )}
          </div>
        )}

        {query.trim().length < 2 && (
          <p className={styles.hint}>Type at least 2 characters to search card titles and descriptions</p>
        )}
      </div>
    </Modal>
  );
}
