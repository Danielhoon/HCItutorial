import { useCallback, useEffect, useRef, useState } from "react";

type Exhibit = {
  id: number;
  title: string;
  shortTitle: string;
  category: string;
  year: string;
  description: string;
  color: string;
  x: number;
  y: number;
};

type ViewMode = "explore" | "focus";
type Preset = "evening" | "daylight" | "archive";

const exhibits: Exhibit[] = [
  {
    id: 1,
    title: "Tide & Timber",
    shortTitle: "Tide & Timber",
    category: "Maritime history",
    year: "1886–1924",
    description:
      "Tools, vessel fragments, and oral histories from the harbor's working waterfront.",
    color: "#df7b55",
    x: -150,
    y: -72,
  },
  {
    id: 2,
    title: "Signals at Sea",
    shortTitle: "Signal Room",
    category: "Communication",
    year: "1902–1968",
    description:
      "A hands-on collection tracing the lights, flags, and radios that connected ships to shore.",
    color: "#e8bd70",
    x: 28,
    y: -105,
  },
  {
    id: 3,
    title: "Harbor After Dark",
    shortTitle: "After Dark",
    category: "Photography",
    year: "1934–Today",
    description:
      "Night photography reveals a changing shoreline and the communities built around it.",
    color: "#7faeb5",
    x: 150,
    y: 20,
  },
  {
    id: 4,
    title: "The Living Estuary",
    shortTitle: "Estuary Lab",
    category: "Ecology",
    year: "Current research",
    description:
      "Live environmental readings and specimens explain the harbor's resilient ecosystem.",
    color: "#8eaa7c",
    x: -45,
    y: 110,
  },
];

const presets: Record<
  Preset,
  { label: string; detail: string; lighting: number; showLabels: boolean }
> = {
  evening: {
    label: "Evening tour",
    detail: "Warm gallery lighting",
    lighting: 62,
    showLabels: true,
  },
  daylight: {
    label: "Daylight",
    detail: "Bright, open viewing",
    lighting: 92,
    showLabels: true,
  },
  archive: {
    label: "Archive study",
    detail: "Low light, fewer labels",
    lighting: 38,
    showLabels: false,
  },
};

function Icon({
  name,
  size = 18,
}: {
  name:
    | "grid"
    | "route"
    | "info"
    | "sound"
    | "mute"
    | "reset"
    | "help"
    | "search"
    | "plus"
    | "minus"
    | "pin"
    | "close"
    | "chevron"
    | "sun"
    | "layers";
  size?: number;
}) {
  const paths: Record<string, React.ReactNode> = {
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    route: (
      <>
        <circle cx="6" cy="18" r="2" />
        <circle cx="18" cy="6" r="2" />
        <path d="M8 18h2a2 2 0 0 0 2-2V8a2 2 0 0 1 2-2h2" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 11v6M12 7.5v.5" />
      </>
    ),
    sound: (
      <>
        <path d="M11 5 6.5 9H3v6h3.5l4.5 4V5Z" />
        <path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7.5 7.5 0 0 1 0 11" />
      </>
    ),
    mute: (
      <>
        <path d="M11 5 6.5 9H3v6h3.5l4.5 4V5Z" />
        <path d="m16 10 5 5m0-5-5 5" />
      </>
    ),
    reset: (
      <>
        <path d="M4 8v-4m0 0h4M4 4l3.2 3.2A7 7 0 1 1 5 14" />
      </>
    ),
    help: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M9.8 9a2.3 2.3 0 1 1 3.1 2.2c-.7.3-.9.8-.9 1.8M12 17h.01" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    pin: (
      <>
        <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    close: <path d="m6 6 12 12M18 6 6 18" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="3.5" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function MuseumCanvas({
  selected,
  onSelect,
  zoom,
  setZoom,
  lighting,
  showLabels,
  viewMode,
}: {
  selected: number;
  onSelect: (id: number) => void;
  zoom: number;
  setZoom: (value: number) => void;
  lighting: number;
  showLabels: boolean;
  viewMode: ViewMode;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const panRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(
    null,
  );
  const pointsRef = useRef<Array<{ id: number; x: number; y: number }>>([]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      setZoom(
        Math.max(70, Math.min(150, zoom + (event.deltaY > 0 ? -5 : 5))),
      );
    };
    canvas.addEventListener("wheel", handleWheel, { passive: false });

    const draw = (time: number) => {
      frame = requestAnimationFrame(draw);
      const ctx = context;
      const light = lighting / 100;
      const scale = zoom / 100;
      const centerX = width / 2 + panRef.current.x;
      const centerY = height / 2 + panRef.current.y + 12;

      ctx.clearRect(0, 0, width, height);
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, `rgb(${Math.round(24 + light * 17)}, ${Math.round(43 + light * 22)}, ${Math.round(47 + light * 25)})`);
      sky.addColorStop(1, `rgb(${Math.round(11 + light * 13)}, ${Math.round(25 + light * 15)}, ${Math.round(28 + light * 18)})`);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.scale(scale, scale * 0.82);

      ctx.strokeStyle = `rgba(177, 211, 210, ${0.05 + light * 0.05})`;
      ctx.lineWidth = 1 / scale;
      for (let x = -600; x < 600; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, -330);
        ctx.lineTo(x, 330);
        ctx.stroke();
      }
      for (let y = -330; y < 330; y += 42) {
        ctx.beginPath();
        ctx.moveTo(-600, y);
        ctx.lineTo(600, y);
        ctx.stroke();
      }

      // Gallery shell and connecting pathways.
      ctx.strokeStyle = "rgba(228, 224, 207, 0.28)";
      ctx.lineWidth = 28;
      ctx.lineCap = "round";
      ctx.beginPath();
      exhibits.forEach((item, index) => {
        if (index === 0) ctx.moveTo(item.x, item.y);
        else ctx.lineTo(item.x, item.y);
      });
      ctx.stroke();
      ctx.strokeStyle = "rgba(231, 225, 204, 0.08)";
      ctx.lineWidth = 52;
      ctx.stroke();

      pointsRef.current = [];
      exhibits.forEach((item, index) => {
        const active = item.id === selected;
        const pulse = active ? 1 + Math.sin(time / 480) * 0.05 : 1;
        const roomW = active ? 138 : 116;
        const roomH = active ? 86 : 72;
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.scale(pulse, pulse);

        ctx.shadowBlur = active ? 35 : 15;
        ctx.shadowColor = active ? item.color : "rgba(0,0,0,.35)";
        ctx.fillStyle = active
          ? `rgba(242, 236, 212, ${0.16 + light * 0.12})`
          : `rgba(202, 218, 207, ${0.07 + light * 0.05})`;
        ctx.strokeStyle = active ? item.color : "rgba(222, 225, 206, .26)";
        ctx.lineWidth = active ? 2.4 : 1.2;
        ctx.beginPath();
        ctx.roundRect(-roomW / 2, -roomH / 2, roomW, roomH, 8);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = item.color;
        ctx.beginPath();
        ctx.arc(0, 0, active ? 9 : 6, 0, Math.PI * 2);
        ctx.fill();
        if (active) {
          ctx.strokeStyle = `${item.color}66`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 16 + Math.sin(time / 400) * 2, 0, Math.PI * 2);
          ctx.stroke();
        }

        if (showLabels || active) {
          ctx.scale(1, 1 / 0.82);
          ctx.fillStyle = active ? "#f3eddb" : "rgba(235, 234, 218, .78)";
          ctx.font = `${active ? 600 : 500} 12px Inter, sans-serif`;
          ctx.textAlign = "center";
          ctx.fillText(item.shortTitle, 0, -roomH / 2 - 15);
          ctx.fillStyle = "rgba(210, 216, 201, .5)";
          ctx.font = "500 9px Inter, sans-serif";
          ctx.fillText(`0${index + 1}`, 0, -roomH / 2 - 29);
        }
        ctx.restore();

        pointsRef.current.push({
          id: item.id,
          x: centerX + item.x * scale,
          y: centerY + item.y * scale * 0.82,
        });
      });

      // Animated visitor path.
      if (viewMode === "explore") {
        const pathProgress = (time / 9000) % 1;
        const segment = pathProgress * (exhibits.length - 1);
        const index = Math.min(Math.floor(segment), exhibits.length - 2);
        const local = segment - index;
        const from = exhibits[index];
        const to = exhibits[index + 1];
        const px = from.x + (to.x - from.x) * local;
        const py = from.y + (to.y - from.y) * local;
        ctx.fillStyle = "#f2ddaa";
        ctx.shadowBlur = 12;
        ctx.shadowColor = "#f2ddaa";
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      const vignette = ctx.createRadialGradient(
        width / 2,
        height / 2,
        Math.min(width, height) * 0.15,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.72,
      );
      vignette.addColorStop(0, "rgba(0,0,0,0)");
      vignette.addColorStop(1, "rgba(3,12,13,.48)");
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, width, height);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("wheel", handleWheel);
    };
  }, [lighting, selected, showLabels, viewMode, zoom]);

  return (
    <canvas
      ref={canvasRef}
      className={dragging ? "museum-canvas is-dragging" : "museum-canvas"}
      aria-label="Interactive floor plan of the Harbor Museum galleries"
      role="img"
      tabIndex={0}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        dragRef.current = { x: event.clientX, y: event.clientY, moved: false };
        setDragging(true);
      }}
      onPointerMove={(event) => {
        if (!dragRef.current) return;
        const dx = event.clientX - dragRef.current.x;
        const dy = event.clientY - dragRef.current.y;
        if (Math.abs(dx) + Math.abs(dy) > 2) dragRef.current.moved = true;
        panRef.current.x += dx;
        panRef.current.y += dy;
        dragRef.current.x = event.clientX;
        dragRef.current.y = event.clientY;
      }}
      onPointerUp={(event) => {
        const drag = dragRef.current;
        if (drag && !drag.moved) {
          const closest = pointsRef.current
            .map((point) => ({
              ...point,
              distance: Math.hypot(
                point.x - event.nativeEvent.offsetX,
                point.y - event.nativeEvent.offsetY,
              ),
            }))
            .sort((a, b) => a.distance - b.distance)[0];
          if (closest && closest.distance < 65) onSelect(closest.id);
        }
        dragRef.current = null;
        setDragging(false);
      }}
      onPointerCancel={() => {
        dragRef.current = null;
        setDragging(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "+" || event.key === "=")
          setZoom(Math.min(150, zoom + 5));
        if (event.key === "-") setZoom(Math.max(70, zoom - 5));
      }}
    />
  );
}

export default function App() {
  const [selected, setSelected] = useState(1);
  const [viewMode, setViewMode] = useState<ViewMode>("explore");
  const [preset, setPreset] = useState<Preset>("evening");
  const [zoom, setZoom] = useState(100);
  const [lighting, setLighting] = useState(62);
  const [showLabels, setShowLabels] = useState(true);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(48);
  const [ambient, setAmbient] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const audioRef = useRef<AudioContext | null>(null);
  const ambientRef = useRef<{
    oscillator: OscillatorNode;
    gain: GainNode;
  } | null>(null);

  const activeExhibit = exhibits.find((item) => item.id === selected)!;

  const playCue = useCallback(
    (kind: "click" | "select" | "success") => {
      if (muted || volume === 0) return;
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return;
      const audio = audioRef.current || new AudioContextClass();
      audioRef.current = audio;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      const frequencies = { click: 260, select: 410, success: 520 };
      oscillator.frequency.setValueAtTime(frequencies[kind], audio.currentTime);
      if (kind === "success") {
        oscillator.frequency.exponentialRampToValueAtTime(
          720,
          audio.currentTime + 0.12,
        );
      }
      oscillator.type = kind === "click" ? "sine" : "triangle";
      gain.gain.setValueAtTime((volume / 100) * 0.08, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        audio.currentTime + 0.16,
      );
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start();
      oscillator.stop(audio.currentTime + 0.17);
    },
    [muted, volume],
  );

  useEffect(() => {
    if (!ambient || muted || volume === 0) {
      if (ambientRef.current) {
        ambientRef.current.gain.gain.setTargetAtTime(
          0.0001,
          audioRef.current?.currentTime || 0,
          0.08,
        );
        ambientRef.current.oscillator.stop(
          (audioRef.current?.currentTime || 0) + 0.4,
        );
        ambientRef.current = null;
      }
      return;
    }
    const AudioContextClass =
      window.AudioContext ||
      (window as typeof window & { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextClass || ambientRef.current) return;
    const audio = audioRef.current || new AudioContextClass();
    audioRef.current = audio;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 86;
    gain.gain.value = (volume / 100) * 0.018;
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start();
    ambientRef.current = { oscillator, gain };
  }, [ambient, muted, volume]);

  const selectExhibit = (id: number) => {
    setSelected(id);
    playCue("select");
  };

  const applyPreset = (value: Preset) => {
    setPreset(value);
    setLighting(presets[value].lighting);
    setShowLabels(presets[value].showLabels);
    playCue("success");
    setToast(`${presets[value].label} preset applied`);
  };

  const reset = () => {
    setSelected(1);
    setViewMode("explore");
    setPreset("evening");
    setZoom(100);
    setLighting(62);
    setShowLabels(true);
    setSearch("");
    playCue("success");
    setToast("Workspace reset to evening tour");
  };

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filteredExhibits = exhibits.filter((item) =>
    `${item.title} ${item.category}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <div>
            <p>North Quay</p>
            <span>Harbor Museum</span>
          </div>
        </div>

        <div className="workspace-title">
          <span className="live-dot" />
          <div>
            <p>Exhibit Explorer</p>
            <span>Visitor preview · Gallery floor 01</span>
          </div>
        </div>

        <div className="top-actions">
          <div className="sound-group">
            <button
              className="icon-button"
              onClick={() => {
                setMuted(!muted);
                if (muted) playCue("click");
              }}
              aria-label={muted ? "Unmute audio" : "Mute audio"}
              title={muted ? "Unmute audio" : "Mute audio"}
            >
              <Icon name={muted ? "mute" : "sound"} />
            </button>
            <input
              className="volume-slider"
              type="range"
              min="0"
              max="100"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-label="Audio volume"
            />
            <span>{muted ? 0 : volume}%</span>
          </div>
          <button className="text-button" onClick={reset}>
            <Icon name="reset" /> Reset
          </button>
          <a
            className="download-button"
            href="/north-quay-exhibit-explorer-source.zip"
            download
          >
            Download source
          </a>
          <button
            className="icon-button help-button"
            onClick={() => {
              setHelpOpen(true);
              playCue("click");
            }}
            aria-label="Open help"
          >
            <Icon name="help" />
          </button>
        </div>
      </header>

      <div className="workspace">
        <aside className="left-panel">
          <nav className="mode-tabs" aria-label="Workspace mode">
            <button
              className={viewMode === "explore" ? "active" : ""}
              onClick={() => {
                setViewMode("explore");
                playCue("click");
              }}
            >
              <Icon name="grid" />
              Explore
            </button>
            <button
              className={viewMode === "focus" ? "active" : ""}
              onClick={() => {
                setViewMode("focus");
                playCue("click");
              }}
            >
              <Icon name="route" />
              Focus
            </button>
          </nav>

          <div className="panel-section exhibit-heading">
            <div>
              <span className="eyebrow">On this floor</span>
              <h1>Exhibits</h1>
            </div>
            <span className="count-badge">{exhibits.length}</span>
          </div>

          <label className="search-field">
            <Icon name="search" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find an exhibit"
              aria-label="Find an exhibit"
            />
          </label>

          <div className="exhibit-list">
            {filteredExhibits.length ? (
              filteredExhibits.map((item, index) => (
                <button
                  key={item.id}
                  className={`exhibit-item ${selected === item.id ? "active" : ""}`}
                  onClick={() => selectExhibit(item.id)}
                >
                  <span
                    className="item-number"
                    style={{ "--accent": item.color } as React.CSSProperties}
                  >
                    0{index + 1}
                  </span>
                  <span className="item-copy">
                    <strong>{item.title}</strong>
                    <small>{item.category}</small>
                  </span>
                  <Icon name="chevron" size={16} />
                </button>
              ))
            ) : (
              <div className="empty-state">
                <Icon name="search" />
                <p>No exhibits found</p>
                <button onClick={() => setSearch("")}>Clear search</button>
              </div>
            )}
          </div>

          <div className="preset-section">
            <span className="eyebrow">Sample environment</span>
            <select
              value={preset}
              onChange={(event) => applyPreset(event.target.value as Preset)}
              aria-label="Sample environment preset"
            >
              {Object.entries(presets).map(([key, value]) => (
                <option key={key} value={key}>
                  {value.label} — {value.detail}
                </option>
              ))}
            </select>
          </div>
        </aside>

        <section className="viewport">
          <MuseumCanvas
            selected={selected}
            onSelect={selectExhibit}
            zoom={zoom}
            setZoom={setZoom}
            lighting={lighting}
            showLabels={showLabels}
            viewMode={viewMode}
          />

          <div className="viewport-status">
            <span className="render-dot" />
            Canvas 2D · Live
          </div>

          <div className="view-switcher" aria-label="View style">
            <button
              className={viewMode === "explore" ? "active" : ""}
              onClick={() => setViewMode("explore")}
            >
              Floor plan
            </button>
            <button
              className={viewMode === "focus" ? "active" : ""}
              onClick={() => setViewMode("focus")}
            >
              Quiet view
            </button>
          </div>

          <div className="zoom-controls">
            <button
              onClick={() => setZoom(Math.min(150, zoom + 10))}
              aria-label="Zoom in"
            >
              <Icon name="plus" />
            </button>
            <span>{zoom}%</span>
            <button
              onClick={() => setZoom(Math.max(70, zoom - 10))}
              aria-label="Zoom out"
            >
              <Icon name="minus" />
            </button>
          </div>

          <div className="canvas-hint">
            <span className="mouse-icon" />
            Drag to pan · Scroll to zoom · Select a gallery
          </div>

          <article className="exhibit-card">
            <div className="card-accent" style={{ background: activeExhibit.color }} />
            <div className="card-top">
              <span className="eyebrow">Selected exhibit · 0{activeExhibit.id}</span>
              <span className="year-pill">{activeExhibit.year}</span>
            </div>
            <h2>{activeExhibit.title}</h2>
            <p>{activeExhibit.description}</p>
            <button
              onClick={() => {
                setViewMode("focus");
                setZoom(125);
                playCue("success");
                setToast(`Now focusing on ${activeExhibit.title}`);
              }}
            >
              <Icon name="pin" />
              Focus this gallery
            </button>
          </article>
        </section>

        <aside className="right-panel">
          <div className="inspector-header">
            <div>
              <span className="eyebrow">Scene controls</span>
              <h2>Atmosphere</h2>
            </div>
            <Icon name="layers" />
          </div>

          <div className="control-section">
            <div className="control-label">
              <span>
                <Icon name="sun" /> Gallery light
              </span>
              <strong>{lighting}%</strong>
            </div>
            <input
              className="range-control"
              type="range"
              min="20"
              max="100"
              value={lighting}
              onChange={(event) => {
                setLighting(Number(event.target.value));
                setPreset("evening");
              }}
              aria-label="Gallery lighting"
            />
            <div className="range-ends">
              <span>Dim</span>
              <span>Bright</span>
            </div>
          </div>

          <div className="control-section settings-list">
            <label>
              <span>
                Exhibit labels
                <small>Names shown on canvas</small>
              </span>
              <input
                type="checkbox"
                checked={showLabels}
                onChange={(event) => {
                  setShowLabels(event.target.checked);
                  playCue("click");
                }}
              />
            </label>
            <label>
              <span>
                Harbor ambience
                <small>Low contextual soundscape</small>
              </span>
              <input
                type="checkbox"
                checked={ambient}
                onChange={(event) => {
                  setAmbient(event.target.checked);
                  playCue("click");
                }}
              />
            </label>
          </div>

          <div className="visitor-note">
            <div className="note-icon">
              <Icon name="info" />
            </div>
            <div>
              <strong>Visitor preview</strong>
              <p>
                Changes are temporary and won’t affect the museum’s live exhibit
                guide.
              </p>
            </div>
          </div>

          <div className="session-stats">
            <span className="eyebrow">Session overview</span>
            <div>
              <span>
                <strong>{selected}</strong>
                Selected
              </span>
              <span>
                <strong>{zoom}%</strong>
                View scale
              </span>
            </div>
          </div>
        </aside>
      </div>

      {toast && (
        <div className="toast" role="status">
          <span />
          {toast}
        </div>
      )}

      {helpOpen && (
        <div className="modal-backdrop" onMouseDown={() => setHelpOpen(false)}>
          <section
            className="help-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setHelpOpen(false)}
              aria-label="Close help"
            >
              <Icon name="close" />
            </button>
            <span className="eyebrow">Quick guide</span>
            <h2 id="help-title">Explore the museum your way</h2>
            <p className="modal-intro">
              This preview helps museum teams test how visitors discover and
              navigate the North Quay collections.
            </p>
            <div className="help-grid">
              <div>
                <span className="help-number">01</span>
                <strong>Choose a gallery</strong>
                <p>Select a room on the canvas or use the exhibit list.</p>
              </div>
              <div>
                <span className="help-number">02</span>
                <strong>Shape the view</strong>
                <p>Drag to pan, scroll to zoom, and adjust gallery lighting.</p>
              </div>
              <div>
                <span className="help-number">03</span>
                <strong>Listen in</strong>
                <p>Enable harbor ambience or set cue volume in the header.</p>
              </div>
              <div>
                <span className="help-number">04</span>
                <strong>Start fresh</strong>
                <p>Apply a sample preset or reset the whole workspace.</p>
              </div>
            </div>
            <button className="primary-button" onClick={() => setHelpOpen(false)}>
              Start exploring
            </button>
          </section>
        </div>
      )}
    </main>
  );
}
