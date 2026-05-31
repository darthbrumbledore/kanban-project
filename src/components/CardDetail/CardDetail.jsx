import { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { generateId } from '../../utils/id';
import { formatDate, toInputDateValue, fromInputDateValue, getDueDateStatus } from '../../utils/dateUtils';
import { LabelColorPicker } from '../common/ColorPicker';
import Modal from '../common/Modal';
import Checklist from './Checklist';
import Comments from './Comments';
import styles from './CardDetail.module.css';

marked.setOptions({ breaks: true, gfm: true });

const PRIORITIES = [
  { value: null, label: 'None' },
  { value: 'low', label: 'Low', color: 'var(--priority-low)' },
  { value: 'medium', label: 'Medium', color: 'var(--priority-medium)' },
  { value: 'high', label: 'High', color: 'var(--priority-high)' },
  { value: 'critical', label: 'Critical', color: 'var(--priority-critical)' },
];

export default function CardDetail() {
  const { cards, labels, lists, ui } = useAppState();
  const dispatch = useDispatch();
  const cardId = ui.activeCardId;
  const card = cards[cardId];

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleVal, setTitleVal] = useState('');
  const [descVal, setDescVal] = useState('');
  const [descPreview, setDescPreview] = useState(false);
  const [showLabelPanel, setShowLabelPanel] = useState(false);
  const [showNewLabel, setShowNewLabel] = useState(false);
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelColor, setNewLabelColor] = useState('#5b8dee');
  const [showPriorityPanel, setShowPriorityPanel] = useState(false);
  const [showListPicker, setShowListPicker] = useState(false);
  const titleRef = useRef(null);

  useEffect(() => {
    if (card) {
      setTitleVal(card.title);
      setDescVal(card.description || '');
      setEditingTitle(false);
      setDescPreview(false);
    }
  }, [cardId]);

  if (!card) return null;

  const list = lists[card.listId];
  const boardLists = Object.values(lists).filter(l => l.boardId === card.boardId);
  const cardLabelIds = card.labelIds || [];
  const allLabels = Object.values(labels);
  const dueDateStatus = getDueDateStatus(card.dueDate);

  function close() {
    dispatch({ type: ACTIONS.CLOSE_CARD });
  }

  function saveTitle() {
    const t = titleVal.trim();
    if (t && t !== card.title) {
      dispatch({ type: ACTIONS.UPDATE_CARD, payload: { cardId, updates: { title: t } } });
    } else {
      setTitleVal(card.title);
    }
    setEditingTitle(false);
  }

  function saveDesc() {
    dispatch({ type: ACTIONS.UPDATE_CARD, payload: { cardId, updates: { description: descVal } } });
  }

  function toggleLabel(labelId) {
    const current = cardLabelIds;
    const updated = current.includes(labelId)
      ? current.filter(id => id !== labelId)
      : [...current, labelId];
    dispatch({ type: ACTIONS.UPDATE_CARD, payload: { cardId, updates: { labelIds: updated } } });
  }

  function createLabel() {
    const name = newLabelName.trim() || 'Label';
    const label = { id: generateId(), name, color: newLabelColor };
    dispatch({ type: ACTIONS.CREATE_LABEL, payload: { label } });
    toggleLabel(label.id);
    setNewLabelName('');
    setNewLabelColor('#5b8dee');
    setShowNewLabel(false);
  }

  function setDueDate(value) {
    dispatch({
      type: ACTIONS.UPDATE_CARD,
      payload: { cardId, updates: { dueDate: value ? fromInputDateValue(value) : null } },
    });
  }

  function setPriority(priority) {
    dispatch({ type: ACTIONS.UPDATE_CARD, payload: { cardId, updates: { priority } } });
    setShowPriorityPanel(false);
  }

  function moveToList(listId) {
    if (listId === card.listId) { setShowListPicker(false); return; }
    const source = { droppableId: card.listId, index: lists[card.listId].cardIds.indexOf(cardId) };
    const dest = { droppableId: listId, index: lists[listId].cardIds.length };
    dispatch({ type: ACTIONS.MOVE_CARD, payload: { cardId, source, destination: dest } });
    setShowListPicker(false);
  }

  function archiveCard() {
    if (window.confirm('Archive this card?')) {
      dispatch({ type: ACTIONS.ARCHIVE_CARD, payload: { cardId } });
      close();
    }
  }

  function deleteCard() {
    if (window.confirm('Permanently delete this card?')) {
      dispatch({ type: ACTIONS.DELETE_CARD, payload: { cardId } });
      close();
    }
  }

  function addChecklist() {
    dispatch({
      type: ACTIONS.ADD_CHECKLIST,
      payload: {
        cardId,
        checklist: { id: generateId(), title: 'Checklist', items: [] },
      },
    });
  }

  const priorityInfo = PRIORITIES.find(p => p.value === card.priority);

  return (
    <Modal onClose={close} size="lg">
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          {editingTitle ? (
            <textarea
              ref={titleRef}
              className={styles.titleInput}
              value={titleVal}
              onChange={e => setTitleVal(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveTitle(); }
                if (e.key === 'Escape') { setTitleVal(card.title); setEditingTitle(false); }
              }}
              autoFocus
              rows={2}
            />
          ) : (
            <h2 className={styles.title} onClick={() => setEditingTitle(true)}>
              {card.title}
            </h2>
          )}
          <button className={styles.closeBtn} onClick={close} title="Close">✕</button>
        </div>

        <div className={styles.listLine}>
          <span className={styles.listLineLabel}>in list</span>
          <button
            className={styles.listName}
            onClick={() => setShowListPicker(!showListPicker)}
          >
            {list?.title ?? 'Unknown'} ▾
          </button>
          {showListPicker && (
            <div className={styles.listPickerPanel}>
              {boardLists.map(l => (
                <button
                  key={l.id}
                  className={`${styles.listOption} ${l.id === card.listId ? styles.listOptionActive : ''}`}
                  onClick={() => moveToList(l.id)}
                >
                  {l.title}
                  {l.id === card.listId && <span className={styles.checkMark}>✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className={styles.body}>
          <div className={styles.main}>
            {/* Labels */}
            {cardLabelIds.length > 0 && (
              <div className={styles.section}>
                <h4 className={styles.sectionLabel}>Labels</h4>
                <div className={styles.labelChips}>
                  {cardLabelIds.map(lid => {
                    const lbl = labels[lid];
                    if (!lbl) return null;
                    return (
                      <span
                        key={lid}
                        className={styles.labelChip}
                        style={{ background: lbl.color }}
                        onClick={() => toggleLabel(lid)}
                        title="Click to remove"
                      >
                        {lbl.name} ✕
                      </span>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Due date + Priority row */}
            <div className={styles.metaRow}>
              <div className={styles.metaField}>
                <h4 className={styles.sectionLabel}>Due Date</h4>
                <input
                  type="date"
                  className={`${styles.dateInput} ${card.dueDate && dueDateStatus === 'overdue' ? styles.dateOverdue : ''}`}
                  value={toInputDateValue(card.dueDate)}
                  onChange={e => setDueDate(e.target.value)}
                />
                {card.dueDate && (
                  <button className={styles.clearDate} onClick={() => setDueDate(null)} title="Clear date">✕</button>
                )}
              </div>

              <div className={styles.metaField}>
                <h4 className={styles.sectionLabel}>Priority</h4>
                <div className={styles.priorityWrapper}>
                  <button
                    className={styles.priorityBtn}
                    style={card.priority ? { borderColor: priorityInfo?.color, color: priorityInfo?.color } : {}}
                    onClick={() => setShowPriorityPanel(!showPriorityPanel)}
                  >
                    {card.priority ? (
                      <span style={{ color: priorityInfo?.color }}>● {priorityInfo?.label}</span>
                    ) : (
                      <span>Set priority</span>
                    )}
                    {' '}▾
                  </button>
                  {showPriorityPanel && (
                    <div className={styles.panel}>
                      {PRIORITIES.map(p => (
                        <button
                          key={p.value ?? 'none'}
                          className={`${styles.panelOption} ${card.priority === p.value ? styles.panelOptionActive : ''}`}
                          onClick={() => setPriority(p.value)}
                        >
                          {p.color && <span style={{ color: p.color }}>●</span>} {p.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description */}
            <div className={styles.section}>
              <div className={styles.descHeader}>
                <h4 className={styles.sectionLabel}>Description</h4>
                <div className={styles.descToggle}>
                  <button
                    className={`${styles.toggleBtn} ${!descPreview ? styles.toggleActive : ''}`}
                    onClick={() => setDescPreview(false)}
                  >
                    Edit
                  </button>
                  <button
                    className={`${styles.toggleBtn} ${descPreview ? styles.toggleActive : ''}`}
                    onClick={() => { saveDesc(); setDescPreview(true); }}
                  >
                    Preview
                  </button>
                </div>
              </div>
              {descPreview ? (
                <div
                  className={`${styles.descPreview} markdown-body`}
                  dangerouslySetInnerHTML={{ __html: marked.parse(descVal || '_No description._') }}
                />
              ) : (
                <textarea
                  className={styles.descTextarea}
                  value={descVal}
                  onChange={e => setDescVal(e.target.value)}
                  onBlur={saveDesc}
                  placeholder="Add a description... (Markdown supported)"
                  rows={5}
                />
              )}
            </div>

            {/* Checklists */}
            {card.checklists.length > 0 && (
              <div className={styles.section}>
                {card.checklists.map(cl => (
                  <Checklist key={cl.id} cardId={cardId} checklist={cl} />
                ))}
              </div>
            )}

            {/* Comments */}
            <div className={styles.section}>
              <Comments cardId={cardId} comments={card.comments} />
            </div>
          </div>

          {/* Sidebar */}
          <div className={styles.sidebar}>
            <div className={styles.sideSection}>
              <h5 className={styles.sideHeading}>Add to card</h5>
              <button
                className={styles.sideBtn}
                onClick={() => setShowLabelPanel(!showLabelPanel)}
              >
                🏷 Labels
              </button>
              <button className={styles.sideBtn} onClick={addChecklist}>
                ☑ Checklist
              </button>
            </div>

            {showLabelPanel && (
              <div className={styles.labelPanel}>
                <h5 className={styles.sidePanelHeading}>Labels</h5>
                <div className={styles.labelList}>
                  {allLabels.map(lbl => (
                    <label key={lbl.id} className={styles.labelRow}>
                      <input
                        type="checkbox"
                        checked={cardLabelIds.includes(lbl.id)}
                        onChange={() => toggleLabel(lbl.id)}
                        className={styles.labelCheck}
                      />
                      <span
                        className={styles.labelDot}
                        style={{ background: lbl.color }}
                      />
                      <span className={styles.labelName}>{lbl.name}</span>
                    </label>
                  ))}
                </div>

                {showNewLabel ? (
                  <div className={styles.newLabelForm}>
                    <input
                      className={styles.newLabelInput}
                      placeholder="Label name"
                      value={newLabelName}
                      onChange={e => setNewLabelName(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') createLabel(); }}
                      autoFocus
                    />
                    <LabelColorPicker value={newLabelColor} onChange={setNewLabelColor} />
                    <div className={styles.newLabelActions}>
                      <button className={styles.createLabelBtn} onClick={createLabel}>Create</button>
                      <button className={styles.cancelBtn} onClick={() => setShowNewLabel(false)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button
                    className={styles.newLabelTrigger}
                    onClick={() => setShowNewLabel(true)}
                  >
                    + Create label
                  </button>
                )}
              </div>
            )}

            <div className={styles.sideSection}>
              <h5 className={styles.sideHeading}>Actions</h5>
              <button className={styles.sideBtnDanger} onClick={archiveCard}>
                📦 Archive
              </button>
              <button className={styles.sideBtnDanger} onClick={deleteCard}>
                🗑 Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
}
