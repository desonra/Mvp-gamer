import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Navbar as BootstrapNavbar, Nav, Container } from 'react-bootstrap';
import { FaHome, FaFlask, FaComments, FaDumbbell, FaLeaf, FaUser, FaSignOutAlt } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { currentUser, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  const isActive = (path) => location.pathname === path;

  return (
    <BootstrapNavbar bg="dark" variant="dark" expand="lg" className="mb-4 navbar-custom">
      <Container>
        <BootstrapNavbar.Brand as={Link} to="/dashboard" className="fw-bold d-flex align-items-center">
          <img src="/logo.png" alt="Man's Health Logo" className="navbar-logo" />
          Man's Health
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto align-items-center">
            <Nav.Link 
              as={Link} 
              to="/dashboard" 
              className={isActive('/dashboard') ? 'active' : ''}
            >
              <FaHome className="me-1" /> Dashboard
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/exames"
              className={isActive('/exames') ? 'active' : ''}
            >
              <FaFlask className="me-1" /> Exames
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/forum"
              className={isActive('/forum') ? 'active' : ''}
            >
              <FaComments className="me-1" /> Fórum
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/exercicios"
              className={isActive('/exercicios') ? 'active' : ''}
            >
              <FaDumbbell className="me-1" /> Exercícios
            </Nav.Link>
            <Nav.Link 
              as={Link} 
              to="/bem-estar"
              className={isActive('/bem-estar') ? 'active' : ''}
            >
              <FaLeaf className="me-1" /> Bem-Estar
            </Nav.Link>
            
            <Nav.Link 
              as={Link} 
              to="/perfil"
              className={isActive('/perfil') ? 'active' : ''}
            >
              <FaUser className="me-1" /> {currentUser?.displayName || 'Perfil'}
            </Nav.Link>
            
            <Nav.Link onClick={handleLogout} className="text-danger">
              <FaSignOutAlt className="me-1" /> Sair
            </Nav.Link>
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
}

