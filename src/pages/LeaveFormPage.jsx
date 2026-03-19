import { useState } from 'react';
import { EXC_MAP, store } from '../utils/data';
import { IconPlus, IconList, IconLogout } from '../components/Icons';

// Espace Employé — Demande de Congé
const LeaveFormPage = ({ user, onLogout }) => {
  const [tab,       setTab]       = useState('new');
  const [leaveType, setLeaveType] = useState('normal');
  const [startDate, setStartDate] = useState('');
  const [endDate,   setEndDate]   = useState('');
  const [excMotif,  setExcMotif]  = useState('');
  const [comment,   setComment]   = useState('');
  const [error,     setError]     = useState('');
  const [success,   setSuccess]   = useState(false);
  const [, forceUpdate] = useState(0);

  const calcDays = () => {
    if (!startDate || !endDate) return 0;
    return Math.max(0, Math.round((new Date(endDate) - new Date(startDate)) / 86400000) + 1);
  };

  const days = calcDays();

  const myRequests = store.getRequests()
    .filter(r => r.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const pendingCount = myRequests.filter(r => r.status === 'pending').length;

  const handleSubmit = () => {
    setError('');
    if (!startDate || !endDate) { setError('Veuillez sélectionner les dates.'); return; }
    if (new Date(endDate) < new Date(startDate)) { setError('Date de fin invalide.'); return; }
    if (leaveType === 'exceptional' && !excMotif) { setError('Veuillez sélectionner le motif.'); return; }

    store.addRequest({
      id:         Date.now(),
      userId:     user.id,
      userName:   user.name,
      department: user.department,
      type:       leaveType,
      exception:  leaveType === 'exceptional' ? excMotif : null,
      startDate, endDate, days, comment,
      status:     'pending',
      createdAt:  new Date().toISOString(),
    });

    setSuccess(true);
    setLeaveType('normal');
    setStartDate(''); setEndDate(''); setExcMotif(''); setComment('');
    forceUpdate(n => n + 1);
    setTimeout(() => setSuccess(false), 5000);
  };

  const statusLabel = s => s === 'pending' ? 'En attente' : s === 'approved' ? 'Approuvé' : 'Refusé';

  return (
    <div className="dash">
      {/* ── Sidebar ── */}
      <div className="sidebar">
        <div className="sb-logo">
          <div className="sb-mark">CBI</div>
          <span className="sb-title">Congés</span>
        </div>
        <div className="sb-user">
          <div className="sb-name">{user.name}</div>
          <div className="sb-role">Employé · {user.department}</div>
        </div>
        <div className="sb-nav">
          <button
            className={`nav-btn${tab === 'new' ? ' on' : ''}`}
            onClick={() => setTab('new')}
          >
            <IconPlus /> Nouvelle demande
          </button>
          <button
            className={`nav-btn${tab === 'my' ? ' on' : ''}`}
            onClick={() => setTab('my')}
          >
            <IconList /> Mes demandes
            {pendingCount > 0 && <span className="nb">{pendingCount}</span>}
          </button>
        </div>
        <button className="sb-logout" onClick={onLogout}>
          <IconLogout /> Déconnexion
        </button>
      </div>

      {/* ── Contenu principal ── */}
      <div className="main-area">
        {/* ── Onglet Nouvelle demande ── */}
        {tab === 'new' && (
          <>
            <div className="pg-title">Nouvelle demande de congé</div>
            <p className="pg-sub">Complétez le formulaire — votre responsable RH sera notifié.</p>

            {success && (
              <div className="success-bar">✓ Demande envoyée avec succès. En attente de validation.</div>
            )}

            <div className="form-card">
              {/* Type */}
              <div className="fg">
                <label className="fl">Type de congé</label>
                <div className="type-row">
                  <button
                    className={`type-btn${leaveType === 'normal' ? ' t-normal' : ''}`}
                    onClick={() => setLeaveType('normal')}
                  >
                    Congé Administratif
                  </button>
                  <button
                    className={`type-btn${leaveType === 'exceptional' ? ' t-exc' : ''}`}
                    onClick={() => setLeaveType('exceptional')}
                  >
                    Congé Exceptionnel
                  </button>
                </div>
                <p className="hint">
                  {leaveType === 'normal' ? 'Congé annuel payé standard.' : 'Pour circonstance particulière.'}
                </p>
              </div>

              {/* Motif exceptionnel */}
              {leaveType === 'exceptional' && (
                <div className="fg">
                  <label className="fl">Motif</label>
                  <select className="fi" value={excMotif} onChange={e => setExcMotif(e.target.value)}>
                    <option value="">-- Sélectionner le motif --</option>
                    {Object.entries(EXC_MAP).map(([k, v]) => (
                      <option key={k} value={k}>{v}</option>
                    ))}
                  </select>
                </div>
              )}

              {/* Dates */}
              <div className="form-row">
                <div className="fg">
                  <label className="fl">Date de début</label>
                  <input className="fi" type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </div>
                <div className="fg">
                  <label className="fl">Date de fin</label>
                  <input className="fi" type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                </div>
              </div>

              {/* Durée calculée */}
              {startDate && endDate && (
                <div className="days-pill">
                  Durée : {days} jour{days > 1 ? 's' : ''}
                </div>
              )}

              {/* Commentaire */}
              <div className="fg">
                <label className="fl">Commentaire (optionnel)</label>
                <textarea
                  className="fi" rows="3" placeholder="Précisions…"
                  style={{ resize: 'vertical' }}
                  value={comment} onChange={e => setComment(e.target.value)}
                />
              </div>

              {error && <div className="err-box">{error}</div>}
              <button className="btn-block" onClick={handleSubmit}>Envoyer la demande</button>
            </div>
          </>
        )}

        {/* ── Onglet Mes demandes ── */}
        {tab === 'my' && (
          <>
            <div className="pg-title">Mes demandes de congé</div>
            <p className="pg-sub">{myRequests.length} demande{myRequests.length !== 1 ? 's' : ''} au total</p>

            {myRequests.length === 0 ? (
              <div className="empty-state"><p>Aucune demande soumise.</p></div>
            ) : (
              myRequests.map(r => (
                <div key={r.id} className={`my-req ${r.status}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.3rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>
                      {r.type === 'exceptional'
                        ? 'Exceptionnel' + (r.exception ? ' — ' + EXC_MAP[r.exception] : '')
                        : 'Congé Normal'}
                    </span>
                    <span className={`badge b-${r.status}`}>{statusLabel(r.status)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--gray)' }}>
                    <span>Du <strong style={{ color: 'var(--white)' }}>{r.startDate}</strong> au <strong style={{ color: 'var(--white)' }}>{r.endDate}</strong></span>
                    <span><strong style={{ color: 'var(--white)' }}>{r.days} jour{r.days > 1 ? 's' : ''}</strong></span>
                    <span>{new Date(r.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {r.comment && (
                    <p style={{ marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--gray)', fontStyle: 'italic' }}>"{r.comment}"</p>
                  )}
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LeaveFormPage;
