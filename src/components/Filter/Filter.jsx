import { useAppState, useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import styles from './Filter.module.css';

const DUE_OPTIONS = [
  { value: 'overdue', label: 'Overdue' },
  { value: 'due-soon', label: 'Due Soon' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'none', label: 'No Date' },
];

const PRIORITY_OPTIONS = [
  { value: 'critical', label: 'Critical', color: 'var(--priority-critical)' },
  { value: 'high', label: 'High', color: 'var(--priority-high)' },
  { value: 'medium', label: 'Medium', color: 'var(--priority-medium)' },
  { value: 'low', label: 'Low', color: 'var(--priority-low)' },
];

export default function Filter({ onClose }) {
  const { labels, ui } = useAppState();
  const dispatch = useDispatch();
  const { filters } = ui;

  const activeCount =
    filters.labels.length + filters.priority.length + filters.dueDateStatus.length;

  function toggleFilter(key, value) {
    const current = filters[key];
    const updated = current.includes(value)
      ? current.filter(v => v !== value)
      : [...current, value];
    dispatch({ type: ACTIONS.SET_FILTERS, payload: { [key]: updated } });
  }

  function clear() {
    dispatch({ type: ACTIONS.CLEAR_FILTERS });
  }

  return (
    <div className={styles.panel}>
      <div className={styles.panelHeader}>
        <span className={styles.panelTitle}>
          Filter cards {activeCount > 0 && <span className={styles.badge}>{activeCount}</span>}
        </span>
        <div className={styles.headerRight}>
          {activeCount > 0 && (
            <button className={styles.clearBtn} onClick={clear}>Clear all</button>
          )}
          <button className={styles.closeBtn} onClick={onClose}>✕</button>
        </div>
      </div>

      <div className={styles.sections}>
        <div className={styles.section}>
          <h5 className={styles.sectionTitle}>Priority</h5>
          <div className={styles.chips}>
            {PRIORITY_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`${styles.chip} ${filters.priority.includes(opt.value) ? styles.chipActive : ''}`}
                style={filters.priority.includes(opt.value) ? { borderColor: opt.color, color: opt.color, background: `${opt.color}18` } : {}}
                onClick={() => toggleFilter('priority', opt.value)}
              >
                <span style={{ color: opt.color }}>●</span> {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.section}>
          <h5 className={styles.sectionTitle}>Due Date</h5>
          <div className={styles.chips}>
            {DUE_OPTIONS.map(opt => (
              <button
                key={opt.value}
                className={`${styles.chip} ${filters.dueDateStatus.includes(opt.value) ? styles.chipActive : ''}`}
                onClick={() => toggleFilter('dueDateStatus', opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {Object.keys(labels).length > 0 && (
          <div className={styles.section}>
            <h5 className={styles.sectionTitle}>Labels</h5>
            <div className={styles.chips}>
              {Object.values(labels).map(label => (
                <button
                  key={label.id}
                  className={`${styles.chip} ${filters.labels.includes(label.id) ? styles.chipActive : ''}`}
                  style={filters.labels.includes(label.id) ? { borderColor: label.color, background: `${label.color}20` } : {}}
                  onClick={() => toggleFilter('labels', label.id)}
                >
                  <span
                    className={styles.labelDot}
                    style={{ background: label.color }}
                  />
                  {label.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
