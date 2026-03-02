import '../css/FooterStyle.css';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-left">
          <span className="footer-logo">Smart<span>Retail</span></span>
          <p className="copyright">© {currentYear} Todos los derechos reservados.</p>
        </div>

        <div className="footer-center">
          <a href="#">Privacidad</a>
          <a href="#">Términos</a>
          <a href="#">Soporte</a>
        </div>

        <div className="footer-right">
          <div className="status-indicator">
            <span className="dot"></span>
            Sistemas Operativos
          </div>
        </div>
      </div>
    </footer>
  );
};