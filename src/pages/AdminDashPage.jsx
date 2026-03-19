import { useState } from 'react';
import { EXC_MAP, CAT_LABEL, store } from '../utils/data';
import { IconCalendar, IconReceipt, IconClock, IconCheck, IconX, IconAll, IconLogout } from '../components/Icons';

// ── Sous-composant : Gestion des Congés ─────────────────────────────────────
const AdminLeaves = () => {
  const [filter, setFilter] = useState('pending');
  const [, forceUpdate] = useState(0);

  const all = store.getRequests();
  const list = filter === 'all'
    ? [...all].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : all.filter(r => r.status === filter);

  const decide = (id, status) => {
    store.updateRequest(id, status);
    forceUpdate(n => n + 1);
  };

  const statusLabel = s => s === 'pending' ? 'En attente' : s === 'approved' ? 'Approuvé' : 'Refusé';

  const tabs = [
    { key: 'pending',  label: 'En attente', icon: <IconClock /> },
    { key: 'approved', label: 'Approuvés',  icon: <IconCheck /> },
    { key: 'refused',  label: 'Refusés',    icon: <IconX /> },
    { key: 'all',      label: 'Tous',       icon: <IconAll /> },
  ];

  return (
    <>
      <div className="pg-title">Gestion des Congés</div>
      <p className="pg-sub">Approuvez ou refusez les demandes des employés</p>

      {/* Stats */}
      <div className="stats-row">
        <div className="sc" style={{ color: 'var(--gold)' }}>
          <div className="sc-n">{all.length}</div>
          <div className="sc-l">Total</div>
        </div>
        <div className="sc" style={{ color: 'var(--orange)' }}>
          <div className="sc-n">{all.filter(r => r.status === 'pending').length}</div>
          <div className="sc-l">En attente</div>
        </div>
        <div className="sc" style={{ color: 'var(--green)' }}>
          <div className="sc-n">{all.filter(r => r.status === 'approved').length}</div>
          <div className="sc-l">Approuvés</div>
        </div>
        <div className="sc" style={{ color: 'var(--red)' }}>
          <div className="sc-n">{all.filter(r => r.status === 'refused').length}</div>
          <div className="sc-l">Refusés</div>
        </div>
      </div>

      {/* Tabs filtre */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            className={`nav-btn${filter === t.key ? ' on' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setFilter(t.key)}
          >
            {t.icon} {t.label}
            {t.key === 'pending' && all.filter(r => r.status === 'pending').length > 0 && (
              <span className="nb">{all.filter(r => r.status === 'pending').length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Liste */}
      {list.length === 0 ? (
        <div className="empty-state">
          <p>{filter === 'pending' ? 'Aucune demande en attente !' : 'Aucune demande.'}</p>
        </div>
      ) : (
        list.map(r => (
          <div key={r.id} className="req-card">
            <div className="req-top">
              <div>
                <div className="req-name">{r.userName}</div>
                <div className="req-dept">{r.department || ''}</div>
              </div>
              <span className={`badge b-${r.status}`}>{statusLabel(r.status)}</span>
            </div>
            <div className="req-meta">
              <span>{r.type === 'exceptional' ? 'Exceptionnel' + (r.exception ? ' — ' + EXC_MAP[r.exception] : '') : 'Congé Normal'}</span>
              <span>Du <strong>{r.startDate}</strong> au <strong>{r.endDate}</strong></span>
              <span><strong>{r.days} jour{r.days > 1 ? 's' : ''}</strong></span>
              <span>{new Date(r.createdAt).toLocaleDateString('fr-FR')}</span>
            </div>
            {r.comment && (
              <p style={{ fontSize: '0.78rem', color: 'var(--gray)', fontStyle: 'italic', marginBottom: '0.6rem' }}>"{r.comment}"</p>
            )}
            {r.status === 'pending' && (
              <div className="req-acts">
                <button className="btn-ok" onClick={() => decide(r.id, 'approved')}>Approuver</button>
                <button className="btn-ko" onClick={() => decide(r.id, 'refused')}>Refuser</button>
              </div>
            )}
          </div>
        ))
      )}
    </>
  );
};

// ── Sous-composant : Gestion des Notes de Frais ──────────────────────────────
const AdminExpenses = () => {
  const [filter, setFilter] = useState('pending');
  const [, forceUpdate] = useState(0);

  const all = store.getExpenses();
  const list = filter === 'all'
    ? [...all].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    : all.filter(e => e.status === filter);

  const decide = (id, status) => {
    store.updateExpense(id, status);
    forceUpdate(n => n + 1);
  };

  const statusLabel = s => s === 'pending' ? 'En attente' : s === 'approved' ? 'Approuvé' : 'Refusé';

  const tabs = [
    { key: 'pending',  label: 'En attente', icon: <IconClock /> },
    { key: 'approved', label: 'Approuvées', icon: <IconCheck /> },
    { key: 'refused',  label: 'Refusées',   icon: <IconX /> },
    { key: 'all',      label: 'Toutes',     icon: <IconAll /> },
  ];

  const amtApproved = all.filter(e => e.status === 'approved').reduce((s, e) => s + e.amount, 0);
  const amtPending  = all.filter(e => e.status === 'pending').reduce((s, e) => s + e.amount, 0);

  return (
    <>
      <div className="pg-title">Gestion des Notes de Frais</div>
      <p className="pg-sub">Approuvez ou refusez les notes de frais des employés</p>

      {/* Stats */}
      <div className="stats-row">
        <div className="sc" style={{ color: 'var(--gold)' }}>
          <div className="sc-n">{all.length}</div>
          <div className="sc-l">Total</div>
        </div>
        <div className="sc" style={{ color: 'var(--orange)' }}>
          <div className="sc-n">{all.filter(e => e.status === 'pending').length}</div>
          <div className="sc-l">En attente</div>
        </div>
        <div className="sc" style={{ color: 'var(--green)' }}>
          <div className="sc-n">{amtApproved.toFixed(0)}</div>
          <div className="sc-l">Approuvé (MAD)</div>
        </div>
        <div className="sc" style={{ color: 'var(--purple)' }}>
          <div className="sc-n">{amtPending.toFixed(0)}</div>
          <div className="sc-l">En attente (MAD)</div>
        </div>
      </div>

      {/* Tabs filtre */}
      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '1.2rem', flexWrap: 'wrap' }}>
        {tabs.map(t => (
          <button
            key={t.key}
            className={`nav-btn${filter === t.key ? ' on' : ''}`}
            style={{ width: 'auto' }}
            onClick={() => setFilter(t.key)}
          >
            {t.icon} {t.label}
            {t.key === 'pending' && all.filter(e => e.status === 'pending').length > 0 && (
              <span className="nb">{all.filter(e => e.status === 'pending').length}</span>
            )}
          </button>
        ))}
      </div>

      {/* Liste */}
      {list.length === 0 ? (
        <div className="empty-state">
          <p>{filter === 'pending' ? 'Aucune note en attente !' : 'Aucune note de frais.'}</p>
        </div>
      ) : (
        list.map(e => (
          <div key={e.id} className="req-card">
            <div className="req-top">
              <div>
                <div className="req-name">
                  {e.userName}{' '}
                  <span className="cat-pill">
                    {CAT_LABEL[e.category] || e.category}{e.subtype ? ' — ' + e.subtype : ''}
                  </span>
                </div>
                <div className="req-dept">{e.department || ''}</div>
              </div>
              <span className={`badge b-${e.status}`}>{statusLabel(e.status)}</span>
            </div>
            <div className="req-meta">
              <span style={{ color: 'var(--white)', fontWeight: 600 }}>{e.description}</span>
              <span className="amount-big">{e.amount.toFixed(2)} MAD</span>
              <span>Date : <strong>{e.date}</strong></span>
              <span>{new Date(e.createdAt).toLocaleDateString('fr-FR')}</span>
            </div>
            {e.comment && (
              <p style={{ fontSize: '0.78rem', color: 'var(--gray)', fontStyle: 'italic', marginBottom: '0.6rem' }}>"{e.comment}"</p>
            )}
            {e.status === 'pending' && (
              <div className="req-acts">
                <button className="btn-ok" onClick={() => decide(e.id, 'approved')}>Approuver</button>
                <button className="btn-ko" onClick={() => decide(e.id, 'refused')}>Refuser</button>
              </div>
            )}
          </div>
        ))
      )}
    </>
  );
};

// ── Dashboard Admin principal ────────────────────────────────────────────────
const AdminDashPage = ({ user, onLogout }) => {
  const [section, setSection] = useState('conges');

  const pendingLeaves   = store.getRequests().filter(r => r.status === 'pending').length;
  const pendingExpenses = store.getExpenses().filter(e => e.status === 'pending').length;

  return (
    <div className="dash">
      {/* ── Sidebar ── */}
      <div className="sidebar">
        <div className="sb-logo">
          <div className="sb-mark">CBI</div>
          <span className="sb-title">Admin RH</span>
        </div>
        <div className="sb-user">
          <div className="sb-name">{user.name}</div>
          <div className="sb-role">Administrateur</div>
        </div>
        <div className="sb-nav">
          <button
            className={`nav-btn${section === 'conges' ? ' on' : ''}`}
            onClick={() => setSection('conges')}
          >
            <IconCalendar /> Congés
            {pendingLeaves > 0 && <span className="nb">{pendingLeaves}</span>}
          </button>
          <button
            className={`nav-btn${section === 'frais' ? ' on' : ''}`}
            onClick={() => setSection('frais')}
          >
            <IconReceipt /> Notes de Frais
            {pendingExpenses > 0 && <span className="nb">{pendingExpenses}</span>}
          </button>
        </div>
        <button className="sb-logout" onClick={onLogout}>
          <IconLogout /> Déconnexion
        </button>
      </div>

      {/* ── Contenu ── */}
      <div className="main-area">
        {section === 'conges'  && <AdminLeaves />}
        {section === 'frais'   && <AdminExpenses />}
      </div>
    </div>
  );
};

export default AdminDashPage;
