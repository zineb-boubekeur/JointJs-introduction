interface Props {
  onDragStart: (type: string) => (e: React.DragEvent) => void;
}

const COLOR = "#0f6e56";
const ICON_SIZE = 60;

const icons: { type: string; label: string; svg: React.ReactNode }[] = [
  {
    type: "generateur",
    label: "Gen",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <circle cx="30" cy="30" r="24" fill="none" stroke={COLOR} strokeWidth="2"/>
        <path d="M18 30 Q24 18 30 30 Q36 42 42 30" fill="none" stroke={COLOR} strokeWidth="2"/>
      </svg>
    ),
  },
    {
    type: "charge",
    label: "Charge",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <polygon points="30,8 56,52 4,52" fill="none" stroke={COLOR} strokeWidth="2"/>
      </svg>
    ),
  },
    {
    type: "bus",
    label: "BusH",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <line x1="4" y1="30" x2="16" y2="30" stroke={COLOR} strokeWidth="2"/>
        <rect x="16" y="22" width="28" height="16" fill="none" stroke={COLOR} strokeWidth="2"/>
        <line x1="44" y1="30" x2="56" y2="30" stroke={COLOR} strokeWidth="2"/>
      </svg>
    ),
  },
    {
    type: "line",
    label: "Ligne",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <line x1="4" y1="50" x2="20" y2="50" stroke={COLOR} strokeWidth="2"/>
        <line x1="20" y1="50" x2="20" y2="20" stroke={COLOR} strokeWidth="2"/>
        <line x1="20" y1="20" x2="56" y2="20" stroke={COLOR} strokeWidth="2"/>
      </svg>
    ),
  },
  {
    type: "slack",
    label: "Slack",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <rect x="6" y="8" width="48" height="44" fill="none" stroke={COLOR} strokeWidth="2"/>
        <line x1="6" y1="22" x2="54" y2="22" stroke={COLOR} strokeWidth="1.5"/>
        <line x1="6" y1="36" x2="54" y2="36" stroke={COLOR} strokeWidth="1.5"/>
        <line x1="22" y1="8" x2="22" y2="52" stroke={COLOR} strokeWidth="1.5"/>
        <line x1="38" y1="8" x2="38" y2="52" stroke={COLOR} strokeWidth="1.5"/>
      </svg>
    ),
  },
  {
    type: "transfo",
    label: "Transfo",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <ellipse cx="30" cy="22" rx="18" ry="11" fill="none" stroke={COLOR} strokeWidth="2"/>
        <ellipse cx="30" cy="38" rx="18" ry="11" fill="none" stroke={COLOR} strokeWidth="2"/>
      </svg>
    ),
  },

  {
    type: "busV",
    label: "BusV",
    svg: (
      <svg viewBox="0 0 60 60" width={ICON_SIZE} height={ICON_SIZE}>
        <line x1="30" y1="4" x2="30" y2="16" stroke={COLOR} strokeWidth="2"/>
        <rect x="22" y="16" width="16" height="28" fill="none" stroke={COLOR} strokeWidth="2"/>
        <line x1="30" y1="44" x2="30" y2="56" stroke={COLOR} strokeWidth="2"/>
      </svg>
    ),
  },


];

export function Toolbar({ onDragStart }: Props) {
  return (
    <div style={{
      display: "flex", flexDirection: "column",
      background: "white", borderRight: "1px solid #eee",
      padding: "8px 0",
    }}>
      {icons.map(({ type, label, svg }) => (
        <div
          key={type}
          draggable
          onDragStart={onDragStart(type)}
          style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            padding: "10px 14px", cursor: "grab",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          {svg}
          <span style={{ fontSize: 11, color: COLOR, marginTop: 4 }}>{label}</span>
        </div>
      ))}
    </div>
  );
}