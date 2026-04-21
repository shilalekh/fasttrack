import type { Protocol } from '../types';
import { PROTOCOLS, PROTOCOL_LABELS } from '../types';

interface Props {
  selected: Protocol;
  disabled: boolean;
  onChange: (p: Protocol) => void;
}

export default function ProtocolSelector({ selected, disabled, onChange }: Props) {
  return (
    <>
      <div className="section-label">Fasting Protocol</div>
      <div className="protocols">
        {PROTOCOLS.map(p => (
          <button
            key={p}
            className={`protocol-chip${selected === p ? ' active' : ''}`}
            onClick={() => !disabled && onChange(p)}
            disabled={disabled}
          >
            {PROTOCOL_LABELS[p].label}
            <span className="sub">{PROTOCOL_LABELS[p].sub}</span>
          </button>
        ))}
      </div>
    </>
  );
}
