import { useEffect, useState, useCallback } from 'react';
import { Package, Bell, AlertTriangle, RefreshCw, Layers, CheckCircle, UserPlus, X, Users, ShieldCheck } from 'lucide-react';
import { apiFetch, logout } from '../services/api';
import '../css/DashboardStyle.css';

const REFRESH_INTERVAL = 5000;

interface StockItem {
  producto: string;
  cantidad: number;
  ultima_actualizacion: string;
}

interface Notificacion {
  id: number;
  producto: string;
  nivel: 'disponible' | 'bajo_stock' | 'agotado';
  fecha: string;
}

interface Usuario {
  id: number;
  username: string;
  rol: string;
  activo: number;
  creado: string;
}

const NIVEL_LABEL: Record<string, string> = {
  disponible: 'Disponible',
  bajo_stock: 'Bajo Stock',
  agotado:    'Agotado',
};

const NIVEL_PILL: Record<string, string> = {
  disponible: 'ok',
  bajo_stock: 'low',
  agotado:    'empty',
};

const NIVEL_ICON: Record<string, React.ReactNode> = {
  disponible: <CheckCircle size={16} />,
  bajo_stock: <AlertTriangle size={16} />,
  agotado:    <AlertTriangle size={16} />,
};

function nivelDesde(cantidad: number): string {
  if (cantidad === 0) return 'agotado';
  if (cantidad === 1) return 'bajo_stock';
  return 'disponible';
}


// ── Modal crear usuario ───────────────────────────────────────
const ModalCrearUsuario = ({ onClose }: { onClose: () => void }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rol,      setRol]      = useState('viewer');
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [exito,    setExito]    = useState('');

  const handleCrear = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setExito('');
    try {
      const res  = await apiFetch('/auth/usuarios', {
        method: 'POST',
        body:   JSON.stringify({ username, password, rol }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail ?? 'Error al crear usuario');
      setExito(`Usuario "${username}" creado correctamente`);
      setUsername('');
      setPassword('');
      setRol('viewer');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Crear usuario</h3>
          <button className="modal-close" onClick={onClose}><X size={18} /></button>
        </div>
        <form className="modal-form" onSubmit={handleCrear}>
          <div className="modal-field">
            <label>Usuario</label>
            <input type="text" placeholder="nombre de usuario" value={username}
              onChange={e => setUsername(e.target.value)} disabled={loading} required />
          </div>
          <div className="modal-field">
            <label>Contraseña</label>
            <input type="password" placeholder="••••••••" value={password}
              onChange={e => setPassword(e.target.value)} disabled={loading} required />
          </div>
          <div className="modal-field">
            <label>Rol</label>
            <select value={rol} onChange={e => setRol(e.target.value)} disabled={loading}>
              <option value="viewer">Viewer — solo lectura</option>
              <option value="admin">Admin — acceso completo</option>
            </select>
          </div>
          {error && <div className="modal-error">{error}</div>}
          {exito && <div className="modal-exito">{exito}</div>}
          <div className="modal-actions">
            <button type="button" className="modal-cancel" onClick={onClose}>Cancelar</button>
            <button type="submit" className="modal-submit" disabled={loading}>
              {loading ? 'Creando...' : 'Crear usuario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


// ── Panel Admin — solo gestión de usuarios ────────────────────
const PanelAdmin = () => {
  const [usuarios, setUsuarios]         = useState<Usuario[]>([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState<string | null>(null);
  const [ultimaAct, setUltimaAct]       = useState('');
  const [refreshing, setRefreshing]     = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  const username = localStorage.getItem('username') ?? 'Admin';

  const fetchData = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const res = await apiFetch('/auth/usuarios');
      if (!res.ok) throw new Error('Error del servidor');
      setUsuarios(await res.json());
      setError(null);
      setUltimaAct(new Date().toLocaleTimeString('es-CO'));
    } catch {
      setError('No se puede conectar con la API.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    const t = setInterval(fetchData, REFRESH_INTERVAL);
    return () => clearInterval(t);
  }, [fetchData]);

  const desactivarUsuario = async (uname: string) => {
    if (!confirm(`¿Desactivar a "${uname}"?`)) return;
    await apiFetch(`/auth/usuarios/${uname}/desactivar`, { method: 'PATCH' });
    fetchData(true);
  };

  const totalClientes   = usuarios.filter(u => u.rol === 'viewer').length;
  const clientesActivos = usuarios.filter(u => u.rol === 'viewer' && u.activo).length;
  const clientesInactivos = usuarios.filter(u => u.rol === 'viewer' && !u.activo).length;
  const totalAdmins     = usuarios.filter(u => u.rol === 'admin').length;

  return (
    <div className="dashboard-wrapper">
      {modalAbierto && (
        <ModalCrearUsuario onClose={() => { setModalAbierto(false); fetchData(); }} />
      )}

      <header className="dash-header">
        <div>
          <div className="admin-badge"><ShieldCheck size={16} /> Panel de administración</div>
          <h1>SmartRetail Admin</h1>
          <p>
            Gestión de usuarios del servicio
            {ultimaAct && <span className="last-update"> · {ultimaAct}</span>}
          </p>
        </div>
        <div className="header-actions">
          <span className="user-info">
            {username} · <span className="rol-badge admin">admin</span>
          </span>
          <button className="crear-usuario-btn" onClick={() => setModalAbierto(true)}>
            <UserPlus size={16} /> Crear usuario
          </button>
          <button className="refresh-btn" onClick={() => fetchData(true)} disabled={refreshing}>
            <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
          <button className="logout-btn" onClick={logout}>Cerrar sesión</button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      {/* Resumen de usuarios */}
      <div className="admin-stats">
        <div className="admin-stat-card">
          <Users size={20} />
          <div>
            <span className="stat-num">{totalClientes}</span>
            <span className="stat-label">Total clientes</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <CheckCircle size={20} color="#22c55e" />
          <div>
            <span className="stat-num" style={{ color: '#22c55e' }}>{clientesActivos}</span>
            <span className="stat-label">Clientes activos</span>
          </div>
        </div>
        <div className="admin-stat-card warn">
          <AlertTriangle size={20} />
          <div>
            <span className="stat-num">{clientesInactivos}</span>
            <span className="stat-label">Clientes inactivos</span>
          </div>
        </div>
        <div className="admin-stat-card">
          <ShieldCheck size={20} color="#646cff" />
          <div>
            <span className="stat-num" style={{ color: '#646cff' }}>{totalAdmins}</span>
            <span className="stat-label">Administradores</span>
          </div>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <section className="dash-card main-table">
        <div className="card-header">
          <Users size={20} color="#646cff" />
          <h2>Gestión de usuarios</h2>
        </div>

        {loading ? (
          <div className="loading-state">Cargando usuarios...</div>
        ) : usuarios.length === 0 ? (
          <div className="empty-state">No hay usuarios registrados.</div>
        ) : (
          <table className="stock-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Rol</th>
                <th>Estado</th>
                <th>Fecha de registro</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map(u => (
                <tr key={u.id}>
                  <td style={{ color: 'var(--color-text-tertiary)' }}>#{u.id}</td>
                  <td><strong>{u.username}</strong></td>
                  <td>
                    <span className={`rol-badge ${u.rol}`}>{u.rol}</span>
                  </td>
                  <td>
                    <span className={`status-pill ${u.activo ? 'ok' : 'empty'}`}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td>{new Date(u.creado).toLocaleDateString('es-CO', {
                    year: 'numeric', month: 'short', day: 'numeric'
                  })}</td>
                  <td>
                    {u.rol !== 'admin' && u.activo ? (
                      <button
                        className="btn-desactivar"
                        onClick={() => desactivarUsuario(u.username)}
                      >
                        Desactivar
                      </button>
                    ) : (
                      <span style={{ color: 'var(--color-text-tertiary)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
};


// ── Panel Viewer (cliente) ────────────────────────────────────
const PanelViewer = () => {
  const [stock, setStock]           = useState<StockItem[]>([]);
  const [notifs, setNotifs]         = useState<Notificacion[]>([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState<string | null>(null);
  const [ultimaAct, setUltimaAct]   = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const username    = localStorage.getItem('username') ?? 'Tienda';
  const agotados    = stock.filter(s => s.cantidad === 0).length;
  const bajoStock   = stock.filter(s => s.cantidad === 1).length;
  const disponibles = stock.filter(s => s.cantidad >= 2).length;

  const fetchData = useCallback(async (manual = false) => {
    if (manual) setRefreshing(true);
    try {
      const [stockRes, alertRes] = await Promise.all([
        apiFetch('/stock'),
        apiFetch('/notificaciones'),
      ]);
      if (!stockRes.ok || !alertRes.ok) throw new Error('Error del servidor');
      setStock(await stockRes.json());
      setNotifs(await alertRes.json());
      setError(null);
      setUltimaAct(new Date().toLocaleTimeString('es-CO'));
    } catch {
      setError('No se puede conectar con la API. ¿Está corriendo uvicorn?');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    const t = setInterval(fetchData, REFRESH_INTERVAL);
    return () => clearInterval(t);
  }, [fetchData]);

  return (
    <div className="dashboard-wrapper">
      <header className="dash-header">
        <div>
          <h1>Mi Inventario</h1>
          <p>
            {username}
            {ultimaAct && <span className="last-update"> · Actualizado: {ultimaAct}</span>}
          </p>
        </div>
        <div className="header-actions">
          <span className="user-info">
            <span className="rol-badge viewer">viewer</span>
          </span>
          <button className="refresh-btn" onClick={() => fetchData(true)} disabled={refreshing}>
            <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
            {refreshing ? 'Actualizando...' : 'Actualizar'}
          </button>
          <button className="logout-btn" onClick={logout}>Cerrar sesión</button>
        </div>
      </header>

      {error && (
        <div className="error-banner">
          <AlertTriangle size={16} /> {error}
        </div>
      )}

      <div className="dash-grid">
        <section className="dash-card main-table">
          <div className="card-header">
            <Package size={20} color="#646cff" />
            <h2>Estado del inventario</h2>
          </div>
          {loading ? (
            <div className="loading-state">Cargando inventario...</div>
          ) : stock.length === 0 ? (
            <div className="empty-state">
              Sin datos aún. El sistema de detección está procesando.
            </div>
          ) : (
            <table className="stock-table">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cantidad</th>
                  <th>Última detección</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {stock.map((item, i) => {
                  const nivel = nivelDesde(item.cantidad);
                  return (
                    <tr key={i}>
                      <td>{item.producto}</td>
                      <td>{item.cantidad} {item.cantidad === 1 ? 'unidad' : 'unidades'}</td>
                      <td>{new Date(item.ultima_actualizacion).toLocaleString('es-CO')}</td>
                      <td>
                        <span className={`status-pill ${NIVEL_PILL[nivel]}`}>
                          {NIVEL_LABEL[nivel]}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>

        <aside className="dash-sidebar">
          <section className="dash-card alerts-section">
            <div className="card-header">
              <Bell size={20} color="#ff4646" />
              <h2>Alertas recientes</h2>
            </div>
            <div className="alerts-list">
              {notifs.length === 0 ? (
                <p className="empty-state">Sin alertas</p>
              ) : (
                notifs.map(n => (
                  <div key={n.id} className={`alert-item ${NIVEL_PILL[n.nivel] ?? 'info'}`}>
                    {NIVEL_ICON[n.nivel]}
                    <div className="alert-body">
                      <span className="alert-producto">{n.producto}</span>
                      <span className="alert-nivel">{NIVEL_LABEL[n.nivel]}</span>
                      <span className="alert-fecha">
                        {new Date(n.fecha).toLocaleString('es-CO')}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="dash-card summary-card">
            <div className="card-header">
              <Layers size={20} color="#646cff" />
              <h2>Resumen</h2>
            </div>
            <div className="mini-stats">
              <div className="mini-stat">
                <span className="label">Disponibles</span>
                <span className="value ok">{disponibles}</span>
              </div>
              <div className="mini-stat">
                <span className="label">Bajo stock</span>
                <span className="value low">{bajoStock}</span>
              </div>
              <div className="mini-stat">
                <span className="label">Agotados</span>
                <span className="value empty">{agotados}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
};


// ── Entrada principal ─────────────────────────────────────────
export const Dashboard = () => {
  const rol = localStorage.getItem('rol');
  return rol === 'admin' ? <PanelAdmin /> : <PanelViewer />;
};