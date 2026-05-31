import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { getDueDateStatus, formatDateShort } from '../../utils/dateUtils';
import styles from './Card.module.css';

const PRIORITY_LABELS = { low: 'Low', medium: 'Med', high: 'High', critical: 'Critical' };

export default function Card({ cardId, provided, isDragging }) {
  const { cards, labels } = useAppState();
  const dispatch = useDispatch();
  const card = cards[cardId];
  if (!card || card.archived) return null;

  const dueDateStatus = getDueDateStatus(card.dueDate);
  const cardLabels = (card.labelIds || []).map(id => labels[id]).filter(Boolean);

  const totalItems = card.checklists.reduce((s, cl) => s + cl.items.length, 0);
  const doneItems = card.checklists.reduce((s, cl) => s + cl.items.filter(i => i.completed).length, 0);
  const hasChecklist = totalItems > 0;

  function openCard(e) {
    e.stopPropagation();
    dispatch({ type: ACTIONS.SET_ACTIVE_CARD, payload: { cardId } });
  }

  return (
    <div
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
      className={`${styles.card} ${isDragging ? styles.dragging : ''}`}
      onClick={openCard}
    >
      {cardLabels.length > 0 && (
        <div className={styles.labels}>
          {cardLabels.map(label => (
            <span
              key={label.id}
              className={styles.label}
              style={{ background: label.color }}
              title={label.name}
            >
              {label.name}
            </span>
          ))}
        </div>
      )}

      <p className={styles.title}>{card.title}</p>

      <div className={styles.meta}>
        {card.priority && (
          <span
            className={styles.priority}
            data-priority={card.priority}
            title={`Priority: ${PRIORITY_LABELS[card.priority]}`}
          >
            {PRIORITY_LABELS[card.priority]}
          </span>
        )}

        {card.dueDate && (
          <span
            className={styles.dueDate}
            data-status={dueDateStatus}
            title={dueDateStatus === 'overdue' ? 'Overdue!' : 'Due date'}
          >
            {dueDateStatus === 'overdue' && <span className={styles.overdueIcon}>!</span>}
            {formatDateShort(card.dueDate)}
          </span>
        )}

        {hasChecklist && (
          <span
            className={`${styles.checklist} ${doneItems === totalItems ? styles.checklistDone : ''}`}
            title={`${doneItems}/${totalItems} tasks complete`}
          >
            ✓ {doneItems}/{totalItems}
          </span>
        )}

        {card.description && (
          <span className={styles.hasDesc} title="Has description">≡</span>
        )}
      </div>
    </div>
  );
}
