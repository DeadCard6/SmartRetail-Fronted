import { useState } from 'react';
import { HashRouter } from 'react-router-dom';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import { Login } from './pages/Login';
import { Dashboard } from './pages/DashBoard';
import { getAccessToken } from './services/api';

export type Page = 'home' | 'login' | 'dashboard';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>(
    getAccessToken() ? 'dashboard' : 'home'
  );

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return (
          <Login onSuccess={() => setCurrentPage('dashboard')} />
        );
      case 'dashboard':
        return <Dashboard />;
      case 'home':
      default:
        return <Home onNavigate={setCurrentPage} />;
    }
  };

  return (
    <HashRouter>
      <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
        {renderPage()}
      </Layout>
    </HashRouter>
  );
}

export default App;