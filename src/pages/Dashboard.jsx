import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Alert } from 'react-bootstrap';
import { FaFlask, FaDumbbell, FaLeaf, FaComments, FaCalendarCheck } from 'react-icons/fa';
import { examesAPI, exerciciosAPI, habitosAPI, forumAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import './Dashboard.css';

export default function Dashboard() {
  const { currentUser } = useAuth();
  const [stats, setStats] = useState({
    exames: 0,
    exercicios: 0,
    habitos: 0,
    forumPosts: 0
  });

  useEffect(() => {
    async function loadStats() {
      if (!currentUser) return;

      try {
        // Buscar todas as estatísticas em paralelo
        const [examesRes, exerciciosRes, habitosRes, forumRes] = await Promise.all([
          examesAPI.getAll(),
          exerciciosAPI.getAll(),
          habitosAPI.getAll(),
          forumAPI.getAllPosts()
        ]);

        console.log('Dashboard - Dados recebidos:', {
          exames: examesRes.data,
          exercicios: exerciciosRes.data,
          habitos: habitosRes.data,
          forum: forumRes.data
        });

        const forumUserPosts = forumRes.data.posts.filter(
          post => post.userId === currentUser.id
        );

        const newStats = {
          exames: examesRes.data.exames?.length || 0,
          exercicios: exerciciosRes.data.exercicios?.length || 0,
          habitos: habitosRes.data.habitos?.length || 0,
          forumPosts: forumUserPosts.length
        };

        console.log('Dashboard - Estatísticas calculadas:', newStats);
        setStats(newStats);
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
        console.error('Detalhes do erro:', error.response?.data || error.message);
      }
    }
    
    loadStats();
    
    // Atualizar quando a página ganhar foco/visibilidade
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        loadStats();
      }
    };
    
    const handleFocus = () => {
      loadStats();
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [currentUser]);

  const StatCard = ({ icon, title, value, color, link }) => (
    <Col md={6} lg={3} className="mb-4">
      <Link to={link} className="text-decoration-none">
        <Card className="stat-card h-100 border-0 shadow-sm" style={{ borderLeft: `4px solid ${color}` }}>
          <Card.Body className="d-flex align-items-center">
            <div className="stat-icon me-3" style={{ color }}>
              {icon}
            </div>
            <div>
              <h6 className="text-muted mb-1">{title}</h6>
              <h3 className="mb-0 fw-bold">{value}</h3>
            </div>
          </Card.Body>
        </Card>
      </Link>
    </Col>
  );

  return (
    <Container className="dashboard-page py-4 fade-in">
      <Row className="mb-4">
        <Col>
          <h2 className="mb-1">Bem-vindo, {currentUser?.displayName || 'Usuário'}! 👋</h2>
          <p className="text-muted">Acompanhe sua jornada de saúde e bem-estar</p>
        </Col>
      </Row>

      <Row>
        <StatCard
          icon={<FaFlask size={40} />}
          title="Exames"
          value={stats.exames}
          color="#4A90E2"
          link="/exames"
        />
        <StatCard
          icon={<FaDumbbell size={40} />}
          title="Exercícios"
          value={stats.exercicios}
          color="#50C878"
          link="/exercicios"
        />
        <StatCard
          icon={<FaLeaf size={40} />}
          title="Hábitos"
          value={stats.habitos}
          color="#F39C12"
          link="/bem-estar"
        />
        <StatCard
          icon={<FaComments size={40} />}
          title="Posts no Fórum"
          value={stats.forumPosts}
          color="#9B59B6"
          link="/forum"
        />
      </Row>

      <Row className="mt-4">
        <Col>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body>
              <h5 className="mb-4"><FaCalendarCheck className="me-2 text-primary" />Próximas Ações</h5>
              <Alert variant="info" className="mb-3">
                <strong>Dica do Dia:</strong> Manter uma rotina de exames preventivos é essencial para detectar problemas de saúde precocemente.
              </Alert>
              <Alert variant="success" className="mb-3">
                <strong>Exercícios:</strong> Pratique pelo menos 30 minutos de atividade física por dia.
              </Alert>
              <Alert variant="warning" className="mb-0">
                <strong>Saúde Mental:</strong> Visite o fórum para compartilhar experiências e obter apoio da comunidade.
              </Alert>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

