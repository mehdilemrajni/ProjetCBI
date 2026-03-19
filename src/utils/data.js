// ─── UTILISATEURS ───────────────────────────────────────────────────────────
export const USERS = [
  { id: 1, email: 'admin@cbi.ma',  password: 'admin123', role: 'admin',    name: 'Direction RH' },
  { id: 2, email: 'ahmed@cbi.ma',  password: 'ahmed123', role: 'employee', name: 'Ahmed Benali', department: 'Informatique' },
  { id: 3, email: 'sara@cbi.ma',   password: 'sara123',  role: 'employee', name: 'Sara Idrissi',  department: 'Finance' },
];

// ─── CONGÉS ─────────────────────────────────────────────────────────────────
export const EXC_MAP = {
  deces:    "Décès d'un proche",
  mariage:  'Mariage',
  naissance:"Naissance d'un enfant",
  accident: 'Accident',
  maladie:  'Maladie grave',
  autre:    'Autre circonstance',
};

// ─── NOTES DE FRAIS ─────────────────────────────────────────────────────────
export const CAT_LABEL = {
  transport:    'Transport',
  hebergement:  'Hébergement',
  repas:        'Repas / Restauration',
  materiel:     'Matériel / Fournitures',
  formation:    'Formation',
  communication:'Communication',
  autre:        'Autre',
};

export const TRANSPORT_SUBTYPES = [
  'Taxi', 'Train', 'Avion', 'Bus / Car',
  'Ma voiture', 'Gasoil', 'Location de voiture', 'Moto / Scooter', 'Autre',
];

export const REPAS_SUBTYPES = [
  "Petit-déjeuner", 'Déjeuner', 'Dîner', "Repas d'affaires", 'Café / Pause', 'Autre',
];

// ─── ÉTAT GLOBAL (simple store en mémoire) ──────────────────────────────────
let _requests = [];
let _expenses = [];

export const store = {
  getRequests: () => _requests,
  addRequest:  (r) => { _requests = [..._requests, r]; },
  updateRequest:(id, status) => {
    _requests = _requests.map(r => r.id === id ? { ...r, status } : r);
  },

  getExpenses: () => _expenses,
  addExpense:  (e) => { _expenses = [..._expenses, e]; },
  updateExpense:(id, status) => {
    _expenses = _expenses.map(e => e.id === id ? { ...e, status } : e);
  },
};
