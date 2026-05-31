import { useState, useRef } from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { generateId } from '../../utils/id';
import Card from '../Card/Card';
import styles from './Column.module.css';

export default function Column({ listId, provided, isDragging, filteredCardIds }) {
  const { lists, cards } = useAppState();
  const dispatch = useDispatch();
  const list = lists[listId];

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(list?.title ?? '');
  const [addingCard, setAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const addInputRef = useRef(null);

  if (!list) return null;

  const visibleCardIds = list.cardIds.filter(id => {
    const card = cards[id];
    if (!card || card.archived) return false;
    if (filteredCardIds && !filteredCardIds.has(id)) return false;
    return true;
  });

  function saveTitle() {
    const t = titleVal.trim();
    if (t && t !== list.title) {
      dispatch({ type: ACTIONS.UPDATE_LIST, payload: { listId, updates: { title: t } } });
    } else {
      setTitleVal(list.title);
    }
    setEditingTitle(false);
  }

  function toggleCollapse() {
    dispatch({ type: ACTIONS.TOGGLE_LIST_COLLAPSED, payload: { listId } });
  }

  function deleteList() {
    if (window.confirm(`Delete list "${list.title}" and all its cards?`)) {
      dispatch({ type: ACTIONS.DELETE_LIST, payload: { listId } });
    }
  }

  function startAddCard() {
    setAddingCard(true);
    setTimeout(() => addInputRef.current?.focus(), 0);
  }

  function submitCard() {
    const t = newCardTitle.trim();
    if (!t) { cancelAdd(); return; }
    dispatch({
      type: ACTIONS.ADD_CARD,
      payload: {
        card: {
          id: generateId(),
          listId,
          boardId: list.boardId,
          title: t,
          description: '',
          dueDate: null,
          priority: null,
          labelIds: [],
          checklists: [],
          comments: [],
          archived: false,
          createdAt: new Date().toISOString(),
        },
      },
    });
    setNewCardTitle('');
    addInputRef.current?.focus();
  }

  function cancelAdd() {
    setAddingCard(false);
    setNewCardTitle('');
  }

  if (list.collapsed) {
    return (
      <div
        ref={provided.innerRef}
        {...provided.draggableProps}
        className={styles.collapsed}
      >
        <div className={styles.collapsedHandle} {...provided.dragHandleProps}>
          <span className={styles.collapsedTitle}>{list.title}</span>
          <span className={styles.collapsedCount}>{visibleCardIds.length}</span>
        </div>
        <button className={styles.expandBtn} onClick={toggleCollapse} title="Expand list">↔</button>
      </div>
    );
  }

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      className={`${styles.column} ${isDragging ? styles.dragging : ''}`}
    >
      <div className={styles.header} {...provided.dragHandleProps}>
        {editingTitle ? (
          <input
            className={styles.titleInput}
            value={titleVal}
            onChange={e => setTitleVal(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={e => {
              if (e.key === 'Enter') saveTitle();
              if (e.key === 'Escape') { setTitleVal(list.title); setEditingTitle(false); }
            }}
            autoFocus
          />
        ) : (
          <button
            className={styles.titleBtn}
            onClick={() => setEditingTitle(true)}
            title="Click to rename"
          >
            {list.title}
          </button>
        )}
        <span className={styles.count}>{visibleCardIds.length}</span>
        <div className={styles.headerActions}>
          <button className={styles.iconBtn} onClick={toggleCollapse} title="Collapse list">⟨⟩</button>
          <button className={styles.iconBtn} onClick={deleteList} title="Delete list">✕</button>
        </div>
      </div>

      <Droppable droppableId={listId} type="CARD">
        {(droppable, snapshot) => (
          <div
            ref={droppable.innerRef}
            {...droppable.droppableProps}
            className={`${styles.cardsArea} ${snapshot.isDraggingOver ? styles.draggingOver : ''}`}
          >
            {visibleCardIds.map((cardId, index) => (
              <Draggable key={cardId} draggableId={cardId} index={index}>
                {(cardProvided, cardSnapshot) => (
                  <Card
                    cardId={cardId}
                    provided={cardProvided}
                    isDragging={cardSnapshot.isDragging}
                  />
                )}
              </Draggable>
            ))}
            {droppable.placeholder}

            {visibleCardIds.length === 0 && !snapshot.isDraggingOver && (
              <div className={styles.emptySlot} />
            )}
          </div>
        )}
      </Droppable>

      <div className={styles.footer}>
        {addingCard ? (
          <div className={styles.addForm}>
            <textarea
              ref={addInputRef}
              className={styles.addInput}
              placeholder="Card title..."
              value={newCardTitle}
              onChange={e => setNewCardTitle(e.target.value)}
              rows={2}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitCard(); }
                if (e.key === 'Escape') cancelAdd();
              }}
            />
            <div className={styles.addActions}>
              <button className={styles.addBtn} onClick={submitCard}>Add card</button>
              <button className={styles.cancelBtn} onClick={cancelAdd}>✕</button>
            </div>
          </div>
        ) : (
          <button className={styles.addCardTrigger} onClick={startAddCard}>
            + Add a card
          </button>
        )}
      </div>
    </div>
  );
}
