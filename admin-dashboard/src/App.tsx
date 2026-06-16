import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Layout } from './components/layout/Layout';
import { LoginPage } from './pages/Login';
import { DashboardPage } from './pages/Dashboard';
import './styles/theme.css';

// Route protégée
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="page page-center">
        <div className="spinner-border text-primary" role="status"></div>
      </div>
    );
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pharmacies"
        element={
          <ProtectedRoute>
            <Layout>
              <div className="text-center py-5">
                <h2>Page Pharmacies</h2>
                <p className="text-muted">À implémenter</p>
              </div>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/medicaments"
        element={
          <ProtectedRoute>
            <Layout>
              <div className="text-center py-5">
                <h2>Page Médicaments</h2>
                <p className="text-muted">À implémenter</p>
              </div>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/stock"
        element={
          <ProtectedRoute>
            <Layout>
              <div className="text-center py-5">
                <h2>Page Stock</h2>
                <p className="text-muted">À implémenter</p>
              </div>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/recherche"
        element={
          <ProtectedRoute>
            <Layout>
              <div className="text-center py-5">
                <h2>Page Recherche</h2>
                <p className="text-muted">À implémenter</p>
              </div>
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/profil"
        element={
          <ProtectedRoute>
            <Layout>
              <div className="text-center py-5">
                <h2>Page Profil</h2>
                <p className="text-muted">À implémenter</p>
              </div>
            </Layout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
