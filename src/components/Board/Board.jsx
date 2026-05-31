import { useState, useMemo } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { generateId } from '../../utils/id';
import { getDueDateStatus } from '../../utils/dateUtils';
import Column from '../Column/Column';
import Filter from '../Filter/Filter';
import styles from './Board.module.css';

export default function Board() {
  const { boards, lists, cards, labels, ui } = useAppState();
  const dispatch = useDispatch();
  const board = boards[ui.currentBoardId];

  const [showFilter, setShowFilter] = useState(false);
  const [addingList, setAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  const activeFilterCount =
    ui.filters.labels.length + ui.filters.priority.length + ui.filters.dueDateStatus.length;

  const filteredCardIds = useMemo(() => {
    if (activeFilterCount === 0) return null;
    const ids = new Set();
    Object.values(cards).forEach(card => {
      if (card.archived) return;
      if (card.boardId !== ui.currentBoardId) return;
      let match = true;

      if (ui.filters.priority.length > 0) {
        match = match && ui.filters.priority.includes(card.priority);
      }

      if (ui.filters.labels.length > 0) {
        match = match && ui.filters.labels.some(lid => card.labelIds?.includes(lid));
      }

      if (ui.filters.dueDateStatus.length > 0) {
        const status = getDueDateStatus(card.dueDate);
        match = match && ui.filters.dueDateStatus.includes(status);
      }

      if (match) ids.add(card.id);
    });
    return ids;
  }, [cards, ui.filters, ui.currentBoardId, activeFilterCount]);

  function onDragEnd(result) {
    const { destination, source, draggableId, type } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;

    if (type === 'LIST') {
      dispatch({
        type: ACTIONS.REORDER_LISTS,
        payload: { boardId: board.id, source, destination },
      });
      return;
    }

    if (type === 'CARD') {
      dispatch({
        type: ACTIONS.MOVE_CARD,
        payload: { cardId: draggableId, source, destination },
      });
    }
  }

  function addList() {
    const t = newListTitle.trim();
    if (!t) return;
    dispatch({
      type: ACTIONS.ADD_LIST,
      payload: {
        list: {
          id: generateId(),
          boardId: board.id,
          title: t,
          collapsed: false,
          cardIds: [],
        },
      },
    });
    setNewListTitle('');
    setAddingList(false);
  }

  if (!board) return null;

  return (
    <div className={styles.boardWrapper} style={{ background: board.background }}>
      <div className={styles.boardHeader}>
        <h2 className={styles.boardTitle}>{board.title}</h2>
        <div className={styles.boardActions}>
          <button
            className={`${styles.filterBtn} ${activeFilterCount > 0 ? styles.filterActive : ''}`}
            onClick={() => setShowFilter(!showFilter)}
          >
            ⚙ Filter
            {activeFilterCount > 0 && (
              <span className={styles.filterBadge}>{activeFilterCount}</span>
            )}
          </button>
        </div>
      </div>

      {showFilter && (
        <div className={styles.filterContainer}>
          <Filter onClose={() => setShowFilter(false)} />
        </div>
      )}

      <DragDropContext onDragEnd={onDragEnd}>
        <Droppable droppableId={board.id} direction="horizontal" type="LIST">
          {(droppable) => (
            <div
              ref={droppable.innerRef}
              {...droppable.droppableProps}
              className={styles.listsContainer}
            >
              {board.listIds.map((listId, index) => (
                <Draggable key={listId} draggableId={listId} index={index}>
                  {(provided, snapshot) => (
                    <Column
                      listId={listId}
                      provided={provided}
                      isDragging={snapshot.isDragging}
                      filteredCardIds={filteredCardIds}
                    />
                  )}
                </Draggable>
              ))}
              {droppable.placeholder}

              <div className={styles.addListArea}>
                {addingList ? (
                  <div className={styles.addListForm}>
                    <input
                      className={styles.addListInput}
                      placeholder="List name..."
                      value={newListTitle}
                      onChange={e => setNewListTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') addList();
                        if (e.key === 'Escape') { setAddingList(false); setNewListTitle(''); }
                      }}
                      autoFocus
                    />
                    <div className={styles.addListActions}>
                      <button className={styles.addListBtn} onClick={addList}>Add list</button>
                      <button className={styles.cancelListBtn} onClick={() => { setAddingList(false); setNewListTitle(''); }}>✕</button>
                    </div>
                  </div>
                ) : (
                  <button
                    className={styles.addListTrigger}
                    onClick={() => setAddingList(true)}
                  >
                    + Add a list
                  </button>
                )}
              </div>
            </div>
          )}
        </Droppable>
      </DragDropContext>
    </div>
  );
}
