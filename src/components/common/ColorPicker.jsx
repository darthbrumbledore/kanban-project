import styles from './ColorPicker.module.css';

const PRESET_COLORS = [
  '#e05252', '#e69d3d', '#e6b93d', '#4caf7d',
  '#3182ce', '#5b8dee', '#805ad5', '#d53f8c',
  '#2c7a7b', '#38a169', '#c47a20', '#4a5568',
];

export function LabelColorPicker({ value, onChange }) {
  return (
    <div className={styles.grid}>
      {PRESET_COLORS.map(color => (
        <button
          key={color}
          className={`${styles.swatch} ${value === color ? styles.selected : ''}`}
          style={{ background: color }}
          onClick={() => onChange(color)}
          type="button"
          title={color}
        />
      ))}
      <div className={styles.customRow}>
        <input
          type="color"
          value={value || '#5b8dee'}
          onChange={e => onChange(e.target.value)}
          className={styles.colorInput}
          title="Custom color"
        />
        <span className={styles.customLabel}>Custom</span>
      </div>
    </div>
  );
}

export const BOARD_BACKGROUNDS = [
  { id: 'navy', value: 'linear-gradient(135deg, #1a2744 0%, #1e3a5f 50%, #2a4a7a 100%)' },
  { id: 'forest', value: 'linear-gradient(135deg, #1a3a2f 0%, #1e4a38 50%, #2d6a4f 100%)' },
  { id: 'purple', value: 'linear-gradient(135deg, #2c1654 0%, #3d2175 50%, #4a235a 100%)' },
  { id: 'dusk', value: 'linear-gradient(135deg, #3d1a1a 0%, #5a2525 50%, #6b2525 100%)' },
  { id: 'teal', value: 'linear-gradient(135deg, #1a3344 0%, #1e4455 50%, #2a5a6a 100%)' },
  { id: 'charcoal', value: 'linear-gradient(135deg, #1a1d24 0%, #252937 100%)' },
  { id: 'midnight', value: 'linear-gradient(135deg, #0d1117 0%, #1a1d2e 100%)' },
  { id: 'slate', value: 'linear-gradient(135deg, #1e2130 0%, #2c3040 100%)' },
  { id: 'olive', value: 'linear-gradient(135deg, #2d2d1a 0%, #3d3d20 50%, #4a4a2a 100%)' },
  { id: 'indigo', value: 'linear-gradient(135deg, #1a1a3a 0%, #252550 50%, #2d2d6a 100%)' },
];

export function BoardBackgroundPicker({ value, onChange }) {
  return (
    <div className={styles.bgGrid}>
      {BOARD_BACKGROUNDS.map(bg => (
        <button
          key={bg.id}
          className={`${styles.bgSwatch} ${value === bg.value ? styles.selected : ''}`}
          style={{ background: bg.value }}
          onClick={() => onChange(bg.value)}
          type="button"
        />
      ))}
    </div>
  );
}
