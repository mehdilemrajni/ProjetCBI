import { useState } from 'react';
import { EXC_MAP, CAT_LABEL, store } from '../utils/data';
import { IconCalendar, IconReceipt, IconLogout } from '../components/Icons';

// Page récapitulatif — toutes les demandes de l'employé (congés + frais)
const MyrequestsPage = ({ user, onLogout }) => {
  const [tab, setTab] = useState('conges');

  const myLeaves = store.getRequests()
    .filter(r => r.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const myExpenses = store.getExpenses()
    .filter(e => e.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const pendingLeaves   = myLeaves.filter(r => r.status === 'pending').length;
  const pendingExpenses = myExpenses.filter(e => e.status === 'pending').length;

  const totalApproved = myExpenses.filter(e => e.status === 'approved').reduce((s, e) => s + e.amount, 0);
  const totalPending  = myExpenses.filter(e => e.status === 'pending').reduce((s, e) => s + e.amount, 0);

  const statusLabel = s => s === 'pending' ? 'En attente' : s === 'approved' ? 'Approuvé' : 'Refusé';

  return (
    <div className="dash">
      {/* ── Sidebar ── */}
      <div className="sidebar">
        <div className="sb-logo">
          <div className="sb-mark">CBI</div>
          <span className="sb-title">Mes Demandes</span>
        </div>
        <div className="sb-user">
          <div className="sb-name">{user.name}</div>
          <div className="sb-role">Employé · {user.department}</div>
        </div>
        <div className="sb-nav">
          <button
            className={`nav-btn${tab === 'conges' ? ' on' : ''}`}
            onClick={() => setTab('conges')}
          >
            <IconCalendar /> Congés
            {pendingLeaves > 0 && <span className="nb">{pendingLeaves}</span>}
          </button>
          <button
            className={`nav-btn${tab === 'frais' ? ' on' : ''}`}
            onClick={() => setTab('frais')}
          >
            <IconReceipt /> Notes de frais
            {pendingExpenses > 0 && <span className="nb">{pendingExpenses}</span>}
          </button>
        </div>
        <button className="sb-logout" onClick={onLogout}>
          <IconLogout /> Déconnexion
        </button>
      </div>

      {/* ── Contenu ── */}
      <div className="main-area">
        {/* ── CONGÉS ── */}
        {tab === 'conges' && (
          <>
            <div className="pg-title">Mes demandes de congé</div>
            <p className="pg-sub">{myLeaves.length} demande{myLeaves.length !== 1 ? 's' : ''} au total</p>

            {myLeaves.length === 0 ? (
              <div className="empty-state"><p>Aucune demande soumise.</p></div>
            ) : (
              myLeaves.map(r => (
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

        {/* ── FRAIS ── */}
        {tab === 'frais' && (
          <>
            <div className="pg-title">Mes notes de frais</div>
            <p className="pg-sub">{myExpenses.length} note{myExpenses.length !== 1 ? 's' : ''} au total</p>

            {myExpenses.length > 0 && (
              <div className="total-bar">
                <span style={{ fontSize: '0.81rem', color: 'var(--gray)' }}>
                  Approuvé : <strong style={{ color: 'var(--green)' }}>{totalApproved.toFixed(2)} MAD</strong>
                </span>
                <span style={{ fontSize: '0.81rem', color: 'var(--gray)' }}>
                  En attente : <strong style={{ color: 'var(--orange)' }}>{totalPending.toFixed(2)} MAD</strong>
                </span>
              </div>
            )}

            {myExpenses.length === 0 ? (
              <div className="empty-state"><p>Aucune note de frais soumise.</p></div>
            ) : (
              myExpenses.map(e => (
                <div key={e.id} className={`my-req ${e.status}`}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.3rem' }}>
                    <div>
                      <span className="cat-pill">
                        {CAT_LABEL[e.category] || e.category}{e.subtype ? ' — ' + e.subtype : ''}
                      </span>
                      <span style={{ fontWeight: 600, fontSize: '0.88rem' }}>{e.description}</span>
                    </div>
                    <span className={`badge b-${e.status}`}>{statusLabel(e.status)}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.9rem', flexWrap: 'wrap', fontSize: '0.78rem', color: 'var(--gray)', alignItems: 'center' }}>
                    <span className="amount-big">{e.amount.toFixed(2)} MAD</span>
                    <span>Date : <strong style={{ color: 'var(--white)' }}>{e.date}</strong></span>
                    <span>{new Date(e.createdAt).toLocaleDateString('fr-FR')}</span>
                  </div>
                  {e.comment && (
                    <p style={{ marginTop: '0.4rem', fontSize: '0.78rem', color: 'var(--gray)', fontStyle: 'italic' }}>"{e.comment}"</p>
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

export default MyrequestsPage;
