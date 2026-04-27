import { Zap, Bell, BarChart3, ArrowRight } from 'lucide-react'; 
import type { Page } from '../App'; // Importamos el tipo Page que definimos en App
import '../css/HomeStyle.css';

// 1. Definimos qué props recibe el Home
interface HomeProps {
  onNavigate: (page: Page) => void;
}

// 2. Le decimos al componente que use esas props
const Home = ({ onNavigate }: HomeProps) => { 
  const stats = [
    { label: 'Reducción de tiempo', value: '35%', detail: 'En procesos de conteo manual' },
    { label: 'Precisión IA', value: '92%', detail: 'En detección de productos' },
    { label: 'Menos quiebres', value: '28%', detail: 'Optimización de stock crítico' },
  ];

  return (
    <div className="home-wrapper">
      <section className="hero">
        <div className="hero-content">
          <div className="badge">
            <span className="pulse"></span> Tecnología basada en IA
          </div>
          <h1>Smart<span>Retail</span>: El futuro de los inventarios</h1>
          <p>
            Automatizamos el control de stock en tiempo real mediante visión por computadora 
            y cámaras de bajo costo. Precisión y eficiencia para el retail moderno.
          </p>
          <div className="hero-btns">
            {/* 3. Ahora onNavigate ya existe y funcionará aquí */}
            <button 
              className="btn-primary" 
              onClick={() => onNavigate('dashboard')}
            >
              Comenzar ahora <ArrowRight size={18} />
            </button>
            <button className="btn-secondary">Estudio de viabilidad</button>
          </div>
        </div>
      </section>


      <section className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
            <p className="stat-detail">{stat.detail}</p>
          </div>
        ))}
      </section>

      <section className="features">
        <div className="features-header">
          <h2>Optimización Inteligente</h2>
          <p>Nuestra tecnología resuelve los desafíos críticos de las tiendas medianas y pequeñas.</p>
        </div>
        
        <div className="features-container">
          <div className="feature-item">
            <div className="icon-box">
              <Zap className="feat-icon" />
            </div>
            <h3>Visión en Tiempo Real</h3>
            <p>Monitoreo constante de estanterías mediante algoritmos de aprendizaje profundo.</p>
          </div>

          <div className="feature-item">
            <div className="icon-box">
              <Bell className="feat-icon" />
            </div>
            <h3>Alertas Inteligentes</h3>
            <p>Notificaciones automáticas ante productos agotados o artículos en mal estado.</p>
          </div>

          <div className="feature-item">
            <div className="icon-box">
              <BarChart3 className="feat-icon" />
            </div>
            <h3>Analítica Predictiva</h3>
            <p>Reducción de pérdidas mediante la integración con sistemas ERP de gestión.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;