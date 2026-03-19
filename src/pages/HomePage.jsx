// Page d'accueil — CBI Groupe
const HomePage = ({ onNavigate }) => {
  return (
    <div className="home">
      <div className="home-grid" />
      <div className="home-content">
        <div className="logo-wrap">CBI</div>
        <p className="home-eyebrow">Groupe CBI — Producteur de productivité</p>
        <h1 className="home-h1">
          Système de Gestion des <em>Congés</em> et <em>Notes de Frais</em>
        </h1>
        <div className="home-line" />
        <p className="home-p">
          Gérez facilement les demandes de congés et les notes de frais de vos
          employés. Une plateforme simple et rapide pour améliorer la
          communication entre les employés et l'administration RH.
        </p>
        <div className="home-stats">
          <div className="hs">
            <div className="hs-n">250+</div>
            <div className="hs-l">Employés</div>
          </div>
          <div className="hs">
            <div className="hs-n">5</div>
            <div className="hs-l">Départements</div>
          </div>
          <div className="hs">
            <div className="hs-n">24h</div>
            <div className="hs-l">Délai réponse</div>
          </div>
        </div>
        <div className="home-btns">
          <button className="btn-cta" onClick={() => onNavigate('login', 'conges')}>
            Gestion de Congés →
          </button>
          <button className="btn-cta outline" onClick={() => onNavigate('login', 'frais')}>
            Notes de Frais →
          </button>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
