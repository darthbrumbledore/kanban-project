import { useState, useRef } from 'react';
import { useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { generateId } from '../../utils/id';
import styles from './Checklist.module.css';

export default function Checklist({ cardId, checklist }) {
  const dispatch = useDispatch();
  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState(checklist.title);
  const [newItemText, setNewItemText] = useState('');
  const [addingItem, setAddingItem] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [editingItemText, setEditingItemText] = useState('');
  const newItemRef = useRef(null);

  const total = checklist.items.length;
  const done = checklist.items.filter(i => i.completed).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  function saveTitle() {
    if (titleVal.trim()) {
      dispatch({ type: ACTIONS.UPDATE_CHECKLIST_TITLE, payload: { cardId, checklistId: checklist.id, title: titleVal.trim() } });
    } else {
      setTitleVal(checklist.title);
    }
    setEditingTitle(false);
  }

  function toggleItem(itemId, completed) {
    dispatch({
      type: ACTIONS.UPDATE_CHECKLIST_ITEM,
      payload: { cardId, checklistId: checklist.id, itemId, updates: { completed } },
    });
  }

  function deleteItem(itemId) {
    dispatch({ type: ACTIONS.DELETE_CHECKLIST_ITEM, payload: { cardId, checklistId: checklist.id, itemId } });
  }

  function addItem() {
    const text = newItemText.trim();
    if (!text) return;
    dispatch({
      type: ACTIONS.ADD_CHECKLIST_ITEM,
      payload: {
        cardId,
        checklistId: checklist.id,
        item: { id: generateId(), text, completed: false },
      },
    });
    setNewItemText('');
    newItemRef.current?.focus();
  }

  function startEditItem(item) {
    setEditingItemId(item.id);
    setEditingItemText(item.text);
  }

  function saveEditItem() {
    const text = editingItemText.trim();
    if (text && editingItemId) {
      dispatch({
        type: ACTIONS.UPDATE_CHECKLIST_ITEM,
        payload: { cardId, checklistId: checklist.id, itemId: editingItemId, updates: { text } },
      });
    }
    setEditingItemId(null);
  }

  function deleteChecklist() {
    if (window.confirm(`Delete checklist "${checklist.title}"?`)) {
      dispatch({ type: ACTIONS.DELETE_CHECKLIST, payload: { cardId, checklistId: checklist.id } });
    }
  }

  return (
    <div className={styles.checklist}>
      <div className={styles.header}>
        <span className={styles.icon}>☑</span>
        {editingTitle ? (
          <input
            className={styles.titleInput}
            value={titleVal}
            onChange={e => setTitleVal(e.target.value)}
            onBlur={saveTitle}
            onKeyDown={e => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') { setTitleVal(checklist.title); setEditingTitle(false); } }}
            autoFocus
          />
        ) : (
          <span className={styles.title} onClick={() => setEditingTitle(true)}>{checklist.title}</span>
        )}
        <button className={styles.deleteBtn} onClick={deleteChecklist} title="Delete checklist">✕</button>
      </div>

      <div className={styles.progressRow}>
        <span className={styles.pct}>{pct}%</span>
        <div className={styles.track}>
          <div
            className={`${styles.bar} ${pct === 100 ? styles.complete : ''}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className={styles.count}>{done}/{total}</span>
      </div>

      <div className={styles.items}>
        {checklist.items.map(item => (
          <div key={item.id} className={`${styles.item} ${item.completed ? styles.itemDone : ''}`}>
            <input
              type="checkbox"
              checked={item.completed}
              onChange={e => toggleItem(item.id, e.target.checked)}
              className={styles.checkbox}
            />
            {editingItemId === item.id ? (
              <input
                className={styles.itemEdit}
                value={editingItemText}
                onChange={e => setEditingItemText(e.target.value)}
                onBlur={saveEditItem}
                onKeyDown={e => { if (e.key === 'Enter') saveEditItem(); if (e.key === 'Escape') setEditingItemId(null); }}
                autoFocus
              />
            ) : (
              <span className={styles.itemText} onDoubleClick={() => startEditItem(item)}>
                {item.text}
              </span>
            )}
            <button className={styles.itemDelete} onClick={() => deleteItem(item.id)} title="Delete item">✕</button>
          </div>
        ))}
      </div>

      {addingItem ? (
        <div className={styles.addForm}>
          <input
            ref={newItemRef}
            className={styles.addInput}
            placeholder="Item text..."
            value={newItemText}
            onChange={e => setNewItemText(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') addItem();
              if (e.key === 'Escape') { setAddingItem(false); setNewItemText(''); }
            }}
            autoFocus
          />
          <div className={styles.addActions}>
            <button className={styles.addBtn} onClick={addItem}>Add</button>
            <button className={styles.cancelBtn} onClick={() => { setAddingItem(false); setNewItemText(''); }}>Cancel</button>
          </div>
        </div>
      ) : (
        <button className={styles.addItemTrigger} onClick={() => setAddingItem(true)}>
          + Add an item
        </button>
      )}
    </div>
  );
}
