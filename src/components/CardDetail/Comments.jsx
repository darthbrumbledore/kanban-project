import { useState } from 'react';
import { useDispatch } from '../../context/AppContext';
import { ACTIONS } from '../../context/actions';
import { generateId } from '../../utils/id';
import { formatDateTime } from '../../utils/dateUtils';
import styles from './Comments.module.css';

export default function Comments({ cardId, comments }) {
  const dispatch = useDispatch();
  const [text, setText] = useState('');

  function submit() {
    const t = text.trim();
    if (!t) return;
    dispatch({
      type: ACTIONS.ADD_COMMENT,
      payload: {
        cardId,
        comment: { id: generateId(), text: t, createdAt: new Date().toISOString() },
      },
    });
    setText('');
  }

  function deleteComment(commentId) {
    dispatch({ type: ACTIONS.DELETE_COMMENT, payload: { cardId, commentId } });
  }

  const sorted = [...comments].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return (
    <div className={styles.comments}>
      <h4 className={styles.heading}>Activity</h4>

      <div className={styles.inputRow}>
        <textarea
          className={styles.textarea}
          placeholder="Add a note..."
          value={text}
          onChange={e => setText(e.target.value)}
          rows={2}
          onKeyDown={e => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
        />
        <button
          className={styles.submitBtn}
          onClick={submit}
          disabled={!text.trim()}
        >
          Save
        </button>
      </div>

      {sorted.length > 0 && (
        <div className={styles.list}>
          {sorted.map(comment => (
            <div key={comment.id} className={styles.comment}>
              <div className={styles.commentHeader}>
                <span className={styles.timestamp}>{formatDateTime(comment.createdAt)}</span>
                <button
                  className={styles.deleteBtn}
                  onClick={() => deleteComment(comment.id)}
                  title="Delete note"
                >
                  ✕
                </button>
              </div>
              <p className={styles.commentText}>{comment.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
