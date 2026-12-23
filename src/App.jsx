import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus,
  Nfc,
  Fingerprint,
  CheckCircle2,
  X,
  Trash2,
  TrainFront,
  Ticket,
  CreditCard,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
  Coffee,
  Film,
  Music,
  ShoppingBag,
  Info,
  Lock,
  Unlock,
  Pencil,
  Utensils,
  QrCode,
  ScanFace,
} from 'lucide-react';

const STORAGE_KEY_PASSES = 'wallet_android_passes_v1';
const STORAGE_KEY_TX = 'wallet_android_tx_v1';
const STORAGE_KEY_DEFAULT = 'wallet_android_default_v1';

function playSubtleChime(type = 'success') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'scan') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.1);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      osc.start(now);
      osc.stop(now + 0.42);
    }
  } catch {
    // silencia caso o navegador/webview bloqueie áudio
  }
}

const GRADIENT_PRESETS = [
  { id: 'black', label: 'Black Metallic', class: 'from-zinc-800 via-zinc-900 to-black', text: 'text-white', badge: 'bg-white/15 text-zinc-100' },
  { id: 'teal', label: 'Platinum Teal', class: 'from-cyan-500 via-teal-600 to-slate-900', text: 'text-white', badge: 'bg-white/15 text-white' },
  { id: 'emerald', label: 'Emerald', class: 'from-emerald-500 via-emerald-700 to-zinc-950', text: 'text-white', badge: 'bg-white/15 text-white' },
  { id: 'violet', label: 'Neon Violet', class: 'from-fuchsia-600 via-purple-700 to-indigo-950', text: 'text-white', badge: 'bg-white/15 text-white' },
  { id: 'amber', label: 'Solar Gold', class: 'from-amber-400 via-orange-500 to-rose-800', text: 'text-white', badge: 'bg-black/15 text-white' },
  { id: 'titanium', label: 'Titanium', class: 'from-slate-200 via-zinc-300 to-slate-500', text: 'text-zinc-950', badge: 'bg-black/10 text-zinc-900' },
];

const INITIAL_PASSES = [
  {
    id: 'pass-black',
    type: 'card',
    name: 'Cartão Black Infinite',
    issuer: 'NovaBank',
    network: 'Mastercard',
    last4: '4821',
    holder: 'LUCAS MENDES',
    expiry: '09/30',
    gradientId: 'black',
    tier: 'BLACK',
    tag: 'Crédito • Principal',
    mockNumber: '5412  ••••  ••••  4821',
    mockCvv: '842',
  },
  {
    id: 'pass-platinum',
    type: 'card',
    name: 'Cartão Platinum',
    issuer: 'Vértice Pay',
    network: 'Visa',
    last4: '9034',
    holder: 'LUCAS MENDES',
    expiry: '11/29',
    gradientId: 'teal',
    tier: 'PLATINUM',
    tag: 'Múltiplo',
    mockNumber: '4916  ••••  ••••  9034',
    mockCvv: '319',
  },
  {
    id: 'pass-meal',
    type: 'meal',
    name: 'Refeição & Alimentação',
    issuer: 'Caju / Benefícios',
    network: 'VR / VA',
    last4: '6519',
    holder: 'LUCAS MENDES',
    expiry: '08/30',
    gradientId: 'amber',
    tier: 'BENEFÍCIO',
    tag: 'Refeição / Alimentação',
    mockNumber: '6035  ••••  ••••  6519',
    mockCvv: '514',
  },
  {
    id: 'pass-transit',
    type: 'transit',
    name: 'Cartão Mobilidade / Metrô',
    issuer: 'Metrô & Ônibus Integrado',
    network: 'NFC Transit',
    last4: '2170',
    holder: 'TARIFA EXPRESSA',
    expiry: 'ATIVO',
    gradientId: 'emerald',
    tier: 'TRANSIT',
    tag: 'Passe de transporte',
    mockNumber: 'ID 8840  2170',
    zone: 'Zonas 1 — 4',
  },
  {
    id: 'pass-ticket',
    type: 'ticket',
    name: 'Show Rock Festival 2026',
    issuer: 'Arena Central • Porto Alegre',
    network: 'Ingresso Digital',
    last4: 'A14',
    holder: 'LUCAS MENDES',
    expiry: '22 DEZ • 21:00',
    gradientId: 'violet',
    tier: 'PISTA VIP',
    tag: 'Ingresso • QR Code',
    mockNumber: 'TK-2026-A14',
    seat: 'Setor A • Portão 03',
  },
];

function getDemoTransactions(pass) {
  if (!pass) return [];
  if (pass.type === 'transit') {
    return [
      { id: 't1', title: 'Estação Mercado • Metrô', date: 'Hoje • 08:14', amount: 'R$ 5,00', icon: 'transit' },
      { id: 't2', title: 'Ônibus Linha T7', date: 'Ontem • 19:02', amount: 'R$ 4,80', icon: 'transit' },
      { id: 't3', title: 'Recarga Expressa', date: '18 dez • 12:30', amount: '+ R$ 50,00', positive: true, icon: 'transit' },
    ];
  }
  if (pass.type === 'ticket') {
    return [
      { id: 'k1', title: 'Ingresso Pista VIP', date: 'Compra • 12 nov', amount: 'R$ 240,00', icon: 'ticket' },
      { id: 'k2', title: 'Taxa de conveniência', date: 'Compra • 12 nov', amount: 'R$ 24,00', icon: 'ticket' },
      { id: 'k3', title: 'Combo Bebida (Voucher)', date: 'Ativo no app', amount: 'Incluso', positive: true, icon: 'coffee' },
    ];
  }
  if (pass.type === 'meal') {
    return [
      { id: 'm1', title: 'Restaurante Sabor da Casa', date: 'Hoje • 12:18', amount: 'R$ 44,50', icon: 'meal' },
      { id: 'm2', title: 'Supermercado Central', date: 'Ontem • 18:40', amount: 'R$ 138,20', icon: 'shop' },
      { id: 'm3', title: 'Padaria Pão Quente', date: '19 dez • 08:05', amount: 'R$ 16,00', icon: 'coffee' },
      { id: 'm4', title: 'Recarga Mensal Benefício', date: '01 dez • 06:00', amount: '+ R$ 850,00', positive: true, icon: 'meal' },
    ];
  }
  return [
    { id: 'c1', title: 'Cafeteria Artesanal', date: 'Hoje • 09:42', amount: 'R$ 18,90', icon: 'coffee' },
    { id: 'c2', title: 'Cinema IMAX', date: 'Ontem • 21:15', amount: 'R$ 64,00', icon: 'film' },
    { id: 'c3', title: 'Streaming Música', date: '15 dez • 06:00', amount: 'R$ 21,90', icon: 'music' },
    { id: 'c4', title: 'Loja de Eletrônicos', date: '11 dez • 16:48', amount: 'R$ 189,00', icon: 'shop' },
  ];
}

function TransactionIcon({ kind }) {
  if (kind === 'coffee') return <Coffee className="h-4 w-4 text-amber-400" />;
  if (kind === 'film') return <Film className="h-4 w-4 text-sky-400" />;
  if (kind === 'music') return <Music className="h-4 w-4 text-emerald-400" />;
  if (kind === 'transit') return <TrainFront className="h-4 w-4 text-emerald-400" />;
  if (kind === 'ticket') return <Ticket className="h-4 w-4 text-purple-400" />;
  if (kind === 'meal') return <Utensils className="h-4 w-4 text-orange-400" />;
  return <ShoppingBag className="h-4 w-4 text-zinc-300" />;
}

function CardChip({ darkText = false }) {
  return (
    <svg width="36" height="26" viewBox="0 0 38 28" fill="none" className="opacity-90" aria-hidden="true">
      <rect
        x="1" y="1" width="36" height="26" rx="5"
        fill={darkText ? '#3f3f46' : 'url(#chipGradAndroid)'}
      />
      <path
        d="M1 10H13M25 10H37M1 18H13M25 18H37M13 1V27M25 1V27M13 14H25"
        stroke={darkText ? '#a1a1aa' : '#78350f'}
        strokeWidth="0.8"
        strokeOpacity="0.55"
      />
      <defs>
        <linearGradient id="chipGradAndroid" x1="0" y1="0" x2="38" y2="28" gradientUnits="userSpaceOnUse">
          <stop stopColor="#fde68a" />
          <stop offset="0.5" stopColor="#d97706" />
          <stop offset="1" stopColor="#fef3c7" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function NetworkLogo({ network, darkText = false }) {
  const n = (network || '').toLowerCase();
  if (n.includes('master')) {
    return (
      <div className="flex items-center -space-x-2" aria-label="Mastercard">
        <span className="h-5 w-5 rounded-full bg-red-500/95" />
        <span className="h-5 w-5 rounded-full bg-amber-400/90 mix-blend-screen" />
      </div>
    );
  }
  if (n.includes('visa')) return <span className={`text-base font-black italic tracking-tighter ${darkText ? 'text-zinc-900' : 'text-white'}`}>VISA</span>;
  if (n.includes('elo')) return <span className="text-xs font-black tracking-widest uppercase px-1.5 py-0.5 rounded bg-yellow-400 text-zinc-950">elo</span>;
  if (n.includes('amex') || n.includes('american')) return <span className="text-[10px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded bg-sky-500 text-white">AMEX</span>;
  if (n.includes('hiper')) return <span className="text-[10px] font-black italic tracking-tight px-1.5 py-0.5 rounded bg-red-700 text-white">Hipercard</span>;
  if (n.includes('cabal')) return <span className="text-[10px] font-black tracking-wider uppercase px-1.5 py-0.5 rounded bg-blue-700 text-white">CABAL</span>;
  return <span className={`text-[10px] font-semibold uppercase tracking-widest opacity-85 ${darkText ? 'text-zinc-900' : 'text-white'}`}>{network}</span>;
}

function FakeQrCode({ seed = 'ROCK2026', sizeClass = 'h-36 w-36' }) {
  const size = 15;
  const cells = [];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) % 999983;

  const isFinder = (r, c) => (r < 5 && c < 5) || (r < 5 && c >= size - 5) || (r >= size - 5 && c < 5);
  const finderFilled = (r, c) => {
    const lr = r >= size - 5 ? r - (size - 5) : r;
    const lc = c >= size - 5 ? c - (size - 5) : c;
    return lr === 0 || lr === 4 || lc === 0 || lc === 4 || (lr === 2 && lc === 2);
  };

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let filled = false;
      if (isFinder(r, c)) filled = finderFilled(r, c);
      else {
        const val = Math.sin(hash + r * 12.9898 + c * 78.233) * 43758.5453;
        filled = val - Math.floor(val) > 0.46;
      }
      if (filled) cells.push(<rect key={`${r}-${c}`} x={c} y={r} width="1" height="1" rx="0.18" fill="#09090b" />);
    }
  }

  return (
    <div className="rounded-2xl bg-white p-3">
      <svg viewBox={`0 0 ${size} ${size}`} className={sizeClass} aria-label="QR Code">
        {cells}
      </svg>
    </div>
  );
}

function WalletCard({
  pass,
  isDefault,
  isFeatured = false,
  onClick,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
}) {
  const cardRef = useRef(null);
  const touchStartRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, tx: 0, active: false });
  const preset = GRADIENT_PRESETS.find((g) => g.id === pass.gradientId) || GRADIENT_PRESETS[0];
  const isDarkText = preset.text === 'text-zinc-950';
  const TypeIcon = pass.type === 'transit' ? TrainFront : pass.type === 'ticket' ? Ticket : pass.type === 'meal' ? Utensils : CreditCard;

  const updateTiltFromPoint = useCallback((clientX, clientY, dx = 0) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    setTilt({
      rx: (0.5 - py) * 12,
      ry: (px - 0.5) * 14,
      gx: px * 100,
      gy: py * 100,
      tx: isFeatured ? Math.max(-42, Math.min(42, dx * 0.45)) : 0,
      active: true,
    });
  }, [isFeatured]);

  const handleMouseMove = useCallback((e) => updateTiltFromPoint(e.clientX, e.clientY, 0), [updateTiltFromPoint]);
  const handleMouseLeave = useCallback(() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, tx: 0, active: false }), []);

  const handleTouchStart = useCallback((e) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  }, []);

  const handleTouchMove = useCallback((e) => {
    const start = touchStartRef.current;
    const t = e.touches[0];
    if (!start || !t) return;
    updateTiltFromPoint(t.clientX, t.clientY, t.clientX - start.x);
  }, [updateTiltFromPoint]);

  const handleTouchEnd = useCallback((e) => {
    const start = touchStartRef.current;
    const t = e.changedTouches[0];
    touchStartRef.current = null;
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, tx: 0, active: false });
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (isFeatured) {
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0 && onSwipeLeft) onSwipeLeft();
        if (dx > 0 && onSwipeRight) onSwipeRight();
      }
    } else if (dy < -40 && onSwipeUp) {
      onSwipeUp();
    }
  }, [isFeatured, onSwipeLeft, onSwipeRight, onSwipeUp]);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ perspective: '1200px', touchAction: 'none' }}
      className="cursor-pointer select-none"
    >
      <div
        style={{
          transform: `translate3d(${tilt.tx}px, 0, 0) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transition: tilt.active ? 'transform 0.08s ease-out' : 'transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`relative aspect-[1.586/1] w-full overflow-hidden rounded-[26px] bg-gradient-to-br ${preset.class} ${preset.text} ${
          pass.frozen ? 'grayscale opacity-75' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{ backgroundImage: 'radial-gradient(circle at 85% 12%, rgba(255,255,255,0.42) 0%, transparent 45%)' }}
        />
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(circle 220px at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.34), transparent 70%)`,
            mixBlendMode: 'overlay',
          }}
        />

        {pass.frozen && (
          <div className="absolute right-3 bottom-3 z-10 inline-flex items-center gap-1 rounded-full bg-black/60 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-amber-300 backdrop-blur-md">
            <Lock className="h-2.5 w-2.5" /> Congelado
          </div>
        )}

        <div className="relative flex h-full flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <TypeIcon className="h-3.5 w-3.5 opacity-80" />
                <p className="truncate text-[11px] font-medium opacity-85">{pass.issuer}</p>
              </div>
              <h3 className="mt-0.5 truncate text-base font-semibold tracking-tight">{pass.name}</h3>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {isDefault && !pass.frozen && (
                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-400/25 text-amber-300" title="Cartão principal">
                  <Star className="h-2.5 w-2.5 fill-amber-300" />
                </span>
              )}
              <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider ${preset.badge}`}>
                {pass.tier}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {pass.type === 'card' || pass.type === 'meal' ? (
                <CardChip darkText={isDarkText} />
              ) : (
                <div className="flex h-7 w-9 items-center justify-center rounded-md bg-white/15">
                  <Nfc className="h-4 w-4 opacity-90" />
                </div>
              )}
              {(pass.type === 'card' || pass.type === 'meal') && <Nfc className="h-4 w-4 opacity-60" />}
            </div>
            <span className="font-mono text-xs font-medium tracking-widest opacity-90">•••• {pass.last4}</span>
          </div>

          <div className="flex items-end justify-between gap-2">
            <div className="min-w-0">
              <p className="truncate text-[10px] font-semibold uppercase tracking-wider opacity-85">{pass.holder}</p>
              <p className="font-mono text-[10px] opacity-65">{pass.expiry}</p>
            </div>
            <NetworkLogo network={pass.network} darkText={isDarkText} />
          </div>
        </div>
      </div>
    </div>
  );
}

function PassDetailsDrawer({ pass, isDefault, transactions = [], onClose, onSetDefault, onToggleFreeze, onUpdatePass, onPay, onRemove }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editIssuer, setEditIssuer] = useState('');
  const [editGradient, setEditGradient] = useState('black');
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(null);
  const dragYRef = useRef(0);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (pass) {
      setIsEditing(false);
      setEditName(pass.name);
      setEditIssuer(pass.issuer);
      setEditGradient(pass.gradientId);
      setDragY(0);
      dragYRef.current = 0;
      isDraggingRef.current = false;
      setIsDragging(false);
      dragStartRef.current = null;
    }
  }, [pass]);

  useEffect(() => {
    const handleWindowMove = (e) => {
      if (!isDraggingRef.current || dragStartRef.current == null) return;
      const clientY = e.touches ? e.touches[0]?.clientY : e.clientY;
      if (clientY == null) return;
      if (e.cancelable) e.preventDefault();
      const dy = Math.max(0, clientY - dragStartRef.current);
      dragYRef.current = dy;
      setDragY(dy);
    };

    const handleWindowEnd = () => {
      if (!isDraggingRef.current) return;
      const finalDy = dragYRef.current;
      isDraggingRef.current = false;
      dragStartRef.current = null;
      dragYRef.current = 0;
      setIsDragging(false);
      setDragY(0);
      if (finalDy > 110) onClose();
    };

    window.addEventListener('pointermove', handleWindowMove, { passive: false });
    window.addEventListener('pointerup', handleWindowEnd);
    window.addEventListener('pointercancel', handleWindowEnd);
    window.addEventListener('touchmove', handleWindowMove, { passive: false });
    window.addEventListener('touchend', handleWindowEnd);
    window.addEventListener('touchcancel', handleWindowEnd);

    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowEnd);
      window.removeEventListener('pointercancel', handleWindowEnd);
      window.removeEventListener('touchmove', handleWindowMove);
      window.removeEventListener('touchend', handleWindowEnd);
      window.removeEventListener('touchcancel', handleWindowEnd);
    };
  }, [onClose]);

  if (!pass) return null;
  const allTransactions = [...transactions, ...getDemoTransactions(pass)];
  const rowBg = 'bg-white/[0.04]';
  const muted = 'text-zinc-400';

  const handleSaveEdit = (e) => {
    e.preventDefault();
    onUpdatePass(pass.id, {
      name: editName.trim() || pass.name,
      issuer: editIssuer.trim() || pass.issuer,
      gradientId: editGradient,
    });
    setIsEditing(false);
  };

  const beginVerticalDrag = (clientY) => {
    if (clientY == null) return;
    dragStartRef.current = clientY;
    dragYRef.current = 0;
    isDraggingRef.current = true;
    setDragY(0);
    setIsDragging(true);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    beginVerticalDrag(e.clientY);
  };

  const backdropOpacity = Math.max(0.15, 0.72 * (1 - Math.min(dragY, 260) / 320));

  return (
    <div
      style={{ backgroundColor: `rgba(0, 0, 0, ${backdropOpacity})` }}
      className="fixed inset-0 z-40 flex items-end justify-center backdrop-blur-md animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          transform: `translate3d(0, ${dragY}px, 0)`,
          transition: isDragging ? 'none' : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
          paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))',
          willChange: 'transform',
        }}
        className={`flex max-h-[88vh] w-full max-w-lg flex-col rounded-t-[28px] bg-zinc-950/95 px-5 pt-2 text-white backdrop-blur-2xl ${isDragging ? '' : 'animate-slideUp'}`}
      >
        <div
          onPointerDown={handlePointerDown}
          onTouchStart={(e) => beginVerticalDrag(e.touches[0]?.clientY ?? null)}
          className="cursor-grab py-3 touch-none active:cursor-grabbing"
          aria-label="Arrastar para baixo para fechar"
        >
          <div className="mx-auto h-1.5 w-12 rounded-full bg-white/25" />
        </div>

        <div className="flex items-start justify-between gap-2 pb-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="truncate text-base font-semibold">{pass.name}</h3>
              {pass.frozen && (
                <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-bold uppercase text-amber-300">
                  <Lock className="h-2.5 w-2.5" /> Congelado
                </span>
              )}
            </div>
            <p className={`text-xs ${muted}`}>{pass.issuer} • Final {pass.last4}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsEditing((v) => !v)}
              className={`flex h-9 w-9 items-center justify-center rounded-full ${isEditing ? 'bg-sky-500/20 text-sky-400' : 'bg-white/10 hover:bg-white/20'}`}
            >
              <Pencil className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain py-3 space-y-3.5" style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}>
          {isEditing && (
            <form onSubmit={handleSaveEdit} className={`space-y-3 rounded-2xl p-3 ${rowBg}`}>
              <p className={`text-[10px] font-semibold uppercase tracking-wider ${muted}`}>Editar informações</p>
              <div className="grid grid-cols-2 gap-2">
                <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} placeholder="Nome do cartão" className="w-full rounded-xl bg-black/50 px-2.5 py-2 text-xs focus:outline-none" />
                <input type="text" value={editIssuer} onChange={(e) => setEditIssuer(e.target.value)} placeholder="Emissor" className="w-full rounded-xl bg-black/50 px-2.5 py-2 text-xs focus:outline-none" />
              </div>
              <div className="flex items-center gap-2">
                {GRADIENT_PRESETS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setEditGradient(g.id)}
                    className={`h-7 w-7 rounded-full bg-gradient-to-br ${g.class} transition ${editGradient === g.id ? 'scale-110 ring-2 ring-white' : 'opacity-70 hover:opacity-100'}`}
                  />
                ))}
              </div>
              <button type="submit" className="w-full rounded-xl bg-sky-500 py-2 text-xs font-semibold text-white hover:bg-sky-400">
                Salvar alterações
              </button>
            </form>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className={`rounded-2xl p-2.5 ${rowBg}`}>
              <p className={`text-[9px] uppercase tracking-wider ${muted}`}>Final</p>
              <p className="font-mono text-xs font-semibold">•••• {pass.last4}</p>
            </div>
            <div className={`rounded-2xl p-2.5 ${rowBg}`}>
              <p className={`text-[9px] uppercase tracking-wider ${muted}`}>Validade</p>
              <p className="font-mono text-xs font-semibold">{pass.expiry}</p>
            </div>
            <div className={`rounded-2xl p-2.5 ${rowBg}`}>
              <p className={`text-[9px] uppercase tracking-wider ${muted}`}>Titular</p>
              <p className="truncate text-xs font-semibold">{pass.holder.split(' ')[0]}</p>
            </div>
          </div>

          <button type="button" onClick={() => onToggleFreeze(pass.id)} className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-3 transition ${rowBg}`}>
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${pass.frozen ? 'bg-amber-500/20 text-amber-400' : 'bg-white/10 text-zinc-400'}`}>
                {pass.frozen ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold">Congelar cartão</p>
                <p className={`text-[10px] ${muted}`}>{pass.frozen ? 'Bloqueado temporariamente' : 'Bloqueio temporário de segurança'}</p>
              </div>
            </div>
            <div className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${pass.frozen ? 'bg-amber-500' : 'bg-zinc-700'}`}>
              <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform duration-300 ${pass.frozen ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
          </button>

          <button type="button" onClick={() => onSetDefault(pass.id)} className={`flex w-full items-center justify-between rounded-2xl px-3.5 py-3 transition ${rowBg}`}>
            <div className="flex items-center gap-2.5">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full ${isDefault ? 'bg-amber-400/20 text-amber-400' : 'bg-white/10 text-zinc-400'}`}>
                <Star className={`h-4 w-4 ${isDefault ? 'fill-amber-400 scale-110' : ''}`} />
              </div>
              <div className="text-left">
                <p className="text-xs font-semibold">Cartão principal / padrão</p>
                <p className={`text-[10px] ${muted}`}>{isDefault ? 'Usado automaticamente ao aproximar' : 'Toque para definir como principal'}</p>
              </div>
            </div>
            <div className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-300 ${isDefault ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
              <span className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white transition-transform duration-300 ${isDefault ? 'translate-x-4' : 'translate-x-0'}`} />
            </div>
          </button>

          <div>
            <p className={`mb-2 text-[10px] font-semibold uppercase tracking-wider ${muted}`}>
              Últimas movimentações {transactions.length > 0 && `(${transactions.length} nova${transactions.length > 1 ? 's' : ''})`}
            </p>
            <div className="space-y-1.5">
              {allTransactions.map((tx) => (
                <div key={tx.id} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${rowBg}`}>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/5">
                    <TransactionIcon kind={tx.icon} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{tx.title}</p>
                    <p className={`text-[10px] ${muted}`}>{tx.date}</p>
                  </div>
                  <span className={`font-mono text-xs font-semibold ${tx.positive ? 'text-emerald-400' : ''}`}>{tx.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-2 flex items-center gap-2 pt-2">
          <button
            type="button"
            disabled={pass.frozen}
            onClick={() => onPay(pass)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-xs font-semibold transition active:scale-[0.98] ${
              pass.frozen ? 'cursor-not-allowed bg-zinc-800 text-zinc-500' : 'bg-sky-500 text-white hover:bg-sky-400'
            }`}
          >
            {pass.frozen ? <><Lock className="h-4 w-4" /> Cartão congelado</> : pass.type === 'ticket' ? <><QrCode className="h-4 w-4" /> Exibir QR Code</> : <><Nfc className="h-4 w-4" /> Aproximar para pagar</>}
          </button>
          <button
            type="button"
            onClick={() => {
              onRemove(pass.id);
              onClose();
            }}
            className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/15 text-red-400 transition hover:bg-red-500/25"
            title="Remover passe"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function NfcPaymentModal({ open, pass, soundEnabled, onToggleSound, onClose, onCompleted }) {
  const [step, setStep] = useState('auth');
  const [bioMode, setBioMode] = useState('finger');
  const [amountInput, setAmountInput] = useState('42,90');
  const [merchantInput, setMerchantInput] = useState('Cafeteria Demo');
  const timerRef = useRef(null);

  useEffect(() => {
    if (open && pass) {
      setStep('auth');
      setAmountInput(pass.type === 'transit' ? '5,00' : '42,90');
      setMerchantInput(pass.type === 'transit' ? 'Estação Metrô • Catraca' : 'Cafeteria Demo');
    } else if (timerRef.current) clearTimeout(timerRef.current);
    return () => timerRef.current && clearTimeout(timerRef.current);
  }, [open, pass]);

  if (!open || !pass) return null;

  const preset = GRADIENT_PRESETS.find((g) => g.id === pass.gradientId) || GRADIENT_PRESETS[0];
  const formattedAmount = `R$ ${amountInput.trim() || '0,00'}`;

  const triggerScan = () => {
    if (step !== 'auth' || pass.frozen) return;
    if (soundEnabled) playSubtleChime('scan');
    setStep('scanning');
    timerRef.current = setTimeout(() => {
      if (soundEnabled) playSubtleChime('success');
      setStep('success');
      const now = new Date();
      const timeStr = now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      onCompleted?.(
        pass.id,
        {
          id: `tx-${Date.now()}`,
          title: merchantInput.trim() || 'Pagamento NFC',
          date: `Agora • ${timeStr}`,
          amount: formattedAmount,
          icon: pass.type === 'transit' ? 'transit' : pass.type === 'meal' ? 'meal' : 'shop',
        },
        `Pagamento de ${formattedAmount} registrado`
      );
    }, 1700);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-black/95 px-6 backdrop-blur-xl animate-fadeIn"
      style={{
        paddingTop: 'calc(1.5rem + env(safe-area-inset-top, 0px))',
        paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
      }}
    >
      <div className="flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Google Wallet NFC</span>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onToggleSound} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20">
            {soundEnabled ? <Volume2 className="h-4 w-4 text-emerald-400" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-200 hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className={`flex w-60 items-center justify-between rounded-2xl bg-gradient-to-br ${preset.class} ${preset.text} px-4 py-3`}>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{pass.name}</p>
          <p className="font-mono text-[10px] opacity-80">•••• {pass.last4}</p>
        </div>
        <NetworkLogo network={pass.network} darkText={preset.text === 'text-zinc-950'} />
      </div>

      <div className="flex w-full max-w-sm flex-col items-center text-center">
        {pass.type === 'ticket' ? (
          <>
            <FakeQrCode seed={pass.id + pass.last4} sizeClass="h-44 w-44" />
            <h3 className="mt-5 text-lg font-semibold text-white">{pass.name}</h3>
            <p className="mt-0.5 text-xs text-zinc-400">{pass.seat} • {pass.expiry}</p>
            <p className="mt-1 font-mono text-xs text-sky-400">{pass.mockNumber}</p>
          </>
        ) : step === 'auth' ? (
          <>
            <div className="mb-5 w-full space-y-2.5">
              <div className="flex items-center justify-center gap-1 rounded-2xl bg-white/[0.06] px-4 py-2.5">
                <span className="font-mono text-base font-semibold text-zinc-400">R$</span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-28 bg-transparent text-center font-mono text-2xl font-bold text-white focus:outline-none"
                />
              </div>
              <div className="flex items-center justify-center gap-2">
                {['15,00', '42,90', '120,00'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountInput(val)}
                    className={`rounded-full px-3 py-1 font-mono text-xs font-medium transition ${amountInput === val ? 'bg-sky-500/25 text-sky-300' : 'bg-white/5 text-zinc-400 hover:bg-white/10'}`}
                  >
                    R$ {val}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={merchantInput}
                onChange={(e) => setMerchantInput(e.target.value)}
                placeholder="Nome do estabelecimento"
                className="w-full rounded-xl bg-white/[0.06] px-3 py-2 text-center text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none"
              />
            </div>

            <div className="mb-5 inline-flex items-center rounded-full bg-white/5 p-1">
              <button type="button" onClick={() => setBioMode('finger')} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${bioMode === 'finger' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
                <Fingerprint className="h-3.5 w-3.5" /> Digital
              </button>
              <button type="button" onClick={() => setBioMode('face')} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${bioMode === 'face' ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'}`}>
                <ScanFace className="h-3.5 w-3.5" /> Facial
              </button>
            </div>

            <button type="button" onClick={triggerScan} className="group relative flex h-24 w-24 items-center justify-center rounded-full bg-sky-500/15 text-sky-400 transition hover:scale-105 active:scale-95">
              <span className="absolute inset-0 animate-ping rounded-full bg-sky-400/20" />
              {bioMode === 'face' ? <ScanFace className="relative h-10 w-10" /> : <Fingerprint className="relative h-10 w-10" />}
            </button>
            <p className="mt-4 text-xs font-medium text-zinc-300">Toque para confirmar e aproximar</p>
          </>
        ) : step === 'scanning' ? (
          <div className="flex flex-col items-center py-6">
            <div className="relative flex h-28 w-28 items-center justify-center">
              <span className="absolute inset-0 animate-ping rounded-full bg-sky-500/25" />
              <span className="absolute inset-3 animate-pulse rounded-full bg-sky-500/20" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-sky-500 text-white">
                <Nfc className="h-8 w-8" />
              </div>
            </div>
            <h3 className="mt-4 text-base font-semibold text-white">Aproxime do leitor</h3>
            <p className="mt-1 text-xs text-zinc-400">{formattedAmount} • {merchantInput || 'Pagamento NFC'}</p>
          </div>
        ) : (
          <div className="flex flex-col items-center py-6 animate-popIn">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-11 w-11" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-white">Pagamento concluído</h3>
            <p className="mt-1 font-mono text-sm font-bold text-emerald-400">{formattedAmount}</p>
            <p className="mt-0.5 text-xs text-zinc-400">{merchantInput || 'Pagamento NFC'}</p>
          </div>
        )}
      </div>

      <button type="button" onClick={onClose} className="w-full max-w-md rounded-2xl bg-white/10 py-3 text-xs font-semibold text-white transition hover:bg-white/20">
        {step === 'success' ? 'Concluir' : 'Cancelar'}
      </button>
    </div>
  );
}

function AddPassDrawer({ open, onClose, onAdd }) {
  const [type, setType] = useState('card');
  const [cardFunction, setCardFunction] = useState('Crédito');
  const [mealFunction, setMealFunction] = useState('Refeição (VR)');
  const [name, setName] = useState('');
  const [issuer, setIssuer] = useState('');
  const [holder, setHolder] = useState('');
  const [last4, setLast4] = useState('');
  const [expiry, setExpiry] = useState('12/31');
  const [cvv, setCvv] = useState('');
  const [tier, setTier] = useState('BLACK');
  const [network, setNetwork] = useState('Mastercard');
  const [mealNetwork, setMealNetwork] = useState('Caju');
  const [gradientId, setGradientId] = useState('teal');
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef(null);
  const dragYRef = useRef(0);
  const isDraggingRef = useRef(false);

  useEffect(() => {
    if (open) {
      setDragY(0);
      dragYRef.current = 0;
      isDraggingRef.current = false;
      setIsDragging(false);
      dragStartRef.current = null;
    }
  }, [open]);

  useEffect(() => {
    const handleWindowMove = (e) => {
      if (!isDraggingRef.current || dragStartRef.current == null) return;
      const clientY = e.touches ? e.touches[0]?.clientY : e.clientY;
      if (clientY == null) return;
      if (e.cancelable) e.preventDefault();
      const dy = Math.max(0, clientY - dragStartRef.current);
      dragYRef.current = dy;
      setDragY(dy);
    };

    const handleWindowEnd = () => {
      if (!isDraggingRef.current) return;
      const finalDy = dragYRef.current;
      isDraggingRef.current = false;
      dragStartRef.current = null;
      dragYRef.current = 0;
      setIsDragging(false);
      setDragY(0);
      if (finalDy > 110) onClose();
    };

    window.addEventListener('pointermove', handleWindowMove, { passive: false });
    window.addEventListener('pointerup', handleWindowEnd);
    window.addEventListener('pointercancel', handleWindowEnd);
    window.addEventListener('touchmove', handleWindowMove, { passive: false });
    window.addEventListener('touchend', handleWindowEnd);
    window.addEventListener('touchcancel', handleWindowEnd);

    return () => {
      window.removeEventListener('pointermove', handleWindowMove);
      window.removeEventListener('pointerup', handleWindowEnd);
      window.removeEventListener('pointercancel', handleWindowEnd);
      window.removeEventListener('touchmove', handleWindowMove);
      window.removeEventListener('touchend', handleWindowEnd);
      window.removeEventListener('touchcancel', handleWindowEnd);
    };
  }, [onClose]);

  if (!open) return null;

  const BRANDS = ['Mastercard', 'Visa', 'Elo', 'Amex', 'Hipercard', 'Cabal', 'Banescard'];
  const MEAL_BRANDS = ['Alelo', 'Pluxee / Sodexo', 'Ticket', 'VR', 'Caju', 'Flash', 'Swile'];
  const FUNCTIONS = ['Crédito', 'Débito', 'Múltiplo'];
  const MEAL_FUNCTIONS = ['Refeição (VR)', 'Alimentação (VA)', 'Flexível'];

  const beginVerticalDrag = (clientY) => {
    if (clientY == null) return;
    dragStartRef.current = clientY;
    dragYRef.current = 0;
    isDraggingRef.current = true;
    setDragY(0);
    setIsDragging(true);
  };

  const handlePointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    beginVerticalDrag(e.clientY);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanName = name.trim() || (type === 'card' ? `Cartão ${cardFunction}` : type === 'meal' ? mealFunction : type === 'transit' ? 'Passe Urbano' : 'Ingresso Evento');
    const cleanIssuer = issuer.trim() || (type === 'card' ? 'Banco Demo' : type === 'meal' ? mealNetwork : type === 'transit' ? 'Mobilidade' : 'Arena Central');
    const cleanLast4 = last4.replace(/\D/g, '').slice(-4) || (type === 'ticket' ? `${String.fromCharCode(65 + Math.floor(Math.random() * 10))}${Math.floor(10 + Math.random() * 89)}` : String(Math.floor(1000 + Math.random() * 8999)));

    onAdd({
      id: `pass-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type,
      name: cleanName,
      issuer: cleanIssuer,
      network: type === 'card' ? network : type === 'meal' ? mealNetwork : type === 'transit' ? 'NFC Transit' : 'Ingresso Digital',
      last4: cleanLast4,
      holder: holder.trim().toUpperCase() || 'LUCAS MENDES',
      expiry: expiry.trim() || (type === 'transit' ? 'ATIVO' : type === 'ticket' ? 'EM BREVE' : '12/31'),
      gradientId,
      tier: type === 'card' ? tier.trim().toUpperCase() || 'STANDARD' : type === 'meal' ? 'BENEFÍCIO' : type === 'transit' ? 'EXPRESS' : 'VIP',
      tag: type === 'card' ? `${cardFunction}` : type === 'meal' ? `${mealFunction}` : type === 'transit' ? 'Transporte' : 'Ingresso • QR Code',
      mockNumber: type === 'card' || type === 'meal' ? `••••  ••••  ••••  ${cleanLast4}` : type === 'transit' ? `ID 4410  ${cleanLast4}` : `TK-2026-${cleanLast4}`,
      mockCvv: cvv.replace(/\D/g, '').slice(0, 4) || String(Math.floor(100 + Math.random() * 899)),
      zone: 'Zonas 1 — 4',
      seat: 'Setor Único • Portão 01',
    });

    setName('');
    setIssuer('');
    setHolder('');
    setLast4('');
    setCvv('');
    onClose();
  };

  const backdropOpacity = Math.max(0.15, 0.72 * (1 - Math.min(dragY, 260) / 320));

  return (
    <div
      style={{ backgroundColor: `rgba(0, 0, 0, ${backdropOpacity})` }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 backdrop-blur-md animate-fadeIn"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        style={{
          transform: `translate3d(0, ${dragY}px, 0)`,
          transition: isDragging ? 'none' : 'transform 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
          paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-y',
          willChange: 'transform',
        }}
        className={`w-full max-w-md max-h-[90vh] overflow-y-auto overscroll-contain rounded-t-[28px] sm:rounded-[28px] bg-zinc-950/95 px-6 pt-2 text-white backdrop-blur-2xl ${isDragging ? '' : 'animate-slideUp'}`}
      >
        <div
          onPointerDown={handlePointerDown}
          onTouchStart={(e) => beginVerticalDrag(e.touches[0]?.clientY ?? null)}
          className="cursor-grab py-3 touch-none active:cursor-grabbing"
          aria-label="Arrastar para baixo para fechar"
        >
          <div className="mx-auto h-1.5 w-12 rounded-full bg-white/25" />
        </div>

        <div className="mb-4 flex items-center justify-between pt-1">
          <div>
            <h2 className="text-base font-semibold">Adicionar à Carteira</h2>
            <p className="text-xs text-zinc-400">Cartão, VR/VA, transporte ou ingresso.</p>
          </div>
          <button type="button" onClick={onClose} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-zinc-300 hover:bg-white/20">
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { id: 'card', label: 'Cartão', icon: CreditCard },
              { id: 'meal', label: 'VR / VA', icon: Utensils },
              { id: 'transit', label: 'Transporte', icon: TrainFront },
              { id: 'ticket', label: 'Ingresso', icon: Ticket },
            ].map((opt) => {
              const Icon = opt.icon;
              const active = type === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setType(opt.id)}
                  className={`flex flex-col items-center gap-1 rounded-2xl py-2.5 text-[11px] font-medium transition ${active ? 'bg-sky-500/20 text-sky-200' : 'bg-white/[0.05] text-zinc-400 hover:bg-white/10'}`}
                >
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>

          {type === 'card' && (
            <div className="grid grid-cols-3 gap-2">
              {FUNCTIONS.map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => setCardFunction(fn)}
                  className={`rounded-xl py-1.5 text-[11px] font-medium transition ${cardFunction === fn ? 'bg-sky-500/20 text-sky-200' : 'bg-white/[0.05] text-zinc-400 hover:bg-white/10'}`}
                >
                  {fn}
                </button>
              ))}
            </div>
          )}

          {type === 'meal' && (
            <div className="grid grid-cols-3 gap-2">
              {MEAL_FUNCTIONS.map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => setMealFunction(fn)}
                  className={`rounded-xl py-1.5 text-[11px] font-medium transition ${mealFunction === fn ? 'bg-amber-500/20 text-amber-200' : 'bg-white/[0.05] text-zinc-400 hover:bg-white/10'}`}
                >
                  {fn}
                </button>
              ))}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-400">Nome</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder={type === 'meal' ? 'Ex.: Vale Refeição' : 'Ex.: Gold Card'} className="w-full rounded-xl bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none" />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-400">Emissor / Local</label>
              <input type="text" value={issuer} onChange={(e) => setIssuer(e.target.value)} placeholder={type === 'meal' ? 'Ex.: Caju / Alelo' : 'Ex.: NovaBank'} className="w-full rounded-xl bg-white/[0.06] px-3 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none" />
            </div>
          </div>

          {(type === 'card' || type === 'meal') && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-400">Titular</label>
                  <input type="text" value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="LUCAS MENDES" className="w-full rounded-xl bg-white/[0.06] px-3 py-2 text-xs uppercase text-white placeholder:text-zinc-600 focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-400">{type === 'meal' ? 'Categoria' : 'Nível'}</label>
                  <input type="text" value={tier} onChange={(e) => setTier(e.target.value)} placeholder="BLACK, GOLD..." className="w-full rounded-xl bg-white/[0.06] px-3 py-2 text-xs uppercase text-white placeholder:text-zinc-600 focus:outline-none" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-400">4 últimos</label>
                  <input type="text" inputMode="numeric" maxLength={4} value={last4} onChange={(e) => setLast4(e.target.value.replace(/\D/g, ''))} placeholder="1234" className="w-full rounded-xl bg-white/[0.06] px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-400">Validade</label>
                  <input type="text" maxLength={5} value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="MM/AA" className="w-full rounded-xl bg-white/[0.06] px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:outline-none" />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-zinc-400">CVV Demo</label>
                  <input type="text" inputMode="numeric" maxLength={4} value={cvv} onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))} placeholder="842" className="w-full rounded-xl bg-white/[0.06] px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 focus:outline-none" />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-zinc-400">{type === 'meal' ? 'Operadora / Bandeira' : 'Bandeira'}</label>
                <div className="flex flex-wrap gap-1.5">
                  {(type === 'meal' ? MEAL_BRANDS : BRANDS).map((brand) => {
                    const selected = type === 'meal' ? mealNetwork === brand : network === brand;
                    return (
                      <button
                        key={brand}
                        type="button"
                        onClick={() => (type === 'meal' ? setMealNetwork(brand) : setNetwork(brand))}
                        className={`rounded-xl px-2.5 py-1.5 text-[11px] font-medium transition ${selected ? 'bg-white/20 text-white' : 'bg-white/[0.05] text-zinc-400 hover:bg-white/10'}`}
                      >
                        {brand}
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="mb-2 block text-[11px] font-medium text-zinc-400">Cor / Estilo</label>
            <div className="flex items-center gap-2.5">
              {GRADIENT_PRESETS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGradientId(g.id)}
                  className={`h-8 w-8 rounded-full bg-gradient-to-br ${g.class} transition ${gradientId === g.id ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-zinc-950' : 'opacity-75 hover:opacity-100'}`}
                />
              ))}
            </div>
          </div>

          <button type="submit" className="w-full rounded-2xl bg-white py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200 active:scale-[0.98]">
            Salvar na Carteira
          </button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [detailPassId, setDetailPassId] = useState(null);
  const [nfcPass, setNfcPass] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [toast, setToast] = useState(null);

  const [passes, setPasses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PASSES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_PASSES;
  });

  const [transactionsByPass, setTransactionsByPass] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TX);
      if (saved) return JSON.parse(saved) || {};
    } catch {}
    return {};
  });

  const [defaultPassId, setDefaultPassId] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEY_DEFAULT) || INITIAL_PASSES[0].id;
    } catch {
      return INITIAL_PASSES[0].id;
    }
  });

  const [selectedId, setSelectedId] = useState(() => defaultPassId || passes[0]?.id || null);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_PASSES, JSON.stringify(passes)); } catch {}
  }, [passes]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_TX, JSON.stringify(transactionsByPass)); } catch {}
  }, [transactionsByPass]);

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY_DEFAULT, defaultPassId || ''); } catch {}
  }, [defaultPassId]);

  useEffect(() => {
    if (!passes.some((p) => p.id === selectedId) && passes[0]) {
      setSelectedId(defaultPassId && passes.some((p) => p.id === defaultPassId) ? defaultPassId : passes[0].id);
    }
  }, [passes, selectedId, defaultPassId]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast((prev) => (prev === msg ? null : prev)), 2500);
  }, []);

  const selectedIndex = Math.max(0, passes.findIndex((p) => p.id === selectedId));
  const selectedPass = passes[selectedIndex] || passes.find((p) => p.id === defaultPassId) || passes[0];
  const stackedPasses = passes.filter((p) => p.id !== selectedPass?.id);
  const detailPass = detailPassId ? passes.find((p) => p.id === detailPassId) || null : null;

  const selectNextCard = () => {
    if (passes.length <= 1) return;
    setSelectedId(passes[(selectedIndex + 1) % passes.length].id);
  };

  const selectPrevCard = () => {
    if (passes.length <= 1) return;
    setSelectedId(passes[(selectedIndex - 1 + passes.length) % passes.length].id);
  };

  return (
    <div
      onDragStart={(e) => e.preventDefault()}
      className="fixed inset-0 h-[100dvh] w-screen font-sans flex flex-col overflow-hidden select-none touch-none bg-[#000000] text-zinc-100"
    >
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { transform: translateY(100%); opacity: 0.7; } to { transform: translateY(0); opacity: 1; } }
        @keyframes popIn { 0% { transform: scale(0.75); opacity: 0; } 70% { transform: scale(1.06); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        .animate-fadeIn { animation: fadeIn 0.25s ease-out both; }
        .animate-slideUp { animation: slideUp 0.3s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .animate-popIn { animation: popIn 0.4s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>

      <div className="mx-auto flex h-full w-full max-w-lg flex-col overflow-hidden bg-[#000000]">
        <header
          className="relative z-30 flex items-center justify-between px-5 pb-4 shrink-0"
          style={{ paddingTop: 'calc(1.25rem + env(safe-area-inset-top, 0px))' }}
        >
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-teal-400 to-sky-500 text-zinc-950">
              <CreditCard className="h-4 w-4" />
            </div>
            <span className="text-xl font-semibold tracking-tight">Wallet</span>
          </div>
        </header>

        <main
          className="flex-1 px-5 pb-24 overflow-hidden"
        >
          {selectedPass && (
            <section className="mt-1">
              <WalletCard
                pass={selectedPass}
                isDefault={selectedPass.id === defaultPassId}
                isFeatured={true}
                onClick={() => setDetailPassId(selectedPass.id)}
                onSwipeLeft={selectNextCard}
                onSwipeRight={selectPrevCard}
              />

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={selectedPass.frozen}
                  onClick={() => setNfcPass(selectedPass)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-xs font-semibold transition active:scale-[0.98] ${
                    selectedPass.frozen ? 'cursor-not-allowed bg-zinc-800 text-zinc-500' : 'bg-sky-500 text-white hover:bg-sky-400'
                  }`}
                >
                  {selectedPass.frozen ? <Lock className="h-4 w-4" /> : selectedPass.type === 'ticket' ? <QrCode className="h-4 w-4" /> : <Nfc className="h-4 w-4" />}
                  {selectedPass.frozen ? 'Cartão congelado' : selectedPass.type === 'ticket' ? 'Exibir QR Code' : 'Aproximar para pagar'}
                </button>
                <button
                  type="button"
                  onClick={() => setDetailPassId(selectedPass.id)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.08] text-zinc-200 backdrop-blur-md transition active:scale-95 hover:bg-white/[0.14]"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </section>
          )}

          {stackedPasses.length > 0 && (
            <section className="mt-6">
              <div className="mb-2.5 flex items-center justify-between px-1 text-[10px] font-medium text-zinc-400">
                <span className="uppercase tracking-wider">Cartões e passes</span>
                <span>Toque para elevar</span>
              </div>

              <div
                className="relative w-full"
                style={{ minHeight: `${190 + (stackedPasses.length - 1) * 58}px` }}
              >
                {stackedPasses.map((pass, idx) => (
                  <div
                    key={pass.id}
                    className="absolute inset-x-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5"
                    style={{
                      top: `${idx * 58}px`,
                      zIndex: idx + 1,
                      transform: `scale(${1 - (stackedPasses.length - 1 - idx) * 0.02})`,
                    }}
                  >
                    <WalletCard
                      pass={pass}
                      isDefault={pass.id === defaultPassId}
                      onClick={() => setSelectedId(pass.id)}
                      onSwipeUp={() => setSelectedId(pass.id)}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>

        <button
          type="button"
          onClick={() => setShowAdd(true)}
          style={{ bottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
          className="fixed right-5 z-40 inline-flex items-center gap-2 rounded-full bg-white/95 px-5 py-3.5 text-xs font-semibold text-zinc-950 shadow-lg shadow-black/50 backdrop-blur-xl transition hover:bg-white active:scale-95"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Adicionar à Carteira
        </button>
      </div>

      <PassDetailsDrawer
        pass={detailPass}
        isDefault={detailPass?.id === defaultPassId}
        transactions={detailPass ? transactionsByPass[detailPass.id] || [] : []}
        onClose={() => setDetailPassId(null)}
        onSetDefault={(id) => {
          setDefaultPassId((prev) => {
            const next = prev === id ? '' : id;
            if (next) {
              setSelectedId(next);
              showToast('Cartão principal movido para o topo');
            } else {
              showToast('Cartão principal removido');
            }
            return next;
          });
        }}
        onToggleFreeze={(id) => {
          setPasses((prev) =>
            prev.map((p) => {
              if (p.id !== id) return p;
              const nextFrozen = !p.frozen;
              showToast(nextFrozen ? `"${p.name}" congelado` : `"${p.name}" desbloqueado`);
              return { ...p, frozen: nextFrozen };
            })
          );
        }}
        onUpdatePass={(id, patch) => {
          setPasses((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
          showToast('Cartão atualizado');
        }}
        onPay={(p) => {
          setDetailPassId(null);
          setNfcPass(p);
        }}
        onRemove={(id) => {
          if (passes.length <= 1) {
            showToast('Mantenha ao menos 1 passe');
            return;
          }
          const target = passes.find((p) => p.id === id);
          setPasses((prev) => prev.filter((p) => p.id !== id));
          if (target) showToast(`"${target.name}" removido`);
        }}
      />

      <NfcPaymentModal
        open={!!nfcPass}
        pass={nfcPass}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((v) => !v)}
        onClose={() => setNfcPass(null)}
        onCompleted={(passId, tx, msg) => {
          setTransactionsByPass((prev) => ({ ...prev, [passId]: [tx, ...(prev[passId] || [])] }));
          showToast(msg);
        }}
      />

      <AddPassDrawer
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={(newPass) => {
          setPasses((prev) => [newPass, ...prev]);
          showToast(`"${newPass.name}" adicionado`);
        }}
      />

      {toast && (
        <div
          style={{ bottom: 'calc(5.2rem + env(safe-area-inset-bottom, 0px))' }}
          className="pointer-events-none fixed left-1/2 z-50 -translate-x-1/2 rounded-full bg-white/15 px-4 py-2 text-xs font-medium text-white backdrop-blur-xl animate-fadeIn"
        >
          {toast}
        </div>
      )}
    </div>
  );
}