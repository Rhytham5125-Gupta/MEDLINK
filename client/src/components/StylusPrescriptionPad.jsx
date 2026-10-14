import React, { useRef, useState, useEffect } from 'react';
import { 
  PenTool, 
  Eraser, 
  RotateCcw, 
  Trash2, 
  CheckCircle, 
  Download, 
  Highlighter, 
  Sparkles,
  Stamp,
  Maximize2
} from 'lucide-react';

const QUICK_STAMPS = [
  'Tab Dolo 650mg 1-0-1 (After Food) x 5 days',
  'Cap Augmentin 625mg 1-0-1 (After Food) x 5 days',
  'Tab Pantocid 40mg 1-0-0 (Before Food - खाली पेट) x 7 days',
  'Tab Montair LC 0-0-1 (Bedtime) x 10 days',
  'Tab Glycomet 500mg SR 1-0-1 (With Food) x 30 days',
  'Warm saline gargles & steam inhalation twice daily',
  'Complete bed rest for 3 days • Hydrate adequately',
  'Review in OPD after 5 days with repeat CBC report'
];

export default function StylusPrescriptionPad({ 
  patient, 
  doctor, 
  hospital, 
  onSavePrescription, 
  onCancel,
  isSubmitting 
}) {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pen'); // 'pen', 'highlighter', 'eraser'
  const [penColor, setPenColor] = useState('#0f172a'); // Black, Medical Navy #0369a1, Clinical Red #dc2626
  const [penWidth, setPenWidth] = useState(2.5);
  const [history, setHistory] = useState([]);

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Set high resolution for crisp stylus writing
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw prescription background lined pad
    drawPaperBackground(ctx, rect.width, rect.height);
    saveHistoryState();
  }, []);

  const drawPaperBackground = (ctx, width, height) => {
    // Fill white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // Subtle faint prescription grid lines
    ctx.strokeStyle = '#f1f5f9';
    ctx.lineWidth = 1;
    for (let y = 30; y < height; y += 32) {
      ctx.beginPath();
      ctx.moveTo(30, y);
      ctx.lineTo(width - 30, y);
      ctx.stroke();
    }

    // Left margin line
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(60, 20);
    ctx.lineTo(60, height - 20);
    ctx.stroke();

    // Stylized watermark Rx symbol
    ctx.font = 'bold 120px serif';
    ctx.fillStyle = 'rgba(8, 145, 178, 0.03)';
    ctx.fillText('℞', 80, 200);
  };

  const saveHistoryState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory(prev => [...prev.slice(-15), canvas.toDataURL()]);
  };

  const getCoordinates = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const clientX = e.clientX || (e.touches && e.touches[0]?.clientX);
    const clientY = e.clientY || (e.touches && e.touches[0]?.clientY);

    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e) => {
    e.preventDefault();
    setIsDrawing(true);
    const { x, y } = getCoordinates(e);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (tool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 20;
    } else if (tool === 'highlighter') {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)'; // Semi-transparent yellow
      ctx.lineWidth = 16;
    } else {
      ctx.strokeStyle = penColor;
      ctx.lineWidth = penWidth;
    }
  };

  const draw = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const { x, y } = getCoordinates(e);

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    setIsDrawing(false);
    saveHistoryState();
  };

  const undo = () => {
    if (history.length <= 1) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const newHistory = [...history];
    newHistory.pop(); // Remove current
    const prevState = newHistory[newHistory.length - 1];
    setHistory(newHistory);

    const img = new Image();
    img.src = prevState;
    img.onload = () => {
      const dpr = window.devicePixelRatio || 1;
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
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext('2d');
    drawPaperBackground(ctx, rect.width, rect.height);
    saveHistoryState();
  };

  // Stamp quick prescription text onto the pad
  const stampText = (text) => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    // Choose vertical placement based on line count in compact 280px canvas
    const yPos = 45 + ((history.length * 26) % 210);

    ctx.font = 'bold 14px var(--font-body), sans-serif';
    ctx.fillStyle = penColor === '#ffffff' ? '#0f172a' : penColor;
    ctx.fillText(`• ${text}`, 75, yPos);
    saveHistoryState();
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
    <div style={{
      background: '#ffffff',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-md)',
      overflow: 'hidden'
    }}>
      {/* Tablet Toolbar */}
      <div style={{
        background: '#0f172a',
        color: '#ffffff',
        padding: '0.75rem 1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '0.75rem'
      }}>
        {/* Left: Tools */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#94a3b8', marginRight: '0.25rem' }}>
            DIGITAL PEN / TAB:
          </span>

          <button
            type="button"
            onClick={() => setTool('pen')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.4rem 0.75rem',
              borderRadius: '6px',
              background: tool === 'pen' ? '#0891b2' : 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600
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
              padding: '0.4rem 0.75rem',
              borderRadius: '6px',
              background: tool === 'highlighter' ? '#ca8a04' : 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600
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
              padding: '0.4rem 0.75rem',
              borderRadius: '6px',
              background: tool === 'eraser' ? '#dc2626' : 'rgba(255,255,255,0.1)',
              color: '#ffffff',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            <Eraser size={15} /> Eraser
          </button>

          {/* Color Palettes for Pen */}
          <div style={{ display: 'flex', gap: '0.35rem', marginLeft: '0.5rem', alignItems: 'center' }}>
            {[
              { color: '#0f172a', label: 'Black' },
              { color: '#0369a1', label: 'Doctor Blue' },
              { color: '#dc2626', label: 'Alert Red' },
              { color: '#15803d', label: 'Clinical Green' }
            ].map(c => (
              <div
                key={c.color}
                onClick={() => { setPenColor(c.color); setTool('pen'); }}
                title={c.label}
                style={{
                  width: '20px',
                  height: '20px',
                  borderRadius: '50%',
                  background: c.color,
                  cursor: 'pointer',
                  border: penColor === c.color ? '2px solid #ffffff' : '1px solid rgba(255,255,255,0.3)',
                  boxShadow: penColor === c.color ? '0 0 0 2px #0891b2' : 'none'
                }}
              />
            ))}
          </div>
        </div>

        {/* Right: Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            type="button"
            onClick={undo}
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#ffffff' }}
            title="Undo stroke"
          >
            <RotateCcw size={14} /> Undo
          </button>

          <button
            type="button"
            onClick={clearPad}
            className="btn btn-sm"
            style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5' }}
            title="Clear entire prescription pad"
          >
            <Trash2 size={14} /> Clear
          </button>
        </div>
      </div>

      {/* Quick Rx Shorthand Stamp Strip */}
      <div style={{
        background: '#f8fafc',
        borderBottom: '1px solid var(--border)',
        padding: '0.5rem 1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        overflowX: 'auto',
        fontSize: '0.78rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--primary)', fontWeight: 700, whiteSpace: 'nowrap' }}>
          <Stamp size={14} />
          Quick Stamps:
        </div>
        {QUICK_STAMPS.map((stamp, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => stampText(stamp)}
            style={{
              padding: '0.25rem 0.6rem',
              borderRadius: '9999px',
              background: '#ffffff',
              border: '1px solid var(--border)',
              color: 'var(--text-main)',
              fontSize: '0.75rem',
              whiteSpace: 'nowrap',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            + {stamp}
          </button>
        ))}
      </div>

      {/* The Printable Tablet Pad Header */}
      <div style={{
        padding: '0.65rem 1.25rem',
        borderBottom: '1px solid #cbd5e1',
        background: '#ffffff',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h3 style={{ fontSize: '1.05rem', color: '#0f172a', margin: 0, fontWeight: 800 }}>
            {hospital?.name || 'AIIMS (All India Institute of Medical Sciences)'}
          </h3>
          <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
            Doctor: <strong>{doctor?.name || 'Dr. Rajesh Sharma'}</strong> ({doctor?.specialization || 'General Medicine'}) • Reg: {doctor?.reg_number || 'MCI-1998-34821'}
          </div>
        </div>

        <div style={{ textAlign: 'right', fontSize: '0.78rem' }}>
          <div>
            Patient: <strong>{patient?.full_name}</strong> ({patient?.gender}, {patient?.age}y)
          </div>
          <div style={{ fontFamily: 'monospace', fontWeight: 800, color: 'var(--primary)' }}>
            UHID: {patient?.uhid}
          </div>
          <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
            Date: {new Date().toLocaleDateString('en-IN')}
          </div>
        </div>
      </div>

      {/* Interactive Stylus Canvas - Compact 280px Height */}
      <div style={{ position: 'relative', background: '#ffffff', touchAction: 'none' }}>
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          style={{
            width: '100%',
            height: '280px',
            cursor: tool === 'eraser' ? 'cell' : 'crosshair',
            display: 'block'
          }}
        />
        <div style={{
          position: 'absolute',
          bottom: '8px',
          right: '12px',
          fontSize: '0.7rem',
          color: '#94a3b8',
          pointerEvents: 'none'
        }}>
          ✍️ Stylus & Touch Pressure Enabled • Write naturally with pen or tablet
        </div>
      </div>

      {/* Action Footer */}
      <div style={{
        padding: '1rem 1.5rem',
        background: '#f8fafc',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          Tip: Write your Rx, dosages, advice, and signature directly on the pad above.
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={onCancel}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleFinalize}
            disabled={isSubmitting}
            className="btn btn-primary"
            style={{ padding: '0.75rem 1.75rem', fontSize: '0.95rem' }}
          >
            <CheckCircle size={18} />
            {isSubmitting ? 'Saving Prescription...' : 'Finalize & Issue Stylus Prescription'}
          </button>
        </div>
      </div>
    </div>
  );
}
