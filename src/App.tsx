import { useState, useEffect } from 'react';
import GlobalSearch, { type SearchOptions } from './components/GlobalSearch';
import logoMark from '/logo-mark-blue.png';

// ── Nav icons ────────────────────────────────────────────────────────────────
const NavIcons = {
  updates:    <svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M11 3a5 5 0 0 0-5 5v3l-1.5 2.5h13L16 11V8a5 5 0 0 0-5-5ZM9 17a2 2 0 0 0 4 0"/></svg>,
  tickets:    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="10" r="6.5"/><path d="M6 6l1.6 1.6M14 6l-1.6 1.6M6 14l1.6-1.6M14 14l-1.6-1.6"/></svg>,
  customers:  <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="10" cy="7" r="3"/><path d="M4 16c.7-3 3-4.5 6-4.5S15.3 13 16 16"/></svg>,
  workorders: <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12.5 3.5a3 3 0 0 0 3.8 3.8l-2 2-1.8-1.8 2-2A3 3 0 0 0 12.5 3.5Z"/><path d="m11 8-6 6a1.8 1.8 0 0 0 2.5 2.5l6-6"/></svg>,
  tasks:      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="4" y="3" width="12" height="14" rx="1.5"/><path d="M7 7h6M7 10h6M7 13h3"/></svg>,
  explore:    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="9" cy="9" r="6"/><path d="m13.5 13.5 3.5 3.5"/></svg>,
  shipments:  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 6h8v8H3zM11 8h3.5l2 2.5V14H11z"/><circle cx="6" cy="15" r="1.4"/><circle cx="14" cy="15" r="1.4"/></svg>,
  invoices:   <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 3h10v14l-2.2-1.4L10.6 17 8.4 15.6 6.2 17 5 16V3Z"/><path d="M8 7h4M8 10h4"/></svg>,
  estimates:  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M5 3h7l3 3v11H5V3Z"/><path d="M12 3v3h3"/></svg>,
};

// ── State configurations ────────────────────────────────────────────────────
const STATES: Record<string, SearchOptions> = {
  default:   {},
  scope:     { openScope: true },
  typing:    { initialQuery: 'war' },
  filter:    { openFilter: true },
  applied:   { initialFilters: [{ attr:'status', op:'is', value:'Open' }, { attr:'module', op:'is', value:'Tickets' }] },
  loading:   { initialQuery: 'keyboard', loadingMs: 1800 },
  empty:     { initialQuery: 'hovercraft', forceEmpty: true },
  expanded:  { expanded: true, initialQuery: '' },
  truncated: { longText: true },
};

const LAUNCHER_BTNS = [
  { state:'default',   label:'Open search (Recent items)', desc:'', span: true },
  { state:'scope',     label:'Scope dropdown',  desc:'Pick a module' },
  { state:'typing',    label:'Typing',          desc:'Grouped results' },
  { state:'filter',    label:'Filter builder',  desc:'Faceted rules' },
  { state:'applied',   label:'Filters applied', desc:'Active chips' },
  { state:'loading',   label:'Loading',         desc:'Searching…' },
  { state:'empty',     label:'No results',      desc:'Empty state' },
  { state:'expanded',  label:'Fullscreen',      desc:'Expanded surface' },
  { state:'truncated', label:'Long / truncated text', desc:'See ellipsis behaviour', span: true },
];

const BG_ROWS = [
  { type:'ISS', id:'TKT-9',    title:'Damaged packaging',              date:'Mar 2' },
  { type:'CUS', id:'TKT-12',   title:'Needs Dev Attention',            date:'Mar 5' },
  { type:'ISS', id:'TKT-18',   title:'Shortcuts and Commands',         date:'Mar 9' },
  { type:'EST', id:'TKT-4',    title:'The new merge of tickets',       date:'Mar 11' },
  { type:'ISS', id:'TKT-27',   title:'The Power of Links',             date:'Mar 13' },
  { type:'INV', id:'INV-9041', title:'Repair labour + parts invoice',  date:'Mar 6' },
  { type:'REG', id:'REG-7712', title:'Bosch Series 6 washer registered', date:'Apr 2027' },
];
const ROW_TINT: Record<string, { bg: string; color: string }> = {
  TKT: { bg:'#E9EDFE', color:'#2437F6' },
  CUS: { bg:'#EAF2FF', color:'#2563EB' },
  INV: { bg:'#F3EEFE', color:'#7C3AED' },
  REG: { bg:'#EAF8F0', color:'#0E9F5B' },
  EST: { bg:'#FEF3C7', color:'#92660A' },
};

export default function App() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [currentOpts, setCurrentOpts] = useState<SearchOptions>({});
  const [toast, setToast] = useState<{ id: string; title: string; mod: string } | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const toastTimer = { current: 0 };

  function launch(stateName: string) {
    const base: SearchOptions = {
      actionLabel: 'Open',
      onSelect: (rec, mod) => showToast(rec.id, rec.title, mod),
    };
    setCurrentOpts({ ...base, ...STATES[stateName] });
    setSearchOpen(true);
  }

  function showToast(id: string, title: string, mod: string) {
    setToast({ id, title, mod });
    setToastVisible(true);
    clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastVisible(false), 2600);
  }

  // ⌘K global hotkey
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) {
        e.preventDefault();
        if (searchOpen) setSearchOpen(false);
        else launch('default');
      }
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [searchOpen]);

  // Auto-open on load
  useEffect(() => { setTimeout(() => launch('default'), 300); }, []);

  return (
    <div style={{ position:'relative', height:'100vh', overflow:'hidden', display:'grid', gridTemplateColumns:'58px 248px 1fr', background:'#F8FAFC', filter: searchOpen ? 'saturate(.9)' : 'none', transition:'filter .15s ease' }}>
      {searchOpen && <div style={{ position:'absolute', inset:0, background:'rgba(15,23,42,.06)', zIndex:5, pointerEvents:'none' }}/>}

      {/* Icon rail */}
      <aside style={{ background:'#fff', borderRight:'1px solid #E2E8F0', display:'flex', flexDirection:'column', alignItems:'center', padding:'14px 0', gap:4 }}>
        <img src={logoMark} alt="Dyrect" style={{ width:30, height:30, borderRadius:8, marginBottom:12 }} />
        {[
          { icon: NavIcons.updates, active: true, label:'Updates' },
          { icon: NavIcons.tickets, active: false, label:'Tickets' },
          { icon: NavIcons.customers, active: false, label:'Customers' },
          { icon: NavIcons.workorders, active: false, label:'Work Orders' },
        ].map(({ icon, active, label }) => (
          <div key={label} title={label} style={{ width:38, height:38, borderRadius:8, display:'grid', placeItems:'center',
            background: active ? '#E9EDFE' : 'transparent', color: active ? '#2437F6' : '#94A3B8', cursor:'pointer' }}>
            {icon}
          </div>
        ))}
        <div style={{ flex:1 }}/>
        <div style={{ width:34, height:34, borderRadius:8, background:'#0F172A', color:'#fff', display:'grid', placeItems:'center', fontWeight:600, fontSize:12 }}>SA</div>
      </aside>

      {/* Nav column */}
      <nav style={{ background:'#fff', borderRight:'1px solid #E2E8F0', padding:'14px 12px', overflow:'auto' }}>
        <button onClick={() => launch('default')} style={{
          display:'flex', alignItems:'center', gap:9, height:38, border:'1px solid #CBD5E1', borderRadius:8,
          background:'#F8FAFC', color:'#94A3B8', padding:'0 11px', fontSize:13.5, marginBottom:16, width:'100%', cursor:'pointer',
        }}>
          {NavIcons.explore}
          <span style={{ flex:1, textAlign:'left' }}>Search</span>
          <kbd style={{ fontFamily:'inherit', fontSize:11, fontWeight:600, color:'#64748B', background:'#fff', border:'1px solid #CBD5E1', borderBottomWidth:2, borderRadius:5, padding:'2px 6px' }}>⌘K</kbd>
        </button>
        {[
          { icon: NavIcons.updates, label:'Updates', active:true },
          { icon: NavIcons.tasks, label:'My Tasks', active:false },
          { icon: NavIcons.explore, label:'Explore', active:false },
        ].map(({ icon, label, active }) => (
          <div key={label} style={{ display:'flex', alignItems:'center', gap:11, height:36, padding:'0 10px', borderRadius:6,
            background: active ? '#E9EDFE' : 'transparent', color: active ? '#2437F6' : '#475569',
            fontWeight: active ? 600 : 500, fontSize:14, cursor:'pointer' }}>
            <span style={{ display:'grid', placeItems:'center', color:'currentColor' }}>{icon}</span>{label}
          </div>
        ))}
        <div style={{ fontSize:11, fontWeight:700, letterSpacing:'.06em', textTransform:'uppercase', color:'#94A3B8', padding:'16px 10px 6px' }}>Work</div>
        {[
          { icon: NavIcons.tickets, label:'Tickets' },
          { icon: NavIcons.workorders, label:'Work Orders' },
          { icon: NavIcons.shipments, label:'Shipments' },
        ].map(({ icon, label }) => (
          <div key={label} style={{ display:'flex', alignItems:'center', gap:11, height:36, padding:'0 10px', borderRadius:6, color:'#475569', fontWeight:500, fontSize:14, cursor:'pointer' }}>
            <span style={{ display:'grid', placeItems:'center', color:'currentColor' }}>{icon}</span>{label}
          </div>
        ))}
        <div style={{ fontSize:11, fontWeight:700, letterSpacing:'.06em', textTransform:'uppercase', color:'#94A3B8', padding:'16px 10px 6px' }}>Finance</div>
        {[
          { icon: NavIcons.invoices, label:'Invoices' },
          { icon: NavIcons.estimates, label:'Estimates' },
        ].map(({ icon, label }) => (
          <div key={label} style={{ display:'flex', alignItems:'center', gap:11, height:36, padding:'0 10px', borderRadius:6, color:'#475569', fontWeight:500, fontSize:14, cursor:'pointer' }}>
            <span style={{ display:'grid', placeItems:'center', color:'currentColor' }}>{icon}</span>{label}
          </div>
        ))}
      </nav>

      {/* Main content */}
      <section style={{ display:'flex', flexDirection:'column', minWidth:0 }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, padding:'20px 28px 14px' }}>
          <h1 style={{ margin:0, fontSize:22, fontWeight:700, letterSpacing:'-.01em', color:'#1E293B' }}>Updates</h1>
          <div style={{ flex:1 }}/>
          <div style={{ display:'flex', gap:2, background:'#F1F5F9', borderRadius:8, padding:3 }}>
            {['Unread','All'].map((l,i) => (
              <button key={l} style={{ height:30, padding:'0 14px', border:0, borderRadius:6, fontSize:13, fontWeight:500,
                background: i===0 ? '#fff' : 'transparent', color: i===0 ? '#1E293B' : '#64748B',
                boxShadow: i===0 ? '0 1px 2px 0 rgba(0,0,0,.03)' : 'none', cursor:'pointer' }}>{l}</button>
            ))}
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10, padding:'0 28px 14px' }}>
          {['All','Object Add','Notified by Add'].map((l,i) => (
            <span key={l} style={{ display:'inline-flex', alignItems:'center', gap:7, height:34, padding:'0 13px', border:'1px solid #E2E8F0', borderRadius:6, background:'#fff', fontSize:13, fontWeight:500, color:'#475569' }}>
              {i===0 && <svg width="15" height="15" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M2.5 4.5h13M5 9h8M7.5 13.5h3"/></svg>}
              {l.includes('Add') ? <>{l.split(' ')[0]} <span style={{ color:'#94A3B8' }}>Add</span></> : l}
            </span>
          ))}
        </div>
        <div style={{ flex:1, overflowY:'auto', padding:'0 16px 24px' }}>
          {BG_ROWS.map(r => {
            const key = r.id.split('-')[0] as string;
            const tint = ROW_TINT[key] || { bg:'#E9EDFE', color:'#2437F6' };
            return (
              <div key={r.id} style={{ display:'flex', alignItems:'center', gap:14, padding:'13px 12px', borderBottom:'1px solid #E2E8F0' }}>
                <span style={{ fontFamily:'Sora, sans-serif', fontSize:12, fontWeight:600, height:24, minWidth:54, padding:'0 9px', borderRadius:6, display:'inline-flex', alignItems:'center', justifyContent:'center', background:tint.bg, color:tint.color }}>{r.id}</span>
                <span style={{ flex:1, fontSize:14.5, color:'#334155', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{r.title}</span>
                <span style={{ fontFamily:'Sora, sans-serif', fontSize:12, color:'#94A3B8' }}>{r.date}</span>
              </div>
            );
          })}
        </div>
      </section>

      {/* GlobalSearch modal */}
      <GlobalSearch isOpen={searchOpen} opts={currentOpts} onClose={() => setSearchOpen(false)} />

      {/* State launcher */}
      <div style={{ position:'fixed', right:20, bottom:20, zIndex:9500, width:268, background:'#fff', border:'1px solid #E2E8F0', borderRadius:12, boxShadow:'0 8px 16px -4px rgba(0,0,0,.08)', overflow:'hidden' }}>
        <div style={{ display:'flex', alignItems:'center', gap:9, padding:'13px 15px', borderBottom:'1px solid #E2E8F0' }}>
          <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="#2437F6" strokeWidth="1.7"><circle cx="9" cy="9" r="6"/><path d="m13.5 13.5 3.5 3.5"/></svg>
          <b style={{ fontSize:13, fontWeight:700, color:'#1E293B' }}>Global Search — states</b>
          <span style={{ marginLeft:'auto', fontFamily:'Sora, sans-serif', fontSize:10.5, fontWeight:600, letterSpacing:'.04em', textTransform:'uppercase', color:'#2437F6', background:'#E9EDFE', borderRadius:999, padding:'3px 8px' }}>Demo</span>
        </div>
        <div style={{ padding:7, display:'grid', gridTemplateColumns:'1fr 1fr', gap:6 }}>
          {LAUNCHER_BTNS.map(({ state, label, desc, span }) => (
            <button key={state} onClick={() => launch(state)}
              style={{
                display:'flex', flexDirection: span ? 'row' : 'column', alignItems: span ? 'center' : 'flex-start',
                justifyContent: span ? 'space-between' : undefined,
                gap:3, padding:'9px 10px', border:'1px solid #E2E8F0', borderRadius:8,
                background:'#fff', textAlign:'left', cursor:'pointer',
                gridColumn: span ? '1 / -1' : undefined,
              }}
              onMouseEnter={e => { e.currentTarget.style.background='#F8FAFC'; e.currentTarget.style.borderColor='#CBD5E1'; }}
              onMouseLeave={e => { e.currentTarget.style.background='#fff'; e.currentTarget.style.borderColor='#E2E8F0'; }}
            >
              <span style={{ fontSize:12.5, fontWeight:600, color: span ? '#2437F6' : '#1E293B' }}>{label}</span>
              {desc && <span style={{ fontSize:11, color:'#94A3B8', lineHeight:1.3 }}>{desc}</span>}
              {span && (
                <kbd style={{ fontFamily:'inherit', fontSize:11, fontWeight:600, color:'#64748B', background:'#F8FAFC', border:'1px solid #CBD5E1', borderBottomWidth:2, borderRadius:5, padding:'2px 7px' }}>⌘K</kbd>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position:'fixed', left:'50%', bottom:26, transform:`translateX(-50%) translateY(${toastVisible ? 0 : 20}px)`,
          zIndex:9600, display:'flex', alignItems:'center', gap:11, background:'#0F172A', color:'#fff',
          borderRadius:8, padding:'11px 16px', boxShadow:'0 12px 32px -8px rgba(15,23,42,.15)', fontSize:13.5,
          opacity: toastVisible ? 1 : 0, transition:'opacity .16s ease, transform .16s ease', pointerEvents:'none',
        }}>
          <span style={{ fontFamily:'Sora, sans-serif', fontSize:12, fontWeight:600, background:'rgba(255,255,255,.16)', borderRadius:5, padding:'2px 7px' }}>{toast.id}</span>
          Selected <b>{toast.title}</b> · {toast.mod}
        </div>
      )}
    </div>
  );
}
