import type { Page } from '../App';
import '../css/HeaderStyle.css';

interface HeaderProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export const Header = ({ currentPage, onNavigate }: HeaderProps) => {
  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={() => onNavigate('home')}>
          Smart<span>Retail</span>
        </div>

        <nav className="nav">
          <button
            className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
            onClick={() => onNavigate('home')}
          >
            Home
          </button>
          <button className="nav-link">Información</button>
        </nav>

        <div className="actions">
          <button
            className="login-btn"
            onClick={() => onNavigate('login')}
          >
            Iniciar sesión
          </button>
        </div>
      </div>
    </header>
  );
};