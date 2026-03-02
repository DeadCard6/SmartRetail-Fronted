import '../css/LoginStyle.css';

const Login = () => {
  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h2>Bienvenido a <span>SmartRetail</span></h2>
          <p>Ingresa tus credenciales para continuar</p>
        </div>

        <form className="login-form" onSubmit={(e) => e.preventDefault()}>
          <div className="input-group">
            <label htmlFor="email">Correo Electrónico</label>
            <input type="email" id="email" placeholder="nombre@ejemplo.com" required />
          </div>

          <div className="input-group">
            <label htmlFor="password">Contraseña</label>
            <input type="password" id="password" placeholder="••••••••" required />
          </div>

          <div className="login-options">
            <label className="remember-me">
              <input type="checkbox" /> Recordarme
            </label>
            <a href="#" className="forgot-password">¿Olvidaste tu contraseña?</a>
          </div>

          <button type="submit" className="submit-btn">
            Entrar al Panel
          </button>
        </form>

        <div className="login-footer">
          <p>¿No tienes cuenta? <a href="#">Contáctanos</a></p>
        </div>
      </div>
    </div>
  );
};

export default Login;