import React, { useRef, useState, useEffect, useCallback } from 'react';
import { 
  PenTool, 
  Eraser, 
  RotateCcw, 
  Trash2, 
  CheckCircle, 
  Highlighter, 
  Stamp,
  Maximize2,
  Minimize2,
  FolderOpen,
  AlertTriangle,
  X,
  Sparkles
} from 'lucide-react';

const QUICK_STAMPS = [
  'Tab Dolo 650mg 1-0-1 (After Food) x 5 days',
  'Cap Augmentin 625mg 1-0-1 (After Food) x 5 days',
  'Tab Pantocid 40mg 1-0-0 (Before Food - खाली पेट) x 7 days',
  'Tab Montair LC 0-0-1 (Bedtime) x 10 days',
  'Tab Glycomet 500mg SR 1-0-1 (With Food) x 30 days',
  'Tab Azithromycin 500mg 1-0-0 (After Food) x 3 days',
  'Syp Ascoril D 5ml TDS x 5 days',
  'Tab Allegra 120mg 0-0-1 (Bedtime) x 5 days',
  'Advised: CBC, ESR, Blood Sugar (Fasting & PP)',
  'Warm saline gargles & steam inhalation twice daily',
  'Complete bed rest for 3 days • Hydrate adequately',
  'Review in OPD after 5 days with repeat CBC report'
];

export default function StylusPrescriptionPad({ 
  patient, 
  appointment,
  doctor, 
  hospital, 
  onSavePrescription, 
  onCancel,
  onOpenHistory,
  isSubmitting 
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const historyRef = useRef([]);
  const stampLineRef = useRef(0);

  // Tablet Full Screen mode enabled by default as requested
  const [isFullScreen, setIsFullScreen] = useState(true);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pen'); // 'pen', 'highlighter', 'eraser'
  const [penColor, setPenColor] = useState('#0f172a'); // Black, Medical Navy #0369a1, Alert Red #dc2626, Clinical Green #15803d
  const [penWidth, setPenWidth] = useState(2.5); // 1.5 (fine), 2.5 (medium), 4.0 (broad)
  const [history, setHistory] = useState([]);
  const [lastActiveStamp, setLastActiveStamp] = useState(null);

  // Background drawing of lined prescription paper
  const drawPaperBackground = useCallback((ctx, width, height) => {
    ctx.save();
    // Clean paper background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Subtle faint prescription horizontal lines (ruled paper)
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let y = 40; y < height - 50; y += 32) {
      ctx.beginPath();
      ctx.moveTo(25, y);
      ctx.lineTo(width - 25, y);
      ctx.stroke();
    }

    // Left red margin line (standard medical clinical pad)
    ctx.strokeStyle = '#fee2e2';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(60, 15);
    ctx.lineTo(60, height - 15);
    ctx.stroke();

    // Stylized watermark Rx symbol (isolated in save/restore to prevent font leakage)
    ctx.font = 'bold 90px serif';
    ctx.fillStyle = 'rgba(8, 145, 178, 0.04)';
    ctx.textAlign = 'left';
    ctx.fillText('℞', 80, 130);

    // Bottom Doctor Signature & Stamp guide line
    ctx.font = 'italic 11px system-ui, -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText("Doctor's Digital Signature & Stamp _______________________", width - 35, height - 20);

    ctx.restore();
  }, []);

  const saveHistoryState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    historyRef.current = [...historyRef.current.slice(-20), dataUrl];
    setHistory([...historyRef.current]);
  }, []);

  // Initialize and resize canvas
  const setupCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = canvasContainerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const width = Math.floor(rect.width);
    const height = Math.floor(rect.height);
    if (width <= 0 || height <= 0) return;

    const dpr = window.devicePixelRatio || 1;

    // Preserve existing drawing if any
    const hadDrawing = historyRef.current.length > 0;
    const prevImage = hadDrawing ? historyRef.current[historyRef.current.length - 1] : null;

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (prevImage) {
      const img = new Image();
      img.src = prevImage;
      img.onload = () => {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        ctx.restore();
      };
    } else {
      drawPaperBackground(ctx, width, height);
      saveHistoryState();
    }
  }, [drawPaperBackground, saveHistoryState]);

  useEffect(() => {
    // Delay slightly to let flex/fixed layout settle
    const timer = setTimeout(setupCanvas, 50);
    window.addEventListener('resize', setupCanvas);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', setupCanvas);
    };
  }, [setupCanvas, isFullScreen]);

  // Pointer & Touch coordinates
  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      pressure: e.pressure || 0.5
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y, pressure } = getCoordinates(e);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (tool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 24;
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.4)'; // Semi-transparent clinical highlighter
      ctx.lineWidth = 18;
    } else {
      ctx.strokeStyle = penColor;
      // Modulate line thickness smoothly with stylus pressure if supported
      ctx.lineWidth = pressure > 0 && e.pointerType === 'pen' 
        ? penWidth * (0.6 + pressure * 0.8) 
        : penWidth;
    }
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y, pressure } = getCoordinates(e);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (tool === 'pen' && pressure > 0 && e.pointerType === 'pen') {
      ctx.lineWidth = penWidth * (0.6 + pressure * 0.8);
    }

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    if (e) e.preventDefault();
    setIsDrawing(false);
    saveHistoryState();
  };

  const undo = () => {
    if (historyRef.current.length <= 1) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    historyRef.current.pop(); // Remove current state
    const prevState = historyRef.current[historyRef.current.length - 1];
    setHistory([...historyRef.current]);

    if (stampLineRef.current > 0) {
      stampLineRef.current -= 1;
    }

    const img = new Image();
    img.src = prevState;
    img.onload = () => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      ctx.restore();
    };
  };

  const clearPad = () => {
    if (!window.confirm('Clear your handwritten prescription pad?')) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = canvasContainerRef.current;
    const rect = container ? container.getBoundingClientRect() : canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');

    stampLineRef.current = 0;
    drawPaperBackground(ctx, rect.width, rect.height);
    saveHistoryState();
  };

  // Stamp quick prescription text with correct, crisp, realistic font size (15px)
  const stampText = (text) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Calculate vertical line placement on the notebook grid
    const currentLine = stampLineRef.current;
    const canvasHeight = canvas.clientHeight || 600;
    const maxY = canvasHeight - 80;
    
    // Line baseline calculation (matching 32px line grid)
    let yPos = 58 + (currentLine * 32);
    let xPos = 75;

    // If reaching bottom of sheet, start second column
    if (yPos > maxY) {
      const col2Line = currentLine - Math.floor((maxY - 58) / 32) - 1;
      yPos = 58 + (col2Line * 32);
      xPos = Math.min(480, (canvas.clientWidth || 900) / 2);
    }

    ctx.save();
    // Valid standard CSS font with exact readable clinical size: 15px bold
    ctx.font = '600 15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = (tool === 'eraser' || penColor === '#ffffff') ? '#0f172a' : penColor;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    // Print neat bulleted prescription line
    ctx.fillText(`•  ${text}`, xPos, yPos);
    ctx.restore();

    stampLineRef.current += 1;
    saveHistoryState();

    // Tactile feedback
    setLastActiveStamp(text);
    setTimeout(() => setLastActiveStamp(null), 1000);
  };

  const toggleFullScreen = () => {
    setIsFullScreen(prev => !prev);
    // Attempt native browser fullscreen if supported
    if (!isFullScreen) {
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const handleFinalize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const canvasDataUrl = canvas.toDataURL('image/png');
    onSavePrescription({
      handwritten_image_data: canvasDataUrl,
      diagnosis: 'Handwritten Stylus Clinical Prescription'
    });
  };

  return (
    <div 
      ref={containerRef}
      style={{
        position: isFullScreen ? 'fixed' : 'relative',
        inset: isFullScreen ? 0 : 'auto',
        width: isFullScreen ? '100vw' : '100%',
        height: isFullScreen ? '100vh' : 'auto',
        zIndex: isFullScreen ? 950 : 1,
        background: '#0b1329', // Sleek clinical dark tablet bezel
        display: 'flex',
        flexDirection: 'column',
        boxShadow: isFullScreen ? 'none' : 'var(--shadow-xl)',
        borderRadius: isFullScreen ? 0 : 'var(--radius-lg)',
        overflow: 'hidden'
      }}
    >
      {/* ================= TABLET TOP HEADER BAR ================= */}
      <div style={{
        background: '#0f172a',
        borderBottom: '1px solid #1e293b',
        color: '#ffffff',
        padding: '0.65rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        flexShrink: 0
      }}>
        {/* Left: Branding & Patient Quick Pill */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{
              display: 'inline-block',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: '#10b981',
              boxShadow: '0 0 8px #10b981'
            }} />
            <span style={{ fontSize: '0.85rem', fontWeight: 800, letterSpacing: '0.04em', color: '#f8fafc' }}>
              DIGITAL TABLET PAD
            </span>
            <span style={{
              fontSize: '0.68rem',
              background: 'rgba(8, 145, 178, 0.25)',
              border: '1px solid #0891b2',
              color: '#38bdf8',
              padding: '0.15rem 0.5rem',
              borderRadius: '9999px',
              fontWeight: 700
            }}>
              Stylus & Touch Active
            </span>
          </div>

          {/* Active Patient Details Strip */}
          {patient && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.65rem',
              background: 'rgba(255, 255, 255, 0.08)',
              padding: '0.3rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.82rem'
            }}>
              <span style={{ fontWeight: 700, color: '#ffffff' }}>
                👤 {patient.full_name}
              </span>
              <span style={{ color: '#94a3b8' }}>
                ({patient.gender}, {patient.age}y)
              </span>
              <span style={{ fontFamily: 'monospace', fontWeight: 700, color: '#38bdf8' }}>
                UHID: {patient.uhid}
              </span>
              {appointment?.token_number && (
                <span style={{ background: '#0891b2', color: '#ffffff', padding: '0.1rem 0.45rem', borderRadius: '4px', fontWeight: 800, fontSize: '0.72rem' }}>
                  Token #{appointment.token_number}
                </span>
              )}
            </div>
          )}

          {/* Medical Allergy Alert Warning */}
          {patient?.allergies && patient.allergies !== 'None' && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#7f1d1d',
              border: '1px solid #ef4444',
              color: '#fecaca',
              padding: '0.25rem 0.6rem',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 700
            }}>
              <AlertTriangle size={14} color="#f87171" />
              Allergy Alert: {patient.allergies}
            </div>
          )}
        </div>

        {/* Right: History Modal Inspector, Fullscreen Toggle & Close */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {onOpenHistory && (
            <button
              type="button"
              onClick={onOpenHistory}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                background: 'rgba(8, 145, 178, 0.2)',
                border: '1px solid #0891b2',
                color: '#38bdf8',
                padding: '0.38rem 0.75rem',
                borderRadius: '6px',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer'
              }}
              title="Inspect previous prescriptions and lab tests"
            >
              <FolderOpen size={14} /> Check Previous Reports
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullScreen}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: isFullScreen ? 'rgba(255, 255, 255, 0.15)' : 'rgba(8, 145, 178, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#ffffff',
              padding: '0.38rem 0.75rem',
              borderRadius: '6px',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            title={isFullScreen ? 'Switch to windowed view' : 'Open in full screen mode'}
          >
            {isFullScreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
            {isFullScreen ? 'Windowed' : 'Full Screen'}
          </button>

          <button
            type="button"
            onClick={onCancel}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              padding: '0.38rem 0.65rem',
              borderRadius: '6px',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            title="Close tablet pad and return to queue"
          >
            <X size={15} /> Exit
          </button>
        </div>
      </div>

      {/* ================= DIGITAL STYLUS TOOLBAR ================= */}
      <div style={{
        background: '#1e293b',
        borderBottom: '1px solid #334155',
        color: '#ffffff',
        padding: '0.5rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem',
        flexShrink: 0
      }}>
        {/* Drawing Tools */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.3rem', background: '#0f172a', padding: '0.2rem', borderRadius: '8px' }}>
            <button
              type="button"
              onClick={() => setTool('pen')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '6px',
                background: tool === 'pen' ? '#0891b2' : 'transparent',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <PenTool size={15} /> Stylus Pen
            </button>

            <button
              type="button"
              onClick={() => setTool('highlighter')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '6px',
                background: tool === 'highlighter' ? '#ca8a04' : 'transparent',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Highlighter size={15} /> Highlighter
            </button>

            <button
              type="button"
              onClick={() => setTool('eraser')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.85rem',
                borderRadius: '6px',
                background: tool === 'eraser' ? '#dc2626' : 'transparent',
                color: '#ffffff',
                fontSize: '0.8rem',
                fontWeight: 600,
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              <Eraser size={15} /> Eraser
            </button>
          </div>

          {/* Stroke Width Selector */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', marginLeft: '0.5rem' }}>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }}>Stroke:</span>
            {[
              { width: 1.5, label: 'Fine' },
              { width: 2.5, label: 'Med' },
              { width: 4.0, label: 'Bold' }
            ].map(s => (
              <button
                key={s.width}
                type="button"
                onClick={() => setPenWidth(s.width)}
                style={{
                  padding: '0.25rem 0.55rem',
                  borderRadius: '5px',
                  background: penWidth === s.width ? '#334155' : 'transparent',
                  border: penWidth === s.width ? '1px solid #64748b' : '1px solid transparent',
                  color: penWidth === s.width ? '#ffffff' : '#94a3b8',
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                {s.label}
              </button>
            ))}
          </div>

          {/* Color Palettes for Stylus Pen */}
          <div style={{ display: 'flex', gap: '0.4rem', marginLeft: '0.5rem', alignItems: 'center' }}>
            {[
              { color: '#0f172a', label: 'Ink Black' },
              { color: '#0369a1', label: 'Doctor Navy Blue' },
              { color: '#dc2626', label: 'Clinical Red' },
              { color: '#15803d', label: 'Clinical Green' }
            ].map(c => (
              <div
                key={c.color}
                onClick={() => { setPenColor(c.color); setTool('pen'); }}
                title={c.label}
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: c.color,
                  cursor: 'pointer',
                  border: penColor === c.color ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.4)',
                  boxShadow: penColor === c.color ? '0 0 0 2px #0891b2' : 'none',
                  transform: penColor === c.color ? 'scale(1.15)' : 'scale(1)',
                  transition: 'all 0.15s ease'
                }}
              />
            ))}
          </div>
        </div>

        {/* Undo & Clear Pad */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={undo}
            disabled={history.length <= 1}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '6px',
              background: history.length > 1 ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.15)',
              color: history.length > 1 ? '#ffffff' : '#64748b',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: history.length > 1 ? 'pointer' : 'not-allowed'
            }}
            title="Undo last stroke or stamp"
          >
            <RotateCcw size={14} /> Undo ({Math.max(0, history.length - 1)})
          </button>

          <button
            type="button"
            onClick={clearPad}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '6px',
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#fca5a5',
              fontSize: '0.78rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
            title="Clear entire prescription pad"
          >
            <Trash2 size={14} /> Clear Pad
          </button>
        </div>
      </div>

      {/* ================= QUICK RX STAMPS STRIP ================= */}
      <div style={{
        background: '#f8fafc',
        borderBottom: '1px solid #cbd5e1',
        padding: '0.45rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.45rem',
        overflowX: 'auto',
        fontSize: '0.78rem',
        flexShrink: 0
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.35rem',
          color: '#0891b2',
          fontWeight: 800,
          whiteSpace: 'nowrap',
          paddingRight: '0.4rem'
        }}>
          <Stamp size={15} />
          Quick Stamps:
        </div>

        {QUICK_STAMPS.map((stamp, idx) => {
          const isRecentlyAdded = lastActiveStamp === stamp;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => stampText(stamp)}
              style={{
                padding: '0.3rem 0.75rem',
                borderRadius: '9999px',
                background: isRecentlyAdded ? '#0891b2' : '#ffffff',
                border: isRecentlyAdded ? '1px solid #0891b2' : '1px solid #cbd5e1',
                color: isRecentlyAdded ? '#ffffff' : '#1e293b',
                fontSize: '0.75rem',
                whiteSpace: 'nowrap',
                fontWeight: isRecentlyAdded ? 700 : 500,
                cursor: 'pointer',
                boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}
              title="Click to stamp neatly onto prescription pad"
            >
              {isRecentlyAdded ? '✓ Added' : `+ ${stamp}`}
            </button>
          );
        })}
      </div>

      {/* ================= FULL-SCREEN TABLET WRITING DESK & CANVAS SHEET ================= */}
      <div 
        ref={canvasContainerRef}
        style={{
          flex: 1,
          minHeight: isFullScreen ? '450px' : '380px',
          background: '#0f172a', // Dark workstation backdrop
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'stretch',
          padding: isFullScreen ? '0.75rem 1.25rem' : '0.5rem',
          overflow: 'hidden',
          position: 'relative'
        }}
      >
        {/* Printable White Paper Sheet */}
        <div style={{
          width: '100%',
          maxWidth: '1100px',
          height: '100%',
          background: '#ffffff',
          borderRadius: '8px',
          boxShadow: '0 8px 30px rgba(0,0,0,0.3)',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {/* Printable Header on the Paper */}
          <div style={{
            padding: '0.65rem 1.25rem',
            borderBottom: '1.5px solid #cbd5e1',
            background: '#ffffff',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0
          }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', color: '#0f172a', margin: 0, fontWeight: 800 }}>
                {hospital?.name || 'AIIMS (All India Institute of Medical Sciences)'}
              </h3>
              <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '0.15rem' }}>
                Doctor: <strong>{doctor?.name || 'Dr. Rajesh Sharma'}</strong> ({doctor?.specialization || 'General Medicine'}) • Reg: {doctor?.reg_number || 'MCI-1998-34821'}
              </div>
            </div>

            <div style={{ textAlign: 'right', fontSize: '0.78rem' }}>
              <div>
                Patient: <strong>{patient?.full_name || 'Walk-in Patient'}</strong> ({patient?.gender || 'M'}, {patient?.age || 30}y)
              </div>
              <div style={{ fontFamily: 'monospace', fontWeight: 800, color: '#0891b2' }}>
                UHID: {patient?.uhid || '91-4521-8890-1234'}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Date: {new Date().toLocaleDateString('en-IN')}
              </div>
            </div>
          </div>

          {/* Interactive Stylus Canvas - Full Screen Available Height */}
          <div style={{
            position: 'relative',
            flex: 1,
            width: '100%',
            height: '100%',
            background: '#ffffff',
            touchAction: 'none'
          }}>
            <canvas
              ref={canvasRef}
              onPointerDown={startDrawing}
              onPointerMove={draw}
              onPointerUp={stopDrawing}
              onPointerCancel={stopDrawing}
              style={{
                width: '100%',
                height: '100%',
                cursor: tool === 'eraser' ? 'cell' : 'crosshair',
                display: 'block',
                touchAction: 'none'
              }}
            />

            <div style={{
              position: 'absolute',
              bottom: '8px',
              left: '16px',
              fontSize: '0.7rem',
              color: '#94a3b8',
              pointerEvents: 'none'
            }}>
              ✍️ Stylus & Touch Pressure Enabled • Write freely across the full tablet sheet
            </div>
          </div>
        </div>
      </div>

      {/* ================= TABLET FOOTER ACTION BAR ================= */}
      <div style={{
        padding: '0.75rem 1.5rem',
        background: '#0f172a',
        borderTop: '1px solid #1e293b',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexShrink: 0
      }}>
        <div style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
          Tip: Write prescription details, advice, investigations and signature directly on the tablet pad.
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{
              padding: '0.65rem 1.25rem',
              borderRadius: '6px',
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleFinalize}
            disabled={isSubmitting}
            style={{
              padding: '0.65rem 1.75rem',
              borderRadius: '6px',
              background: isSubmitting ? '#0284c7' : '#0891b2',
              border: 'none',
              color: '#ffffff',
              fontSize: '0.95rem',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              cursor: isSubmitting ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 10px rgba(8, 145, 178, 0.4)'
            }}
          >
            <CheckCircle size={18} />
            {isSubmitting ? 'Saving Prescription...' : 'Finalize & Issue Stylus Prescription'}
          </button>
        </div>
      </div>
    </div>
  );
}
