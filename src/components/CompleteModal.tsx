interface Props {
  hours: number;
  onDismiss: () => void;
}

export default function CompleteModal({ hours, onDismiss }: Props) {
  return (
    <div className="modal-overlay show" onClick={onDismiss}>
      <div className="modal-sheet complete-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-handle" />
        <div className="complete-emoji">🎉</div>
        <div className="complete-title">Fast Complete!</div>
        <div className="complete-desc">
          You successfully completed your <strong>{hours}-hour fast</strong>. Your eating window is now open. Great work!
        </div>
        <button className="btn-start" onClick={onDismiss}>Start Eating Window</button>
      </div>
    </div>
  );
}
