import type { Page } from '../App';
import { logout } from '../services/api';
import '../css/HeaderStyle.css';

interface HeaderProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export const Header = ({ currentPage, onNavigate }: HeaderProps) => {
  const estaAutenticado = currentPage === 'dashboard';

  const handleLogout = () => {
    logout();
    onNavigate('home');
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo" onClick={() => onNavigate('home')}>
          Smart<span>Retail</span>
        </div>

        <div className="actions">
          {estaAutenticado ? (
            <button className="logout-btn" onClick={handleLogout}>
              Cerrar sesión
            </button>
          ) : (
            <button
              className="login-btn"
              onClick={() => onNavigate('login')}
            >
              Iniciar sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
};