// Two-step confirmation for delete and switch-off buttons.
//
// window.confirm() is not used on purpose: some browsers, and embedded or
// sandboxed views, block native dialogs and return "cancel" without showing
// anything, so the button appears to do nothing. Plain buttons always work.

const buttonStyle = {
  padding: '4px 10px',
  borderRadius: 4,
  border: '1px solid #ccc',
  background: '#fff',
  cursor: 'pointer',
  fontSize: 12,
};

export default function InlineConfirm({ question, confirmLabel = 'Yes', onConfirm, onCancel, danger = true }) {
  return (
    <span style={{ display: 'inline-flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
      <span style={{ fontSize: 12 }}>{question}</span>
      <button
        type="button"
        onClick={onConfirm}
        style={{ ...buttonStyle, color: danger ? '#c62828' : '#333', borderColor: danger ? '#c62828' : '#ccc' }}
      >
        {confirmLabel}
      </button>
      <button type="button" onClick={onCancel} style={buttonStyle}>
        Cancel
      </button>
    </span>
  );
}
