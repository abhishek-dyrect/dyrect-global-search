import React, { useState, useEffect, useRef } from 'react';
import { MODULES, FILTER_ATTRS, moduleByKey, attrByKey, type FilterRule, type Module, type Record as SearchRecord } from '../data';

// ── Icons ──────────────────────────────────────────────────────────────────
const SearchIcon = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7">
    <circle cx="9" cy="9" r="6"/><path d="m13.5 13.5 3.5 3.5"/>
  </svg>
);
const EverywhereIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
    <circle cx="9" cy="9" r="6.2"/><path d="M2.8 9h12.4M9 2.8c1.7 1.8 2.6 4 2.6 6.2S10.7 13.4 9 15.2C7.3 13.4 6.4 11.2 6.4 9S7.3 4.6 9 2.8Z"/>
    <path d="m14 14 3 3"/>
  </svg>
);
const ChevronIcon = () => (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="m4 6 4 4 4-4"/>
  </svg>
);
const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M8 3v10M3 8h10"/>
  </svg>
);
const FilterIcon = () => (
  <svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M2.5 4.5h13M5 9h8M7.5 13.5h3"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="m3.5 8.5 3 3 6-7"/>
  </svg>
);
const XIcon = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M4 4l8 8M12 4l-8 8"/>
  </svg>
);
const ExpandIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M7 2.5H2.5V7M11 2.5h4.5V7M7 15.5H2.5V11M11 15.5h4.5V11"/>
  </svg>
);
const CollapseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6">
    <path d="M2.5 6H6V2.5M15.5 6H12V2.5M2.5 12H6v3.5M15.5 12H12v3.5"/>
  </svg>
);
const OpenIcon = () => (
  <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M6 3h7v7M13 3 7 9M11 9v4H3V5h4"/>
  </svg>
);

const ModuleIcon = ({ k, size = 17 }: { k: string; size?: number }) => {
  const props = { width: size, height: size, fill: "none", stroke: "currentColor", strokeWidth: "1.6" };
  switch (k) {
    case 'customers':      return <svg viewBox="0 0 20 20" {...props}><circle cx="10" cy="7" r="3"/><path d="M4 16c.7-3 3-4.5 6-4.5S15.3 13 16 16"/></svg>;
    case 'registrations':  return <svg viewBox="0 0 20 20" {...props}><path d="M10 2.5 16 5v5c0 4-2.7 6.4-6 7.5C6.7 16.4 4 14 4 10V5l6-2.5Z"/><path d="m7.5 10 1.7 1.7L13 8"/></svg>;
    case 'tickets':        return <svg viewBox="0 0 20 20" {...props}><circle cx="10" cy="10" r="6.5"/><path d="M6 6l1.6 1.6M14 6l-1.6 1.6M6 14l1.6-1.6M14 14l-1.6-1.6"/></svg>;
    case 'workorders':     return <svg viewBox="0 0 20 20" {...props}><path d="M12.5 3.5a3 3 0 0 0 3.8 3.8l-2 2-1.8-1.8 2-2A3 3 0 0 0 12.5 3.5Z"/><path d="m11 8-6 6a1.8 1.8 0 0 0 2.5 2.5l6-6"/></svg>;
    case 'invoices':       return <svg viewBox="0 0 20 20" {...props}><path d="M5 3h10v14l-2.2-1.4L10.6 17 8.4 15.6 6.2 17 5 16V3Z"/><path d="M8 7h4M8 10h4"/></svg>;
    case 'estimates':      return <svg viewBox="0 0 20 20" {...props}><path d="M5 3h7l3 3v11H5V3Z"/><path d="M12 3v3h3M7.5 11h5M7.5 13.5h3"/></svg>;
    case 'shipments':      return <svg viewBox="0 0 20 20" {...props}><path d="M3 6h8v8H3zM11 8h3.5l2 2.5V14H11z"/><circle cx="6" cy="15" r="1.4"/><circle cx="14" cy="15" r="1.4"/></svg>;
    case 'products':       return <svg viewBox="0 0 20 20" {...props}><path d="m10 2.5 6.5 3.5v8L10 17.5 3.5 14V6L10 2.5Z"/><path d="M3.5 6 10 9.5 16.5 6M10 9.5v8"/></svg>;
    default:               return <EverywhereIcon size={size} />;
  }
};

// ── Module badge colour map ─────────────────────────────────────────────────
const MODULE_TINT: Record<string, { bg: string; color: string }> = {
  customers:     { bg: '#EAF2FF', color: '#2563EB' },
  registrations: { bg: '#EAF8F0', color: '#0E9F5B' },
  tickets:       { bg: '#E9EDFE', color: '#2437F6' },
  workorders:    { bg: '#FFF1E6', color: '#C2620B' },
  invoices:      { bg: '#F3EEFE', color: '#7C3AED' },
  estimates:     { bg: '#FEF3C7', color: '#92660A' },
  shipments:     { bg: '#E8F6F8', color: '#0E7C86' },
  products:      { bg: '#FCE9F1', color: '#BE185D' },
};

// ── Status pill ─────────────────────────────────────────────────────────────
const STATUS_STYLE: Record<string, { bg: string; color: string; dot: string }> = {
  open:    { bg: '#E0EAFE', color: '#1D4ED8', dot: '#3B82F6' },
  active:  { bg: '#E6F8EE', color: '#047A3D', dot: '#0ABE52' },
  pending: { bg: '#FEF3C7', color: '#92660A', dot: '#F59E0B' },
  closed:  { bg: '#F1F5F9', color: '#64748B', dot: '#94A3B8' },
  paid:    { bg: '#E6F8EE', color: '#047A3D', dot: '#0ABE52' },
};
function StatusPill({ status }: { status: string }) {
  const st = STATUS_STYLE[status.toLowerCase()] || STATUS_STYLE.closed;
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:5, height:22, padding:'0 9px',
      borderRadius:999, fontSize:11.5, fontWeight:600, background:st.bg, color:st.color }}>
      <span style={{ width:6, height:6, borderRadius:'50%', background:st.dot, display:'inline-block' }}/>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// ── Highlight match ─────────────────────────────────────────────────────────
function highlight(text: string, query: string): React.ReactNode {
  if (!query) return text;
  try {
    const re = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(re);
    return parts.map((p, i) =>
      re.test(p) ? <mark key={i} style={{ background:'#FDEFA0', color:'inherit', borderRadius:2, padding:'0 1px' }}>{p}</mark> : p
    );
  } catch { return text; }
}

// ── Types for search options ────────────────────────────────────────────────
export interface SearchOptions {
  context?: string;
  excludeIds?: string[];
  actionLabel?: string;
  placeholder?: string;
  initialQuery?: string;
  openScope?: boolean;
  openFilter?: boolean;
  initialFilters?: FilterRule[];
  expanded?: boolean;
  loadingMs?: number;
  forceEmpty?: boolean;
  longText?: boolean;
  onSelect?: (rec: SearchRecord, moduleKey: string) => void;
}

// ── Skeleton ────────────────────────────────────────────────────────────────
function Skeleton() {
  const widths = ['62%', '48%', '70%', '40%', '56%'];
  return (
    <div>
      <div style={SECTION_LBL_STYLE}>Searching…</div>
      {widths.map((w, i) => (
        <div key={i} style={{ display:'flex', alignItems:'center', gap:13, padding:'11px 12px' }}>
          <div style={{ ...SK_BASE, width:50, height:24, flexShrink:0 }}/>
          <div style={{ flex:1 }}>
            <div style={{ ...SK_BASE, height:13, width:w }}/>
            <div style={{ ...SK_BASE, height:11, width:'30%', marginTop:7 }}/>
          </div>
        </div>
      ))}
    </div>
  );
}
const SK_BASE: React.CSSProperties = {
  background: '#F1F5F9', borderRadius:6, position:'relative', overflow:'hidden',
};

// ── Shared styles ───────────────────────────────────────────────────────────
const SECTION_LBL_STYLE: React.CSSProperties = {
  padding:'13px 12px 6px', fontSize:11, fontWeight:700, letterSpacing:'.06em',
  textTransform:'uppercase', color:'#94A3B8',
};

// ── Scope popover ───────────────────────────────────────────────────────────
function ScopePopover({ scopeKey, onSelect, onClose }: {
  scopeKey: string | null;
  onSelect: (k: string | null) => void;
  onClose: () => void;
}) {
  const rows = [{ key: null, label: 'Everywhere' }, ...MODULES.map(m => ({ key: m.key, label: m.label, count: m.records.length }))];
  return (
    <div style={{
      position:'absolute', top:'100%', left:0, marginTop:7, zIndex:50, background:'#fff',
      border:'1px solid #E2E8F0', borderRadius:8, boxShadow:'0 12px 32px -8px rgba(15,23,42,.15), 0 2px 6px -1px rgba(15,23,42,.06)',
      padding:6, width:252, animation:'gsPop .1s ease'
    }}>
      {rows.map(r => {
        const sel = (scopeKey || null) === (r.key || null);
        return (
          <button key={r.key ?? 'everywhere'} onClick={() => { onSelect(r.key ?? null); onClose(); }}
            style={{
              display:'flex', alignItems:'center', gap:11, height:38, padding:'0 10px', borderRadius:6,
              fontFamily:'inherit', fontSize:14, color:'#334155', width:'100%', border:0,
              background: sel ? '#F1F5F9' : 'transparent', fontWeight: sel ? 500 : 400, cursor:'pointer',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = '#F1F5F9')}
            onMouseLeave={e => (e.currentTarget.style.background = sel ? '#F1F5F9' : 'transparent')}
          >
            <span style={{ display:'grid', placeItems:'center', color:'#64748B', flexShrink:0 }}>
              {r.key ? <ModuleIcon k={r.key} /> : <EverywhereIcon />}
            </span>
            {r.label}
            {'count' in r && <span style={{ marginLeft:'auto', fontFamily:'Sora, sans-serif', fontSize:11, letterSpacing:'-.02em', color:'#94A3B8' }}>{r.count}</span>}
            {sel && <span style={{ marginLeft:'count' in r ? 8 : 'auto', display:'grid', placeItems:'center', color:'#2437F6' }}><CheckIcon /></span>}
          </button>
        );
      })}
    </div>
  );
}

// ── Filter builder popover ──────────────────────────────────────────────────
function FilterPopover({ initial, onApply, onClose }: {
  initial: FilterRule[];
  onApply: (rules: FilterRule[]) => void;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState<FilterRule[]>(
    initial.length ? initial.map(f => ({ ...f })) : [defaultRule()]
  );

  function defaultRule(): FilterRule {
    const a = FILTER_ATTRS[0];
    return { attr: a.key, op: a.ops[0], value: a.values[0] };
  }
  function updateAttr(i: number, attr: string) {
    const a = attrByKey(attr);
    const next = [...draft];
    next[i] = { attr: a.key, op: a.ops[0], value: a.values[0] };
    setDraft(next);
  }
  function updateOp(i: number, op: string) {
    const next = [...draft]; next[i] = { ...next[i], op }; setDraft(next);
  }
  function updateVal(i: number, value: string) {
    const next = [...draft]; next[i] = { ...next[i], value }; setDraft(next);
  }
  function removeRule(i: number) {
    const next = draft.filter((_, idx) => idx !== i);
    setDraft(next.length ? next : [defaultRule()]);
  }
  const selStyle: React.CSSProperties = {
    flex:1, height:34, border:'1px solid #CBD5E1', borderRadius:6, background:'#fff',
    fontFamily:'inherit', fontSize:13, color:'#1E293B', padding:'0 8px',
  };
  return (
    <div style={{
      position:'absolute', top:'100%', left:0, marginTop:7, zIndex:50, background:'#fff',
      border:'1px solid #E2E8F0', borderRadius:8, boxShadow:'0 12px 32px -8px rgba(15,23,42,.15)',
      padding:14, width:380
    }}>
      <div style={{ fontSize:11, fontWeight:700, letterSpacing:'.06em', textTransform:'uppercase', color:'#94A3B8', margin:'0 2px 10px' }}>Filter results</div>
      {draft.map((rule, i) => {
        const attr = attrByKey(rule.attr);
        return (
          <div key={i} style={{ display:'flex', alignItems:'center', gap:7, marginBottom:9 }}>
            <select style={selStyle} value={rule.attr} onChange={e => updateAttr(i, e.target.value)}>
              {FILTER_ATTRS.map(a => <option key={a.key} value={a.key}>{a.label}</option>)}
            </select>
            <select style={{ ...selStyle, flex:'0 0 92px', color:'#64748B' }} value={rule.op} onChange={e => updateOp(i, e.target.value)}>
              {attr.ops.map(o => <option key={o}>{o}</option>)}
            </select>
            <select style={selStyle} value={rule.value} onChange={e => updateVal(i, e.target.value)}>
              {attr.values.map(v => <option key={v}>{v}</option>)}
            </select>
            <button onClick={() => removeRule(i)} style={{ flexShrink:0, width:30, height:30, borderRadius:6, border:0, background:'transparent', color:'#94A3B8', display:'grid', placeItems:'center', cursor:'pointer' }}
              onMouseEnter={e => { e.currentTarget.style.background='#F1F5F9'; e.currentTarget.style.color='#EF4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#94A3B8'; }}
            ><XIcon /></button>
          </div>
        );
      })}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginTop:12, paddingTop:12, borderTop:'1px solid #E2E8F0' }}>
        <button onClick={() => setDraft([...draft, defaultRule()])}
          style={{ display:'inline-flex', alignItems:'center', gap:6, height:32, padding:'0 11px', border:'1px solid #E2E8F0', borderRadius:6, background:'#fff', fontFamily:'inherit', fontSize:13, fontWeight:500, color:'#475569', cursor:'pointer' }}>
          <PlusIcon /> Add condition
        </button>
        <button onClick={() => { onApply(draft); onClose(); }}
          style={{ marginLeft:'auto', height:32, padding:'0 16px', border:0, borderRadius:6, background:'#2437F6', color:'#fff', fontFamily:'inherit', fontSize:13, fontWeight:600, cursor:'pointer' }}>
          Apply {draft.length > 1 ? `(${draft.length})` : ''}
        </button>
      </div>
    </div>
  );
}

// ── Main GlobalSearch component ─────────────────────────────────────────────
export default function GlobalSearch({ isOpen, opts, onClose }: {
  isOpen: boolean;
  opts: SearchOptions;
  onClose: () => void;
}) {
  const [query, setQuery] = useState(opts.initialQuery ?? '');
  const [scopeKey, setScopeKey] = useState<string | null>(opts.context ?? null);
  const [filters, setFilters] = useState<FilterRule[]>(opts.initialFilters ?? []);
  const [expanded, setExpanded] = useState(opts.expanded ?? false);
  const [loading, setLoading] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [showScope, setShowScope] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [visible, setVisible] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const scopeBtnRef = useRef<HTMLButtonElement>(null);
  const filterBtnRef = useRef<HTMLButtonElement>(null);

  // Open animation
  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setVisible(true));
      if (opts.loadingMs) {
        setLoading(true);
        const t = setTimeout(() => setLoading(false), opts.loadingMs);
        return () => clearTimeout(t);
      }
    } else {
      setVisible(false);
    }
  }, [isOpen]);

  // Auto-open popovers
  useEffect(() => {
    if (!isOpen) return;
    if (opts.openScope) setTimeout(() => setShowScope(true), 120);
    if (opts.openFilter) setTimeout(() => setShowFilter(true), 120);
  }, [isOpen]);

  // Focus input
  useEffect(() => {
    if (isOpen && visible) inputRef.current?.focus();
  }, [isOpen, visible]);

  // Sync opts changes
  useEffect(() => {
    setQuery(opts.initialQuery ?? '');
    setScopeKey(opts.context ?? null);
    setFilters(opts.initialFilters ?? []);
    setExpanded(opts.expanded ?? false);
    setLoading(false);
    setShowScope(false);
    setShowFilter(false);
    setActiveIdx(0);
  }, [opts]);

  // ── Build flat result list ─────────────────────────────────────────────
  const flatResults: Array<{ m: Module; r: SearchRecord }> = [];
  const sections: Array<{ module: Module; hits: SearchRecord[] }> = [];

  function passFilters(r: SearchRecord, mkey: string) {
    for (const f of filters) {
      if (f.attr === 'status') {
        const hit = (r.status || '').toLowerCase() === f.value.toLowerCase();
        if (f.op === 'is' && !hit) return false;
        if (f.op === 'is not' && hit) return false;
      } else if (f.attr === 'module') {
        const m = moduleByKey(mkey);
        const hitm = m && m.label === f.value;
        if (f.op === 'is' && !hitm) return false;
        if (f.op === 'is not' && hitm) return false;
      }
    }
    return true;
  }
  function matches(r: SearchRecord, q: string) {
    if (!q) return true;
    return `${r.id} ${r.title} ${r.sub}`.toLowerCase().includes(q.toLowerCase());
  }

  const show = MODULES.filter(m => {
    if (opts.context) return m.key === opts.context;
    if (scopeKey) return m.key === scopeKey;
    return true;
  });
  const exclude = opts.excludeIds ?? [];

  if (!opts.forceEmpty) {
    if (!query) {
      const recent: Array<{ m: Module; r: SearchRecord }> = [];
      show.forEach(m => m.records.forEach(r => {
        if (!exclude.includes(r.id) && passFilters(r, m.key)) recent.push({ m, r });
      }));
      recent.slice(0, 7).forEach(o => flatResults.push(o));
    } else {
      show.forEach(m => {
        const hits = m.records.filter(r => !exclude.includes(r.id) && passFilters(r, m.key) && matches(r, query));
        if (hits.length) { sections.push({ module: m, hits }); hits.slice(0, 5).forEach(r => flatResults.push({ m, r })); }
      });
    }
  }

  // ── Keyboard navigation ────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showScope || showFilter) { setShowScope(false); setShowFilter(false); }
        else onClose();
        return;
      }
      if (showScope || showFilter) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, flatResults.length - 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const o = flatResults[activeIdx];
        if (o) { opts.onSelect?.(o.r, o.m.key); onClose(); }
      }
    }
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [isOpen, showScope, showFilter, activeIdx, flatResults, opts, onClose]);

  // ── Scroll active row into view ────────────────────────────────────────
  useEffect(() => {
    if (!resultsRef.current) return;
    const rows = resultsRef.current.querySelectorAll<HTMLElement>('[data-row]');
    const el = rows[activeIdx];
    if (!el) return;
    const top = el.offsetTop, bot = top + el.offsetHeight, rc = resultsRef.current;
    if (top < rc.scrollTop) rc.scrollTop = top - 6;
    else if (bot > rc.scrollTop + rc.clientHeight) rc.scrollTop = bot - rc.clientHeight + 6;
  }, [activeIdx]);

  if (!isOpen) return null;

  // ── Row render ─────────────────────────────────────────────────────────
  const renderRow = (m: Module, r: SearchRecord, idx: number) => {
    const tint = MODULE_TINT[m.key] || { bg: '#E9EDFE', color: '#2437F6' };
    const isActive = idx === activeIdx;
    let title = r.title, sub = r.sub, serial = r.serial || '';
    if (opts.longText) {
      title = 'Replacement request for the defective wireless peripheral reported during onboarding';
      sub = 'Jane Smith · Bluetooth Speaker (2024 model, charcoal) · escalated to tier-2 support partner';
      serial = 'SN BS-90142-0000-1111-2222-3333-4488';
    }
    return (
      <div key={r.id} data-row
        onClick={() => { opts.onSelect?.(r, m.key); onClose(); }}
        onMouseEnter={() => setActiveIdx(idx)}
        style={{
          display:'flex', alignItems:'center', gap:13, padding:'9px 12px', borderRadius:8, cursor:'pointer',
          background: isActive ? '#F1F5F9' : 'transparent',
        }}
      >
        <span style={{ flexShrink:0, fontFamily:'Sora, sans-serif', fontSize:12, fontWeight:600, letterSpacing:'-.01em',
          height:24, minWidth:46, padding:'0 8px', borderRadius:6, display:'inline-flex', alignItems:'center',
          justifyContent:'center', background: tint.bg, color: tint.color }}>
          {r.id}
        </span>
        <span style={{ flex:1, minWidth:0 }}>
          <span style={{ display:'block', fontSize:14.5, fontWeight:500, color: isActive ? '#0F172A' : '#1E293B', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {highlight(title, query)}
          </span>
          <span style={{ display:'block', fontSize:13, color:'#64748B', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', marginTop:2 }}>
            {highlight(sub, query)}
            {(serial || opts.longText) && <> · <span style={{ fontFamily:'Sora, sans-serif', letterSpacing:'-.01em' }}>{highlight(serial || '—', query)}</span></>}
          </span>
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
          {r.status && <StatusPill status={r.status} />}
          {r.date && <span style={{ fontFamily:'Sora, sans-serif', fontSize:12, letterSpacing:'-.02em', color:'#94A3B8' }}>{r.date}</span>}
          {isActive && opts.actionLabel && (
            <span style={{ display:'inline-flex', alignItems:'center', gap:5, height:22, padding:'0 8px', border:'1px solid #E2E8F0', borderRadius:6, fontSize:12, fontWeight:500, color:'#475569', background:'#fff' }}>
              <OpenIcon /> {opts.actionLabel}
            </span>
          )}
        </span>
      </div>
    );
  };

  // ── Content ────────────────────────────────────────────────────────────
  const renderContent = () => {
    if (loading) return <Skeleton />;
    if (opts.forceEmpty || (query && flatResults.length === 0)) {
      return (
        <div style={{ padding:'46px 20px', textAlign:'center', color:'#64748B' }}>
          <div style={{ width:48, height:48, borderRadius:'50%', background:'#F1F5F9', display:'grid', placeItems:'center', margin:'0 auto 13px', color:'#94A3B8' }}><SearchIcon /></div>
          <b style={{ display:'block', color:'#334155', fontWeight:600, fontSize:15, marginBottom:4 }}>
            {query ? `No matches for "${query}"` : 'Nothing here yet'}
          </b>
          <span style={{ fontSize:13.5 }}>
            {filters.length ? 'Try removing a filter, or ' : ''}search a different term or scope.
          </span>
        </div>
      );
    }
    if (!query) {
      return (
        <>
          <div style={SECTION_LBL_STYLE}>
            {scopeKey || opts.context || filters.length ? 'Suggested' : 'Recent items'}
          </div>
          {flatResults.map((o, i) => renderRow(o.m, o.r, i))}
        </>
      );
    }
    let idx = 0;
    return sections.map(({ module: m, hits }) => (
      <div key={m.key} style={{ padding:'4px 0 2px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8, padding:'9px 12px 6px', fontSize:11, fontWeight:700, letterSpacing:'.06em', textTransform:'uppercase', color:'#94A3B8' }}>
          <span style={{ display:'grid', placeItems:'center', color:'#94A3B8' }}><ModuleIcon k={m.key} size={15} /></span>
          {m.label}
          <span style={{ marginLeft:'auto', fontFamily:'Sora, sans-serif', letterSpacing:'-.02em', fontWeight:600, color:'#CBD5E1' }}>{hits.length}</span>
        </div>
        {hits.slice(0, 5).map(r => { const row = renderRow(m, r, idx); idx++; return row; })}
        {hits.length > 5 && (
          <div style={{ ...SECTION_LBL_STYLE, paddingLeft:12, textTransform:'none', letterSpacing:0, color:'#2437F6', fontWeight:600 }}>
            + {hits.length - 5} more in {m.label}
          </div>
        )}
      </div>
    ));
  };

  const canClear = !!(scopeKey || filters.length || query);

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position:'fixed', inset:0, zIndex:9000, background:'rgba(15,23,42,.32)',
        display:'flex', alignItems:'flex-start', justifyContent:'center',
        paddingTop: expanded ? '6vh' : '12vh',
        opacity: visible ? 1 : 0, transition:'opacity .12s ease',
      }}
    >
      <div style={{
        width: expanded ? 1080 : 760, maxWidth:'94vw', maxHeight: expanded ? '86vh' : '72vh',
        background:'#fff', border:'1px solid #E2E8F0', borderRadius:12,
        boxShadow:'0 12px 32px -8px rgba(15,23,42,.15), 0 2px 6px -1px rgba(15,23,42,.06)',
        display:'flex', flexDirection:'column', overflow:'hidden',
        fontFamily:'IBM Plex Sans, ui-sans-serif, system-ui, sans-serif', color:'#1E293B',
        transform: visible ? 'none' : 'translateY(-8px) scale(.99)',
        transition:'transform .14s ease, width .18s ease, max-height .18s ease',
      }}>
        {/* Search bar */}
        <div style={{ display:'flex', alignItems:'center', gap:14, padding:'19px 22px' }}>
          <span style={{ color:'#94A3B8', flexShrink:0, display:'grid', placeItems:'center' }}><SearchIcon /></span>
          <input ref={inputRef} value={query} onChange={e => { setQuery(e.target.value); setActiveIdx(0); }}
            placeholder={opts.placeholder ?? (opts.context ? `Search ${moduleByKey(opts.context)?.label.toLowerCase()}…` : 'Type to find tickets, accounts, issues, and more…')}
            style={{ flex:1, border:0, outline:0, background:'transparent', fontFamily:'inherit', fontSize:18, color:'#0F172A', minWidth:40 }}
          />
          <button onClick={() => setExpanded(x => !x)}
            style={{ flexShrink:0, width:30, height:30, borderRadius:6, border:0, background:'transparent', color:'#94A3B8', display:'grid', placeItems:'center', cursor:'pointer' }}
            onMouseEnter={e => { e.currentTarget.style.background='#F1F5F9'; e.currentTarget.style.color='#475569'; }}
            onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#94A3B8'; }}
          >
            {expanded ? <CollapseIcon /> : <ExpandIcon />}
          </button>
        </div>

        {/* Toolbar */}
        <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap', padding:'11px 22px 13px', borderTop:'1px solid #E2E8F0', borderBottom:'1px solid #E2E8F0', position:'relative' }}>
          <span style={{ fontSize:13, fontWeight:500, color:'#64748B', flexShrink:0 }}>Search:</span>
          
          {/* Scope button */}
          <div style={{ position:'relative', flexShrink:0 }}>
            <button ref={scopeBtnRef} onClick={() => { if (!opts.context) { setShowFilter(false); setShowScope(x => !x); } }}
              disabled={!!opts.context}
              style={{
                display:'inline-flex', alignItems:'center', gap:8, height:32, padding:'0 9px 0 11px',
                border:`1px solid ${showScope ? '#2437F6' : '#CBD5E1'}`, borderRadius:6,
                background: showScope ? '#E9EDFE' : '#fff',
                fontFamily:'inherit', fontSize:13, fontWeight:500,
                color: showScope ? '#1D2CD4' : '#334155', cursor: opts.context ? 'default' : 'pointer',
                opacity: opts.context ? 0.6 : 1,
              }}>
              <span style={{ display:'grid', placeItems:'center', color:'currentColor' }}>
                {scopeKey ? <ModuleIcon k={scopeKey} /> : <EverywhereIcon />}
              </span>
              {scopeKey ? moduleByKey(scopeKey)?.label : 'Everywhere'}
              {!opts.context && <span style={{ color: showScope ? '#2437F6' : '#94A3B8', display:'grid', placeItems:'center' }}><ChevronIcon /></span>}
            </button>
            {showScope && (
              <ScopePopover scopeKey={scopeKey} onSelect={k => { setScopeKey(k); setActiveIdx(0); }} onClose={() => setShowScope(false)} />
            )}
          </div>

          <span style={{ width:1, height:22, background:'#E2E8F0', flexShrink:0, margin:'0 2px' }}/>
          <span style={{ fontSize:13, fontWeight:500, color:'#64748B', flexShrink:0 }}>Filter:</span>

          {/* Filter chips */}
          {filters.map((f, i) => (
            <span key={i} style={{ display:'inline-flex', alignItems:'center', height:32, border:'1px solid #E2E8F0', borderRadius:6, background:'#F8FAFC', overflow:'hidden', fontSize:13 }}>
              <span style={{ padding:'0 8px 0 10px', color:'#64748B', fontWeight:500, display:'inline-flex', alignItems:'center', gap:6 }}>
                <FilterIcon />{FILTER_ATTRS.find(a => a.key === f.attr)?.label}
              </span>
              <span style={{ padding:'0 8px', color:'#94A3B8', fontWeight:400, borderLeft:'1px solid #E2E8F0' }}>{f.op}</span>
              <span style={{ padding:'0 8px', color:'#1E293B', fontWeight:600, borderLeft:'1px solid #E2E8F0' }}>{f.value}</span>
              <button onClick={() => { setFilters(fs => fs.filter((_, idx) => idx !== i)); setActiveIdx(0); }}
                style={{ width:26, alignSelf:'stretch', display:'grid', placeItems:'center', color:'#94A3B8', borderLeft:'1px solid #E2E8F0', background:'transparent', cursor:'pointer' }}
                onMouseEnter={e => { e.currentTarget.style.background='#F1F5F9'; e.currentTarget.style.color='#EF4444'; }}
                onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.color='#94A3B8'; }}>
                <XIcon />
              </button>
            </span>
          ))}

          {/* Add filter */}
          <div style={{ position:'relative', flexShrink:0 }}>
            <button ref={filterBtnRef} onClick={() => { setShowScope(false); setShowFilter(x => !x); }}
              style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, height:32, minWidth:32, padding:'0 8px',
                border:'1px dashed #CBD5E1', borderRadius:6, background:'#fff', color:'#64748B',
                fontFamily:'inherit', fontSize:13, fontWeight:500, cursor:'pointer' }}>
              <PlusIcon />{!filters.length && <span>Add filter</span>}
            </button>
            {showFilter && (
              <FilterPopover initial={filters} onApply={rules => { setFilters(rules); setActiveIdx(0); }} onClose={() => setShowFilter(false)} />
            )}
          </div>

          {/* Clear */}
          <button onClick={() => { setScopeKey(opts.context ?? null); setFilters([]); setQuery(''); setActiveIdx(0); inputRef.current?.focus(); }}
            disabled={!canClear}
            style={{ marginLeft:'auto', height:30, padding:'0 10px', border:0, borderRadius:6, background:'transparent',
              fontFamily:'inherit', fontSize:13, fontWeight:500, color: canClear ? '#64748B' : '#CBD5E1', cursor: canClear ? 'pointer' : 'default' }}>
            Clear
          </button>
        </div>

        {/* Results */}
        <div ref={resultsRef} onClick={() => { setShowScope(false); setShowFilter(false); }} style={{ flex:1, overflowY:'auto', padding:'6px 8px 10px' }}>
          {renderContent()}
        </div>

        {/* Footer */}
        <div style={{ display:'flex', alignItems:'center', gap:18, padding:'11px 20px', borderTop:'1px solid #E2E8F0', background:'#F8FAFC' }}>
          {[['↑', '↓', 'Navigate'], ['↵', null, opts.actionLabel ?? 'Select'], ['esc', null, 'Close']].map(([k1, k2, label]) => (
            <span key={label as string} style={{ display:'inline-flex', alignItems:'center', gap:7, fontSize:12.5, color:'#64748B', fontWeight:500 }}>
              <kbd style={{ fontFamily:'inherit', fontSize:11, fontWeight:600, color:'#475569', background:'#fff', border:'1px solid #CBD5E1', borderBottomWidth:2, borderRadius:5, minWidth:20, height:21, padding:'0 5px', display:'inline-grid', placeItems:'center' }}>{k1}</kbd>
              {k2 && <kbd style={{ fontFamily:'inherit', fontSize:11, fontWeight:600, color:'#475569', background:'#fff', border:'1px solid #CBD5E1', borderBottomWidth:2, borderRadius:5, minWidth:20, height:21, padding:'0 5px', display:'inline-grid', placeItems:'center' }}>{k2}</kbd>}
              {label}
            </span>
          ))}
          <span style={{ flex:1 }}/>
          <span style={{ display:'inline-flex', alignItems:'center', gap:6, fontSize:12, color:'#94A3B8', fontWeight:500 }}>
            <EverywhereIcon size={14} /> Dyrect search
          </span>
        </div>
      </div>

      <style>{`
        @keyframes gsPop { from { opacity:0; transform:translateY(-4px); } to { opacity:1; transform:none; } }
        @keyframes gsShine { 100% { transform:translateX(100%); } }
        .sk-shimmer::after { content:""; position:absolute; inset:0; transform:translateX(-100%); background:linear-gradient(90deg,transparent,rgba(255,255,255,.7),transparent); animation:gsShine 1.1s infinite; }
      `}</style>
    </div>
  );
}
