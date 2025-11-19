import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Badge, ProgressBar, Tab, Tabs } from 'react-bootstrap';
import { FaDumbbell, FaPlus, FaEdit, FaTrash, FaChartLine, FaCheckCircle } from 'react-icons/fa';
import { exerciciosAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { format, parseISO } from 'date-fns';
import './Exercicios.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export default function Exercicios() {
  const { currentUser } = useAuth();
  const [exercicios, setExercicios] = useState([]);
  const [treinos, setTreinos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showTreinoModal, setShowTreinoModal] = useState(false);
  const [editingExercicio, setEditingExercicio] = useState(null);
  const [formData, setFormData] = useState({
    tipo: '',
    duracao: '',
    intensidade: 'moderada',
    calorias: '',
    data: new Date().toISOString().split('T')[0],
    observacoes: ''
  });
  const [treinoData, setTreinoData] = useState({
    data: new Date().toISOString().split('T')[0],
    exercicios: [],
    concluido: false
  });

  useEffect(() => {
    loadExercicios();
  }, [currentUser]);

  async function loadExercicios() {
    if (!currentUser) return;

    try {
      const response = await exerciciosAPI.getAll();
      const exerciciosData = response.data.exercicios;
      setExercicios(exerciciosData);
      // Agrupar exercícios por data para simular treinos
      const treinosMap = {};
      exerciciosData.forEach(ex => {
        const dataKey = ex.data;
        if (!treinosMap[dataKey]) {
          treinosMap[dataKey] = {
            data: dataKey,
            exercicios: []
          };
        }
        treinosMap[dataKey].exercicios.push(ex.tipo);
      });
      const treinosData = Object.values(treinosMap).sort((a, b) => new Date(b.data) - new Date(a.data));
      setTreinos(treinosData);
    } catch (error) {
      console.error('Erro ao carregar exercícios:', error);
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
      if (editingExercicio) {
        await exerciciosAPI.update(editingExercicio.id, formData);
      } else {
        await exerciciosAPI.create(formData);
      }

      setShowModal(false);
      setEditingExercicio(null);
      setFormData({
        tipo: '',
        duracao: '',
        intensidade: 'moderada',
        calorias: '',
        data: new Date().toISOString().split('T')[0],
        observacoes: ''
      });
      loadExercicios();
    } catch (error) {
      console.error('Erro ao salvar exercício:', error);
    }
  }

  async function handleDelete(id) {
    if (window.confirm('Tem certeza que deseja excluir este exercício?')) {
      try {
        await exerciciosAPI.delete(id);
        loadExercicios();
      } catch (error) {
        console.error('Erro ao excluir exercício:', error);
      }
    }
  }

  function handleEdit(exercicio) {
    setEditingExercicio(exercicio);
    setFormData({
      tipo: exercicio.tipo,
      duracao: exercicio.duracao,
      intensidade: exercicio.intensidade,
      calorias: exercicio.calorias,
      data: exercicio.data,
      observacoes: exercicio.observacoes
    });
    setShowModal(true);
  }

  async function registrarTreino() {
    try {
      // Registrar treino criando um exercício para cada um selecionado
      for (const exercicioTipo of treinoData.exercicios) {
        await exerciciosAPI.create({
          tipo: exercicioTipo,
          duracao: 30,
          intensidade: 'moderada',
          data: treinoData.data,
          observacoes: 'Treino registrado'
        });
      }
      setShowTreinoModal(false);
      setTreinoData({
        data: new Date().toISOString().split('T')[0],
        exercicios: [],
        concluido: false
      });
      loadExercicios();
    } catch (error) {
      console.error('Erro ao registrar treino:', error);
    }
  }

  function getTipoBadge(tipo) {
    return <Badge bg="primary">{tipo}</Badge>;
  }

  function getIntensidadeBadge(intensidade) {
    const badges = {
      leve: 'success',
      moderada: 'warning',
      intensa: 'danger'
    };
    return <Badge bg={badges[intensidade] || 'secondary'}>{intensidade}</Badge>;
  }

  // Dados para o gráfico de progresso
  const chartData = {
    labels: treinos.slice(0, 10).reverse().map(t => format(parseISO(t.data), 'dd/MM')),
    datasets: [
      {
        label: 'Treinos Realizados',
        data: treinos.slice(0, 10).reverse().map(t => t.exercicios.length),
        borderColor: 'rgb(74, 144, 226)',
        backgroundColor: 'rgba(74, 144, 226, 0.5)',
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Progresso dos Últimos Treinos'
      }
    }
  };

  const progressoSemanal = Math.min((treinos.filter(t => {
    const treinoDate = new Date(t.data);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return treinoDate >= weekAgo;
  }).length / 5) * 100, 100);

  return (
    <Container className="exercicios-page py-4 fade-in">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1"><FaDumbbell className="me-2 text-primary" />Plano de Exercícios</h2>
              <p className="text-muted">Acompanhe seus treinos e progresso físico</p>
            </div>
            <div>
              <Button variant="outline-primary" className="me-2" onClick={() => setShowTreinoModal(true)}>
                <FaCheckCircle className="me-2" />Registrar Treino
              </Button>
              <Button variant="primary" onClick={() => setShowModal(true)}>
                <FaPlus className="me-2" />Novo Exercício
              </Button>
            </div>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <h6 className="mb-3"><FaChartLine className="me-2" />Progresso Semanal</h6>
              <ProgressBar now={progressoSemanal} label={`${Math.round(progressoSemanal)}%`} />
              <small className="text-muted mt-2 d-block">
                Meta: 5 treinos por semana | Realizados: {treinos.filter(t => {
                  const treinoDate = new Date(t.data);
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return treinoDate >= weekAgo;
                }).length}
              </small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="border-0 shadow-sm h-100">
            <Card.Body>
              <h6 className="mb-3">Estatísticas</h6>
              <Row>
                <Col xs={6}>
                  <div className="text-center">
                    <h4 className="text-primary mb-0">{exercicios.length}</h4>
                    <small className="text-muted">Exercícios Cadastrados</small>
                  </div>
                </Col>
                <Col xs={6}>
                  <div className="text-center">
                    <h4 className="text-success mb-0">{treinos.length}</h4>
                    <small className="text-muted">Treinos Realizados</small>
                  </div>
                </Col>
              </Row>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Tabs defaultActiveKey="exercicios" className="mb-3">
        <Tab eventKey="exercicios" title="Meus Exercícios">
          <Row>
            {exercicios.length === 0 ? (
              <Col>
                <Card className="border-0 shadow-sm">
                  <Card.Body className="text-center py-5">
                    <FaDumbbell size={60} className="text-muted mb-3" />
                    <h5>Nenhum exercício cadastrado</h5>
                    <p className="text-muted">Comece adicionando seus exercícios favoritos!</p>
                    <Button variant="primary" onClick={() => setShowModal(true)}>
                      Adicionar Exercício
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ) : (
              exercicios.map((exercicio) => (
                <Col md={6} lg={4} key={exercicio.id} className="mb-3">
                  <Card className="border-0 shadow-sm h-100 exercicio-card">
                    <Card.Body>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <h5 className="mb-0">{exercicio.tipo}</h5>
                        {getIntensidadeBadge(exercicio.intensidade)}
                      </div>
                      <div className="mt-3">
                        <p className="mb-1"><strong>Data:</strong> {format(parseISO(exercicio.data), 'dd/MM/yyyy')}</p>
                        <p className="mb-1"><strong>Duração:</strong> {exercicio.duracao} min</p>
                        {exercicio.calorias && (
                          <p className="mb-1"><strong>Calorias:</strong> {exercicio.calorias}</p>
                        )}
                        {exercicio.observacoes && (
                          <p className="mb-1 text-muted small"><em>{exercicio.observacoes}</em></p>
                        )}
                      </div>
                      <div className="mt-3 d-flex gap-2">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleEdit(exercicio)}
                        >
                          <FaEdit />
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => handleDelete(exercicio.id)}
                        >
                          <FaTrash />
                        </Button>
                      </div>
                    </Card.Body>
                  </Card>
                </Col>
              ))
            )}
          </Row>
        </Tab>
        <Tab eventKey="progresso" title="Progresso">
          <Card className="border-0 shadow-sm">
            <Card.Body>
              {treinos.length > 0 ? (
                <Line options={chartOptions} data={chartData} />
              ) : (
                <div className="text-center py-5">
                  <FaChartLine size={60} className="text-muted mb-3" />
                  <h5>Nenhum treino registrado ainda</h5>
                  <p className="text-muted">Comece a registrar seus treinos para ver o progresso!</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>

      {/* Modal Novo/Editar Exercício */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>{editingExercicio ? 'Editar Exercício' : 'Novo Exercício'}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="tipo">
                  <Form.Label>Tipo de Exercício *</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.tipo}
                    onChange={handleChange}
                    required
                    placeholder="Ex: Corrida, Musculação, Yoga"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="data">
                  <Form.Label>Data *</Form.Label>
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
              <Col md={4}>
                <Form.Group className="mb-3" controlId="duracao">
                  <Form.Label>Duração (min) *</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.duracao}
                    onChange={handleChange}
                    required
                    placeholder="30"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3" controlId="intensidade">
                  <Form.Label>Intensidade *</Form.Label>
                  <Form.Select value={formData.intensidade} onChange={handleChange} required>
                    <option value="leve">Leve</option>
                    <option value="moderada">Moderada</option>
                    <option value="intensa">Intensa</option>
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3" controlId="calorias">
                  <Form.Label>Calorias</Form.Label>
                  <Form.Control
                    type="number"
                    value={formData.calorias}
                    onChange={handleChange}
                    placeholder="250"
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3" controlId="observacoes">
              <Form.Label>Observações</Form.Label>
              <Form.Control
                as="textarea"
                rows={2}
                value={formData.observacoes}
                onChange={handleChange}
                placeholder="Anotações sobre o exercício"
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                {editingExercicio ? 'Atualizar' : 'Cadastrar'}
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Modal Registrar Treino */}
      <Modal show={showTreinoModal} onHide={() => setShowTreinoModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Registrar Treino do Dia</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Form.Group className="mb-3">
              <Form.Label>Data</Form.Label>
              <Form.Control
                type="date"
                value={treinoData.data}
                onChange={(e) => setTreinoData({ ...treinoData, data: e.target.value })}
              />
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Label>Exercícios Realizados</Form.Label>
              <Form.Select
                multiple
                value={treinoData.exercicios}
                onChange={(e) => {
                  const selected = Array.from(e.target.selectedOptions, option => option.value);
                  setTreinoData({ ...treinoData, exercicios: selected });
                }}
                size={5}
              >
                {Array.from(new Set(exercicios.map(ex => ex.tipo))).map(tipo => (
                  <option key={tipo} value={tipo}>{tipo}</option>
                ))}
              </Form.Select>
              <Form.Text className="text-muted">
                Mantenha Ctrl pressionado para selecionar múltiplos exercícios
              </Form.Text>
            </Form.Group>
            <Form.Group className="mb-3">
              <Form.Check
                type="checkbox"
                label="Treino concluído"
                checked={treinoData.concluido}
                onChange={(e) => setTreinoData({ ...treinoData, concluido: e.target.checked })}
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowTreinoModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" onClick={registrarTreino}>
                Registrar
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

