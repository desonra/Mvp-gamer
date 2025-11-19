import { useState } from 'react';
import { Container, Row, Col, Card, Button, Form, Alert, Badge, ListGroup } from 'react-bootstrap';
import { FaUser, FaEnvelope, FaBell, FaEdit, FaSave, FaTimes } from 'react-icons/fa';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { userAPI } from '../services/api';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import './Profile.css';

export default function Profile() {
  const { currentUser, userData, loadUserData } = useAuth();
  const { notifications } = useNotifications();
  const [editMode, setEditMode] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    displayName: currentUser?.displayName || '',
    idade: userData?.idade || '',
    peso: userData?.peso || '',
    altura: userData?.altura || '',
    objetivo: userData?.objetivo || ''
  });

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      // Converter altura: se for menor que 3, assume que está em metros e converte para cm
      let alturaEmCm = formData.altura ? Number(formData.altura) : null;
      if (alturaEmCm && alturaEmCm < 3) {
        alturaEmCm = alturaEmCm * 100; // Converter metros para centímetros
      }

      // Converter valores numéricos para garantir tipo correto
      const dataToSave = {
        displayName: formData.displayName,
        idade: formData.idade ? Number(formData.idade) : null,
        peso: formData.peso ? Number(formData.peso) : null,
        altura: alturaEmCm,
        objetivo: formData.objetivo
      };

      await userAPI.updateProfile(dataToSave);
      
      await loadUserData();
      setSuccess('Perfil atualizado com sucesso!');
      setEditMode(false);
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Erro ao atualizar perfil:', err);
      setError('Erro ao atualizar perfil. Tente novamente.');
    }
  }

  function handleCancel() {
    setFormData({
      displayName: currentUser?.displayName || '',
      idade: userData?.idade || '',
      peso: userData?.peso || '',
      altura: userData?.altura || '',
      objetivo: userData?.objetivo || ''
    });
    setEditMode(false);
    setError('');
  }

  function getNotificationIcon(type) {
    const icons = {
      success: '✅',
      info: 'ℹ️',
      warning: '⚠️',
      danger: '❌'
    };
    return icons[type] || 'ℹ️';
  }

  function getNotificationVariant(type) {
    const variants = {
      success: 'success',
      info: 'info',
      warning: 'warning',
      danger: 'danger'
    };
    return variants[type] || 'info';
  }

  const imc = userData?.peso && userData?.altura 
    ? (Number(userData.peso) / Math.pow(Number(userData.altura) / 100, 2)).toFixed(1)
    : null;

  function getImcClassification(imc) {
    if (!imc) return null;
    const imcValue = Number(imc);
    if (imcValue < 18.5) return { text: 'Abaixo do peso', variant: 'warning' };
    if (imcValue < 25) return { text: 'Peso normal', variant: 'success' };
    if (imcValue < 30) return { text: 'Sobrepeso', variant: 'warning' };
    return { text: 'Obesidade', variant: 'danger' };
  }

  const imcClass = getImcClassification(imc);

  return (
    <Container className="profile-page py-4 fade-in">
      <Row className="mb-4">
        <Col>
          <h2 className="mb-1"><FaUser className="me-2 text-primary" />Meu Perfil</h2>
          <p className="text-muted">Gerencie suas informações pessoais e notificações</p>
        </Col>
      </Row>

      {success && <Alert variant="success">{success}</Alert>}
      {error && <Alert variant="danger">{error}</Alert>}

      <Row>
        <Col lg={8}>
          <Card className="border-0 shadow-sm mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-4">
                <h5 className="mb-0">Informações Pessoais</h5>
                {!editMode ? (
                  <Button variant="outline-primary" size="sm" onClick={() => setEditMode(true)}>
                    <FaEdit className="me-2" />Editar
                  </Button>
                ) : (
                  <div>
                    <Button variant="outline-danger" size="sm" className="me-2" onClick={handleCancel}>
                      <FaTimes className="me-1" />Cancelar
                    </Button>
                    <Button variant="primary" size="sm" onClick={handleSubmit}>
                      <FaSave className="me-1" />Salvar
                    </Button>
                  </div>
                )}
              </div>

              {!editMode ? (
                <div className="profile-info">
                  <Row className="mb-3">
                    <Col md={6}>
                      <p className="mb-2">
                        <strong>Nome:</strong> {currentUser?.displayName || 'Não informado'}
                      </p>
                    </Col>
                    <Col md={6}>
                      <p className="mb-2">
                        <strong>Email:</strong> {currentUser?.email}
                      </p>
                    </Col>
                  </Row>
                  <Row className="mb-3">
                    <Col md={4}>
                      <p className="mb-2">
                        <strong>Idade:</strong> {userData?.idade || 'Não informado'}
                      </p>
                    </Col>
                    <Col md={4}>
                      <p className="mb-2">
                        <strong>Peso:</strong> {userData?.peso ? `${userData.peso} kg` : 'Não informado'}
                      </p>
                    </Col>
                    <Col md={4}>
                      <p className="mb-2">
                        <strong>Altura:</strong> {userData?.altura ? `${userData.altura} cm` : 'Não informado'}
                      </p>
                    </Col>
                  </Row>
                  <Row>
                    <Col>
                      <p className="mb-0">
                        <strong>Objetivo:</strong> {userData?.objetivo || 'Não informado'}
                      </p>
                    </Col>
                  </Row>
                </div>
              ) : (
                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6}>
                      <Form.Group className="mb-3" controlId="displayName">
                        <Form.Label>Nome</Form.Label>
                        <Form.Control
                          type="text"
                          value={formData.displayName}
                          onChange={handleChange}
                          placeholder="Seu nome"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={6}>
                      <Form.Group className="mb-3">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                          type="email"
                          value={currentUser?.email}
                          disabled
                        />
                      </Form.Group>
                    </Col>
                  </Row>
                  <Row>
                    <Col md={4}>
                      <Form.Group className="mb-3" controlId="idade">
                        <Form.Label>Idade</Form.Label>
                        <Form.Control
                          type="number"
                          value={formData.idade}
                          onChange={handleChange}
                          placeholder="30"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3" controlId="peso">
                        <Form.Label>Peso (kg)</Form.Label>
                        <Form.Control
                          type="number"
                          step="0.1"
                          value={formData.peso}
                          onChange={handleChange}
                          placeholder="75"
                        />
                      </Form.Group>
                    </Col>
                    <Col md={4}>
                      <Form.Group className="mb-3" controlId="altura">
                        <Form.Label>Altura (cm)</Form.Label>
                        <Form.Control
                          type="number"
                          step="0.01"
                          value={formData.altura}
                          onChange={handleChange}
                          placeholder="175"
                          min="1"
                          max="250"
                        />
                        <Form.Text className="text-muted">
                          Digite em centímetros (ex: 170 ou 1.70)
                        </Form.Text>
                      </Form.Group>
                    </Col>
                  </Row>
                  <Form.Group className="mb-3" controlId="objetivo">
                    <Form.Label>Objetivo</Form.Label>
                    <Form.Select value={formData.objetivo} onChange={handleChange}>
                      <option value="">Selecione...</option>
                      <option value="perder-peso">Perder Peso</option>
                      <option value="ganhar-massa">Ganhar Massa Muscular</option>
                      <option value="manter-forma">Manter Forma</option>
                      <option value="melhorar-saude">Melhorar Saúde Geral</option>
                      <option value="reducao-estresse">Redução de Estresse</option>
                    </Form.Select>
                  </Form.Group>
                </Form>
              )}

              {imc && (
                <div className="mt-4 p-3 bg-light rounded">
                  <h6 className="mb-2">Seu IMC</h6>
                  <div className="d-flex align-items-center">
                    <h4 className="mb-0 me-3">{imc}</h4>
                    {imcClass && (
                      <Badge bg={imcClass.variant}>{imcClass.text}</Badge>
                    )}
                  </div>
                  <small className="text-muted">
                    Índice de Massa Corporal calculado com base em peso e altura
                  </small>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h5 className="mb-4">
                <FaBell className="me-2 text-primary" />
                Notificações
                {notifications.filter(n => !n.read).length > 0 && (
                  <Badge bg="danger" className="ms-2">
                    {notifications.filter(n => !n.read).length}
                  </Badge>
                )}
              </h5>
              
              {notifications.length === 0 ? (
                <div className="text-center py-4">
                  <FaBell size={40} className="text-muted mb-3" />
                  <p className="text-muted mb-0">Nenhuma notificação</p>
                </div>
              ) : (
                <ListGroup variant="flush" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                  {notifications.map((notif) => (
                    <ListGroup.Item key={notif.id} className={!notif.read ? 'bg-light' : ''}>
                      <div className="d-flex align-items-start">
                        <span className="me-2">{getNotificationIcon(notif.type)}</span>
                        <div className="flex-grow-1">
                          <strong>{notif.title}</strong>
                          <p className="mb-1 small">{notif.message}</p>
                          <small className="text-muted">
                            {formatDistanceToNow(parseISO(notif.createdAt), { 
                              addSuffix: true, 
                              locale: ptBR 
                            })}
                          </small>
                        </div>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

