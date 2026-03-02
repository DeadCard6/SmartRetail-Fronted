import { useState } from 'react';
import { Layout } from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';

export type Page = 'home' | 'login';

function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return <Login />;
      case 'home':
      default:
        return <Home />;
    }
  };

  return (
    <Layout currentPage={currentPage} onNavigate={setCurrentPage}>
      {renderPage()}
    </Layout>
  );
}

export default App;