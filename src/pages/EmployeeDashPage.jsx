import { useState } from 'react';
import { EXC_MAP, CAT_LABEL, TRANSPORT_SUBTYPES, REPAS_SUBTYPES, store } from '../utils/data';
import { IconCalendar, IconReceipt, IconList, IconLogout, IconPlus } from '../components/Icons';

const statusLabel = s => s === 'pending' ? 'En attente' : s === 'approved' ? 'Approuvé' : 'Refusé';

// ── Onglet : Nouvelle demande de congé ───────────────────────────────────────
const TabLeaveNew = ({ user }) => {
  const [leaveType, setLeaveType] = useState('normal');
  const [startDate, setStartDate] = useState('');
  const [endDate,   setEndDate]   = useState('');
  const [excMotif,  setExcMotif]  = useState('');
  const [comment,   setComment]   = useState('');
  const [error,     setError]     = useState('');
  const [success,   setSuccess]   = useState(false);

  const days = startDate && endDate ? Math.max(0, Math.round((new Date(endDate) - new Date(startDate)) / 86400000) + 1) : 0;

  const handleSubmit = () => {
    setError('');
    if (!startDate || !endDate) { setError('Veuillez sélectionner les dates.'); return; }
    if (new Date(endDate) < new Date(startDate)) { setError('Date de fin invalide.'); return; }
    if (leaveType === 'exceptional' && !excMotif) { setError('Veuillez sélectionner le motif.'); return; }
    store.addRequest({ id: Date.now(), userId: user.id, userName: user.name, department: user.department, type: leaveType, exception: leaveType === 'exceptional' ? excMotif : null, startDate, endDate, days, comment, status: 'pending', createdAt: new Date().toISOString() });
    setSuccess(true);
    setLeaveType('normal'); setStartDate(''); setEndDate(''); setExcMotif(''); setComment('');
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <>
      <div className="pg-title">Nouvelle demande de congé</div>
      <p className="pg-sub">Complétez le formulaire — votre responsable RH sera notifié.</p>
      {success && <div className="success-bar">✓ Demande envoyée avec succès. En attente de validation.</div>}
      <div className="form-card">
        <div className="fg">
          <label className="fl">Type de congé</label>
          <div className="type-row">
            <button className={`type-btn${leaveType === 'normal' ? ' t-normal' : ''}`} onClick={() => setLeaveType('normal')}>Congé Administratif</button>
            <button className={`type-btn${leaveType === 'exceptional' ? ' t-exc' : ''}`} onClick={() => setLeaveType('exceptional')}>Congé Exceptionnel</button>
          </div>
          <p className="hint">{leaveType === 'normal' ? 'Congé annuel payé standard.' : 'Pour circonstance particulière.'}</p>
        </div>
        {leaveType === 'exceptional' && (
          <div className="fg">
            <label className="fl">Motif</label>
            <select className="fi" value={excMotif} onChange={e => setExcMotif(e.target.value)}>
              <option value="">-- Sélectionner le motif --</option>
              {Object.entries(EXC_MAP).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
        )}
        <div className="form-row">
          <div className="fg"><label className="fl">Date de début</label><input className="fi" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
          <div className="fg"><label className="fl">Date de fin</label><input className="fi" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
        </div>
        {startDate && endDate && <div className="days-pill">Durée : {days} jour{days > 1 ? 's' : ''}</div>}
        <div className="fg"><label className="fl">Commentaire (optionnel)</label><textarea className="fi" rows="3" placeholder="Précisions…" style={{ resize: 'vertical' }} value={comment} onChange={e => setComment(e.target.value)} /></div>
        {error && <div className="err-box">{error}</div>}
        <button className="btn-block" onClick={handleSubmit}>Envoyer la demande</button>
      </div>
    </>
  );
};

// ── Onglet : Mes congés ───────────────────────────────────────────────────────
const TabLeaveList = ({ user }) => {
  const list = store.getRequests().filter(r => r.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return (
    <>
      <div className="pg-title">Mes demandes de congé</div>
      <p className="pg-sub">{list.length} demande{list.length !== 1 ? 's' : ''} au total</p>
      {list.length === 0 ? <div className="empty-state"><p>Aucune demande soumise.</p></div> : list.map(r => (
        <div key={r.id} className={`my-req ${r.status}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.3rem' }}>
            <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{r.type === 'exceptional' ? 'Exceptionnel' + (r.exception ? ' — ' + EXC_MAP[r.exception] : '') : 'Congé Normal'}</span>
            <span className={`badge b-${r.status}`}>{statusLabel(r.status)}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--gray)' }}>
            <span>Du <strong style={{ color: 'var(--white)' }}>{r.startDate}</strong> au <strong style={{ color: 'var(--white)' }}>{r.endDate}</strong></span>
            <span><strong style={{ color: 'var(--white)' }}>{r.days} jour{r.days > 1 ? 's' : ''}</strong></span>
            <span>{new Date(r.createdAt).toLocaleDateString('fr-FR')}</span>
          </div>
          {r.comment && <p style={{ marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--gray)', fontStyle: 'italic' }}>"{r.comment}"</p>}
        </div>
      ))}
    </>
  );
};

// ── Onglet : Nouvelle note de frais ──────────────────────────────────────────
const TabExpenseNew = ({ user }) => {
  const [category, setCategory] = useState('');
  const [subtype,  setSubtype]  = useState({ transport: null, repas: null });
  const [desc,     setDesc]     = useState('');
  const [amount,   setAmount]   = useState('');
  const [date,     setDate]     = useState('');
  const [comment,  setComment]  = useState('');
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(false);

  const onCatChange = val => { setCategory(val); setSubtype({ transport: null, repas: null }); };

  const handleSubmit = () => {
    setError('');
    if (!category) { setError('Veuillez sélectionner une catégorie.'); return; }
    if (category === 'transport' && !subtype.transport) { setError('Veuillez sélectionner le type de transport.'); return; }
    if (category === 'repas' && !subtype.repas) { setError('Veuillez sélectionner le type de repas.'); return; }
    if (!desc.trim()) { setError('Veuillez saisir une description.'); return; }
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) { setError('Montant invalide.'); return; }
    if (!date) { setError('Veuillez sélectionner une date.'); return; }
    const sub = category === 'transport' ? subtype.transport : category === 'repas' ? subtype.repas : null;
    store.addExpense({ id: Date.now(), userId: user.id, userName: user.name, department: user.department, category, subtype: sub, description: desc.trim(), amount: amt, date, comment, status: 'pending', createdAt: new Date().toISOString() });
    setSuccess(true);
    setCategory(''); setSubtype({ transport: null, repas: null }); setDesc(''); setAmount(''); setDate(''); setComment('');
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <>
      <div className="pg-title">Nouvelle note de frais</div>
      <p className="pg-sub">Soumettez vos dépenses professionnelles pour remboursement.</p>
      {success && <div className="success-bar">✓ Note envoyée avec succès. En attente de validation.</div>}
      <div className="form-card">
        <div className="fg">
          <label className="fl">Catégorie</label>
          <select className="fi" value={category} onChange={e => onCatChange(e.target.value)}>
            <option value="">-- Sélectionner une catégorie --</option>
            {Object.entries(CAT_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        {category === 'transport' && (
          <div className="subtype-block">
            <div className="subtype-label">Type de transport</div>
            <div className="subtype-wrap">{TRANSPORT_SUBTYPES.map(t => <span key={t} className={`chip${subtype.transport === t ? ' selected' : ''}`} onClick={() => setSubtype(p => ({ ...p, transport: t }))}>{t}</span>)}</div>
          </div>
        )}
        {category === 'repas' && (
          <div className="subtype-block">
            <div className="subtype-label">Type de repas</div>
            <div className="subtype-wrap">{REPAS_SUBTYPES.map(r => <span key={r} className={`chip${subtype.repas === r ? ' selected' : ''}`} onClick={() => setSubtype(p => ({ ...p, repas: r }))}>{r}</span>)}</div>
          </div>
        )}
        <div className="fg" style={{ marginTop: '0.9rem' }}>
          <label className="fl">Description</label>
          <input className="fi" type="text" placeholder="Ex: Billet de train Casablanca-Rabat" value={desc} onChange={e => setDesc(e.target.value)} />
        </div>
        <div className="form-row">
          <div className="fg"><label className="fl">Montant (MAD)</label><input className="fi" type="number" placeholder="0.00" min="0" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /></div>
          <div className="fg"><label className="fl">Date de la dépense</label><input className="fi" type="date" value={date} onChange={e => setDate(e.target.value)} /></div>
        </div>
        <div className="fg"><label className="fl">Commentaire (optionnel)</label><textarea className="fi" rows="3" placeholder="Précisions…" style={{ resize: 'vertical' }} value={comment} onChange={e => setComment(e.target.value)} /></div>
        {error && <div className="err-box">{error}</div>}
        <button className="btn-block" onClick={handleSubmit}>Soumettre la note</button>
      </div>
    </>
  );
};

// ── Onglet : Mes notes de frais ───────────────────────────────────────────────
const TabExpenseList = ({ user }) => {
  const list = store.getExpenses().filter(e => e.userId === user.id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const totalA = list.filter(e => e.status === 'approved').reduce((s, e) => s + e.amount, 0);
  const totalP = list.filter(e => e.status === 'pending').reduce((s, e) => s + e.amount, 0);
  return (
    <>
      <div className="pg-title">Mes notes de frais</div>
      <p className="pg-sub">{list.length} note{list.length !== 1 ? 's' : ''} au total</p>
      {list.length > 0 && (
        <div className="total-bar">
          <span style={{ fontSize: '0.81rem', color: 'var(--gray)' }}>Approuvé : <strong style={{ color: 'var(--green)' }}>{totalA.toFixed(2)} MAD</strong></span>
          <span style={{ fontSize: '0.81rem', color: 'var(--gray)' }}>En attente : <strong style={{ color: 'var(--orange)' }}>{totalP.toFixed(2)} MAD</strong></span>
        </div>
      )}
      {list.length === 0 ? <div className="empty-state"><p>Aucune note de frais soumise.</p></div> : list.map(e => (
        <div key={e.id} className={`my-req ${e.status}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.3rem' }}>
            <div><span className="cat-pill">{CAT_LABEL[e.category] || e.category}{e.subtype ? ' — ' + e.subtype : ''}</span><span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{e.description}</span></div>
            <span className={`badge b-${e.status}`}>{statusLabel(e.status)}</span>
          </div>
          <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--gray)', alignItems: 'center' }}>
            <span className="amount-big">{e.amount.toFixed(2)} MAD</span>
            <span>Date : <strong style={{ color: 'var(--white)' }}>{e.date}</strong></span>
            <span>{new Date(e.createdAt).toLocaleDateString('fr-FR')}</span>
          </div>
          {e.comment && <p style={{ marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--gray)', fontStyle: 'italic' }}>"{e.comment}"</p>}
        </div>
      ))}
    </>
  );
};

// ── Dashboard Employé principal ───────────────────────────────────────────────
const EmployeeDashPage = ({ user, dest, onLogout }) => {
  // section : 'conges' | 'frais'
  // tab     : 'new' | 'list'
  const [section, setSection] = useState(dest === 'frais' ? 'frais' : 'conges');
  const [tab,     setTab]     = useState('new');

  const pendingLeaves   = store.getRequests().filter(r => r.userId === user.id && r.status === 'pending').length;
  const pendingExpenses = store.getExpenses().filter(e => e.userId === user.id && e.status === 'pending').length;

  const switchSection = (s) => { setSection(s); setTab('new'); };

  return (
    <div className="dash">
      {/* ── Sidebar ── */}
      <div className="sidebar">
        <div className="sb-logo"><div className="sb-mark">CBI</div><span className="sb-title">Mon Espace</span></div>
        <div className="sb-user">
          <div className="sb-name">{user.name}</div>
          <div className="sb-role">Employé · {user.department}</div>
        </div>
        <div className="sb-nav">
          {/* Congés */}
          <button className={`nav-btn${section === 'conges' && tab === 'new' ? ' on' : ''}`} onClick={() => { switchSection('conges'); setTab('new'); }}>
            <IconPlus /> Nouvelle demande congé
          </button>
          <button className={`nav-btn${section === 'conges' && tab === 'list' ? ' on' : ''}`} onClick={() => { switchSection('conges'); setTab('list'); }}>
            <IconCalendar /> Mes congés {pendingLeaves > 0 && <span className="nb">{pendingLeaves}</span>}
          </button>
          {/* Séparateur */}
          <div style={{ height: '1px', background: 'rgba(255,255,255,0.07)', margin: '0.5rem 0' }} />
          {/* Frais */}
          <button className={`nav-btn${section === 'frais' && tab === 'new' ? ' on' : ''}`} onClick={() => { switchSection('frais'); setTab('new'); }}>
            <IconPlus /> Nouvelle note de frais
          </button>
          <button className={`nav-btn${section === 'frais' && tab === 'list' ? ' on' : ''}`} onClick={() => { switchSection('frais'); setTab('list'); }}>
            <IconList /> Mes notes de frais {pendingExpenses > 0 && <span className="nb">{pendingExpenses}</span>}
          </button>
        </div>
        <button className="sb-logout" onClick={onLogout}><IconLogout /> Déconnexion</button>
      </div>

      {/* ── Contenu ── */}
      <div className="main-area">
        {section === 'conges' && tab === 'new'  && <TabLeaveNew   user={user} />}
        {section === 'conges' && tab === 'list' && <TabLeaveList  user={user} />}
        {section === 'frais'  && tab === 'new'  && <TabExpenseNew user={user} />}
        {section === 'frais'  && tab === 'list' && <TabExpenseList user={user} />}
      </div>
    </div>
  );
};

export default EmployeeDashPage;
