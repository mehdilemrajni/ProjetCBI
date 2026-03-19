import { useState } from 'react';
import { CAT_LABEL, TRANSPORT_SUBTYPES, REPAS_SUBTYPES, store } from '../utils/data';
import { IconPlus, IconList, IconLogout } from '../components/Icons';

// Espace Employé — Note de Frais
const ExpenseFormPage = ({ user, onLogout }) => {
  const [tab,      setTab]      = useState('new');
  const [category, setCategory] = useState('');
  const [subtype,  setSubtype]  = useState({ transport: null, repas: null });
  const [desc,     setDesc]     = useState('');
  const [amount,   setAmount]   = useState('');
  const [date,     setDate]     = useState('');
  const [comment,  setComment]  = useState('');
  const [error,    setError]    = useState('');
  const [success,  setSuccess]  = useState(false);
  const [, forceUpdate] = useState(0);

  const myExpenses = store.getExpenses()
    .filter(e => e.userId === user.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const pendingCount = myExpenses.filter(e => e.status === 'pending').length;

  const totalApproved = myExpenses.filter(e => e.status === 'approved').reduce((s, e) => s + e.amount, 0);
  const totalPending  = myExpenses.filter(e => e.status === 'pending').reduce((s, e) => s + e.amount, 0);

  const onCatChange = (val) => {
    setCategory(val);
    setSubtype({ transport: null, repas: null });
  };

  const selectChip = (cat, val) => {
    setSubtype(prev => ({ ...prev, [cat]: val }));
  };

  const handleSubmit = () => {
    setError('');
    if (!category)                                        { setError('Veuillez sélectionner une catégorie.'); return; }
    if (category === 'transport' && !subtype.transport)   { setError('Veuillez sélectionner le type de transport.'); return; }
    if (category === 'repas'     && !subtype.repas)       { setError('Veuillez sélectionner le type de repas.'); return; }
    if (!desc.trim())                                     { setError('Veuillez saisir une description.'); return; }
    const amt = parseFloat(amount);
    if (!amt || amt <= 0)                                 { setError('Montant invalide.'); return; }
    if (!date)                                            { setError('Veuillez sélectionner une date.'); return; }

    const sub = category === 'transport' ? subtype.transport : category === 'repas' ? subtype.repas : null;

    store.addExpense({
      id:         Date.now(),
      userId:     user.id,
      userName:   user.name,
      department: user.department,
      category, subtype: sub,
      description: desc.trim(),
      amount: amt, date, comment,
      status:     'pending',
      createdAt:  new Date().toISOString(),
    });

    setSuccess(true);
    setCategory(''); setSubtype({ transport: null, repas: null });
    setDesc(''); setAmount(''); setDate(''); setComment('');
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
          <span className="sb-title">Notes de Frais</span>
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
            <IconPlus /> Nouvelle note
          </button>
          <button
            className={`nav-btn${tab === 'my' ? ' on' : ''}`}
            onClick={() => setTab('my')}
          >
            <IconList /> Mes notes
            {pendingCount > 0 && <span className="nb">{pendingCount}</span>}
          </button>
        </div>
        <button className="sb-logout" onClick={onLogout}>
          <IconLogout /> Déconnexion
        </button>
      </div>

      {/* ── Contenu principal ── */}
      <div className="main-area">
        {/* ── Onglet Nouvelle note ── */}
        {tab === 'new' && (
          <>
            <div className="pg-title">Nouvelle note de frais</div>
            <p className="pg-sub">Soumettez vos dépenses professionnelles pour remboursement.</p>

            {success && (
              <div className="success-bar">✓ Note envoyée avec succès. En attente de validation.</div>
            )}

            <div className="form-card">
              {/* Catégorie */}
              <div className="fg">
                <label className="fl">Catégorie</label>
                <select className="fi" value={category} onChange={e => onCatChange(e.target.value)}>
                  <option value="">-- Sélectionner une catégorie --</option>
                  {Object.entries(CAT_LABEL).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Sous-type Transport */}
              {category === 'transport' && (
                <div className="subtype-block">
                  <div className="subtype-label">Type de transport</div>
                  <div className="subtype-wrap">
                    {TRANSPORT_SUBTYPES.map(t => (
                      <span
                        key={t}
                        className={`chip${subtype.transport === t ? ' selected' : ''}`}
                        onClick={() => selectChip('transport', t)}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Sous-type Repas */}
              {category === 'repas' && (
                <div className="subtype-block">
                  <div className="subtype-label">Type de repas</div>
                  <div className="subtype-wrap">
                    {REPAS_SUBTYPES.map(r => (
                      <span
                        key={r}
                        className={`chip${subtype.repas === r ? ' selected' : ''}`}
                        onClick={() => selectChip('repas', r)}
                      >
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              <div className="fg" style={{ marginTop: '0.9rem' }}>
                <label className="fl">Description</label>
                <input
                  className="fi" type="text"
                  placeholder="Ex: Billet de train Casablanca-Rabat"
                  value={desc} onChange={e => setDesc(e.target.value)}
                />
              </div>

              {/* Montant + Date */}
              <div className="form-row">
                <div className="fg">
                  <label className="fl">Montant (MAD)</label>
                  <input
                    className="fi" type="number" placeholder="0.00" min="0" step="0.01"
                    value={amount} onChange={e => setAmount(e.target.value)}
                  />
                </div>
                <div className="fg">
                  <label className="fl">Date de la dépense</label>
                  <input
                    className="fi" type="date"
                    value={date} onChange={e => setDate(e.target.value)}
                  />
                </div>
              </div>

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
              <button className="btn-block" onClick={handleSubmit}>Soumettre la note</button>
            </div>
          </>
        )}

        {/* ── Onglet Mes notes ── */}
        {tab === 'my' && (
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

export default ExpenseFormPage;
