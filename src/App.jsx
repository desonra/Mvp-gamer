import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { NotificationProvider } from './contexts/NotificationContext';

// Páginas
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Exames from './pages/Exames';
import Forum from './pages/Forum';
import Exercicios from './pages/Exercicios';
import BemEstar from './pages/BemEstar';
import Profile from './pages/Profile';

// Componentes
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';

function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          <div className="App">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              
              <Route path="/" element={<PrivateRoute><Navbar /><Dashboard /></PrivateRoute>} />
              <Route path="/dashboard" element={<PrivateRoute><Navbar /><Dashboard /></PrivateRoute>} />
              <Route path="/exames" element={<PrivateRoute><Navbar /><Exames /></PrivateRoute>} />
              <Route path="/forum" element={<PrivateRoute><Navbar /><Forum /></PrivateRoute>} />
              <Route path="/exercicios" element={<PrivateRoute><Navbar /><Exercicios /></PrivateRoute>} />
              <Route path="/bem-estar" element={<PrivateRoute><Navbar /><BemEstar /></PrivateRoute>} />
              <Route path="/perfil" element={<PrivateRoute><Navbar /><Profile /></PrivateRoute>} />
              
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </div>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

