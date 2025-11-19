import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Table, Alert, Badge } from 'react-bootstrap';
import { FaPlus, FaEdit, FaTrash, FaFlask, FaCalendar } from 'react-icons/fa';
import { examesAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { format, parseISO, isBefore, addDays } from 'date-fns';
import './Exames.css';

export default function Exames() {
  const { currentUser } = useAuth();
  const { addNotification, checkExamReminders } = useNotifications();
  const [exames, setExames] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingExame, setEditingExame] = useState(null);
  const [formData, setFormData] = useState({
    tipo: '',
    data: '',
    local: '',
    medico: '',
    observacoes: '',
    status: 'pendente'
  });

  useEffect(() => {
    loadExames();
  }, [currentUser]);

  useEffect(() => {
    if (exames.length > 0) {
      checkExamReminders(exames);
    }
  }, [exames]);

  async function loadExames() {
    if (!currentUser) return;

    try {
      const response = await examesAPI.getAll();
      setExames(response.data.exames);
    } catch (error) {
      console.error('Erro ao carregar exames:', error);
    }
  }

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.id]: e.target.value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      if (editingExame) {
        // Atualizar exame existente
        await examesAPI.update(editingExame.id, formData);
        await addNotification('Exame Atualizado', `O exame "${formData.tipo}" foi atualizado com sucesso`, 'success');
      } else {
        // Criar novo exame
        await examesAPI.create(formData);
        await addNotification('Exame Cadastrado', `O exame "${formData.tipo}" foi cadastrado com sucesso`, 'success');
      }

      setShowModal(false);
      setEditingExame(null);
      setFormData({
        tipo: '',
        data: '',
        local: '',
        medico: '',
        observacoes: '',
        status: 'pendente'
      });
      loadExames();
    } catch (error) {
      console.error('Erro ao salvar exame:', error);
      await addNotification('Erro', 'Erro ao salvar exame', 'danger');
    }
  }

  async function handleDelete(id, tipo) {
    if (window.confirm(`Tem certeza que deseja excluir o exame "${tipo}"?`)) {
      try {
        await examesAPI.delete(id);
        await addNotification('Exame Excluído', `O exame "${tipo}" foi excluído`, 'info');
        loadExames();
      } catch (error) {
        console.error('Erro ao excluir exame:', error);
      }
    }
  }

  function handleEdit(exame) {
    setEditingExame(exame);
    setFormData({
      tipo: exame.tipo,
      data: exame.data,
      local: exame.local,
      medico: exame.medico,
      observacoes: exame.observacoes,
      status: exame.status
    });
    setShowModal(true);
  }

  function handleNewExame() {
    setEditingExame(null);
    setFormData({
      tipo: '',
      data: '',
      local: '',
      medico: '',
      observacoes: '',
      status: 'pendente'
    });
    setShowModal(true);
  }

  function getStatusBadge(status) {
    const variants = {
      pendente: 'warning',
      realizado: 'success',
      cancelado: 'danger'
    };
    return <Badge bg={variants[status]}>{status.toUpperCase()}</Badge>;
  }

  function isExamSoon(data) {
    const examDate = parseISO(data);
    const threeDaysFromNow = addDays(new Date(), 3);
    return isBefore(examDate, threeDaysFromNow) && !isBefore(examDate, new Date());
  }

  return (
    <Container className="exames-page py-4 fade-in">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1"><FaFlask className="me-2 text-primary" />Gestão de Exames</h2>
              <p className="text-muted">Organize seus exames e consultas preventivas</p>
            </div>
            <Button variant="primary" onClick={handleNewExame}>
              <FaPlus className="me-2" />Novo Exame
            </Button>
          </div>
        </Col>
      </Row>

      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              {exames.length === 0 ? (
                <Alert variant="info" className="text-center">
                  <FaFlask size={50} className="mb-3 d-block mx-auto" />
                  <p>Você ainda não cadastrou nenhum exame.</p>
                  <Button variant="primary" onClick={handleNewExame}>
                    Cadastrar Primeiro Exame
                  </Button>
                </Alert>
              ) : (
                <Table responsive hover>
                  <thead>
                    <tr>
                      <th>Tipo de Exame</th>
                      <th>Data</th>
                      <th>Local</th>
                      <th>Médico</th>
                      <th>Status</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {exames.map((exame) => (
                      <tr key={exame.id} className={isExamSoon(exame.data) ? 'table-warning' : ''}>
                        <td>
                          <strong>{exame.tipo}</strong>
                          {isExamSoon(exame.data) && exame.status === 'pendente' && (
                            <Badge bg="danger" className="ms-2">Em breve!</Badge>
                          )}
                        </td>
                        <td>
                          <FaCalendar className="me-2 text-muted" />
                          {format(parseISO(exame.data), 'dd/MM/yyyy')}
                        </td>
                        <td>{exame.local}</td>
                        <td>{exame.medico}</td>
                        <td>{getStatusBadge(exame.status)}</td>
                        <td>
                          <Button
                            variant="outline-primary"
                            size="sm"
                            className="me-2"
                            onClick={() => handleEdit(exame)}
                          >
                            <FaEdit />
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(exame.id, exame.tipo)}
                          >
                            <FaTrash />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal de Cadastro/Edição */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingExame ? 'Editar Exame' : 'Novo Exame'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="tipo">
                  <Form.Label>Tipo de Exame *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.tipo}
                    onChange={handleChange}
                    required
                    placeholder="Ex: Hemograma Completo"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="data">
                  <Form.Label>Data do Exame *</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.data}
                    onChange={handleChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="local">
                  <Form.Label>Local</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.local}
                    onChange={handleChange}
                    placeholder="Ex: Laboratório XYZ"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="medico">
                  <Form.Label>Médico Responsável</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.medico}
                    onChange={handleChange}
                    placeholder="Nome do médico"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3" controlId="status">
              <Form.Label>Status</Form.Label>
              <Form.Select value={formData.status} onChange={handleChange}>
                <option value="pendente">Pendente</option>
                <option value="realizado">Realizado</option>
                <option value="cancelado">Cancelado</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3" controlId="observacoes">
              <Form.Label>Observações</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={formData.observacoes}
                onChange={handleChange}
                placeholder="Anotações importantes sobre o exame"
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                {editingExame ? 'Atualizar' : 'Cadastrar'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

