import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Badge, Accordion } from 'react-bootstrap';
import { FaLeaf, FaPlus, FaCheckCircle, FaTimesCircle, FaBed, FaAppleAlt, FaGlassWhiskey, FaSmile } from 'react-icons/fa';
import { habitosAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { format, parseISO, startOfWeek, endOfWeek } from 'date-fns';
import './BemEstar.css';

export default function BemEstar() {
  const { currentUser } = useAuth();
  const [habitos, setHabitos] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [habitoData, setHabitoData] = useState({
    data: new Date().toISOString().split('T')[0],
    horasSono: '',
    qualidadeSono: 'boa',
    aguaBebida: '',
    refeicoesBalanceadas: true,
    estressLevel: 3,
    humorGeral: 'neutro',
    observacoes: ''
  });

  const dicasBemEstar = [
    {
      categoria: 'Sono',
      icon: <FaBed />,
      color: 'primary',
      dicas: [
        'Durma de 7-9 horas por noite',
        'Mantenha um horário regular para dormir e acordar',
        'Evite telas 1 hora antes de dormir',
        'Crie um ambiente escuro e silencioso no quarto'
      ]
    },
    {
      categoria: 'Alimentação',
      icon: <FaAppleAlt />,
      color: 'success',
      dicas: [
        'Beba pelo menos 2 litros de água por dia',
        'Inclua frutas e vegetais em todas as refeições',
        'Evite alimentos ultraprocessados',
        'Faça 5-6 refeições pequenas ao longo do dia'
      ]
    },
    {
      categoria: 'Saúde Mental',
      icon: <FaSmile />,
      color: 'info',
      dicas: [
        'Pratique meditação ou mindfulness diariamente',
        'Mantenha contato regular com amigos e família',
        'Reserve tempo para hobbies e lazer',
        'Procure ajuda profissional quando necessário'
      ]
    },
    {
      categoria: 'Hidratação',
      icon: <FaGlassWhiskey />,
      color: 'warning',
      dicas: [
        'Beba água ao acordar',
        'Carregue uma garrafa de água sempre',
        'Evite bebidas açucaradas',
        'Aumente a ingestão durante exercícios'
      ]
    }
  ];

  useEffect(() => {
    loadHabitos();
  }, [currentUser]);

  async function loadHabitos() {
    if (!currentUser) return;

    try {
      const response = await habitosAPI.getAll();
      const habitosData = response.data.habitos || [];
      // Ordenar por data no lado do cliente com validação
      habitosData.sort((a, b) => {
        try {
          const dateA = new Date(a.data || a.createdAt || 0);
          const dateB = new Date(b.data || b.createdAt || 0);
          return dateB - dateA;
        } catch {
          return 0;
        }
      });
      setHabitos(habitosData);
    } catch (error) {
      console.error('Erro ao carregar hábitos:', error);
      setHabitos([]);
    }
  }

  function handleChange(e) {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setHabitoData({
      ...habitoData,
      [e.target.id]: value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      // Criar um hábito do dia com os dados registrados
      await habitosAPI.create({
        nome: `Registro do dia ${habitoData.data}`,
        categoria: 'bem-estar',
        frequencia: 'diario',
        data: habitoData.data,
        horasSono: habitoData.horasSono,
        qualidadeSono: habitoData.qualidadeSono,
        aguaBebida: habitoData.aguaBebida,
        refeicoesBalanceadas: habitoData.refeicoesBalanceadas,
        estressLevel: habitoData.estressLevel,
        humorGeral: habitoData.humorGeral,
        observacoes: habitoData.observacoes
      });

      setShowModal(false);
      setHabitoData({
        data: new Date().toISOString().split('T')[0],
        horasSono: '',
        qualidadeSono: 'boa',
        aguaBebida: '',
        refeicoesBalanceadas: true,
        estressLevel: 3,
        humorGeral: 'neutro',
        observacoes: ''
      });
      loadHabitos();
    } catch (error) {
      console.error('Erro ao registrar hábito:', error);
    }
  }

  async function handleDelete(id) {
    if (window.confirm('Tem certeza que deseja excluir este registro?')) {
      try {
        await habitosAPI.delete(id);
        loadHabitos();
      } catch (error) {
        console.error('Erro ao excluir hábito:', error);
      }
    }
  }

  function getQualidadeBadge(qualidade) {
    const badges = {
      excelente: { variant: 'success', text: 'Excelente' },
      boa: { variant: 'primary', text: 'Boa' },
      regular: { variant: 'warning', text: 'Regular' },
      ruim: { variant: 'danger', text: 'Ruim' }
    };
    const badge = badges[qualidade] || badges['boa'];
    return <Badge bg={badge.variant}>{badge.text}</Badge>;
  }

  function getHumorIcon(humor) {
    const icons = {
      otimo: '😊',
      bom: '🙂',
      neutro: '😐',
      ruim: '😕',
      pessimo: '😢'
    };
    return icons[humor] || '😐';
  }

  // Calcular médias da semana
  const habitosSemana = habitos.filter(h => {
    try {
      if (!h.data && !h.createdAt) return false;
      const habitoDate = parseISO(h.data || h.createdAt);
      const weekStart = startOfWeek(new Date());
      const weekEnd = endOfWeek(new Date());
      return habitoDate >= weekStart && habitoDate <= weekEnd;
    } catch (error) {
      console.error('Erro ao filtrar hábito:', error, h);
      return false;
    }
  });

  const mediaSono = habitosSemana.length > 0
    ? (habitosSemana.reduce((acc, h) => acc + parseFloat(h.horasSono || 0), 0) / habitosSemana.length).toFixed(1)
    : 0;

  const mediaAgua = habitosSemana.length > 0
    ? (habitosSemana.reduce((acc, h) => acc + parseFloat(h.aguaBebida || 0), 0) / habitosSemana.length).toFixed(1)
    : 0;

  return (
    <Container className="bem-estar-page py-4 fade-in">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1"><FaLeaf className="me-2 text-success" />Bem-Estar e Nutrição</h2>
              <p className="text-muted">Monitore seus hábitos saudáveis e receba dicas personalizadas</p>
            </div>
            <Button variant="success" onClick={() => setShowModal(true)}>
              <FaPlus className="me-2" />Registrar Dia
            </Button>
          </div>
        </Col>
      </Row>

      {/* Cards de Estatísticas Semanais */}
      <Row className="mb-4">
        <Col md={4}>
          <Card className="border-0 shadow-sm text-center">
            <Card.Body>
              <FaBed size={40} className="text-primary mb-2" />
              <h3 className="mb-0">{mediaSono}h</h3>
              <small className="text-muted">Média de Sono (Semana)</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm text-center">
            <Card.Body>
              <FaGlassWhiskey size={40} className="text-info mb-2" />
              <h3 className="mb-0">{mediaAgua}L</h3>
              <small className="text-muted">Média de Água (Semana)</small>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 shadow-sm text-center">
            <Card.Body>
              <FaCheckCircle size={40} className="text-success mb-2" />
              <h3 className="mb-0">{habitosSemana.length}</h3>
              <small className="text-muted">Dias Registrados (Semana)</small>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Dicas de Bem-Estar */}
      <Row className="mb-4">
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h5 className="mb-4">Dicas de Bem-Estar</h5>
              <Accordion>
                {dicasBemEstar.map((item, index) => (
                  <Accordion.Item eventKey={index.toString()} key={index}>
                    <Accordion.Header>
                      <span className={`me-2 text-${item.color}`}>{item.icon}</span>
                      {item.categoria}
                    </Accordion.Header>
                    <Accordion.Body>
                      <ul>
                        {item.dicas.map((dica, i) => (
                          <li key={i}>{dica}</li>
                        ))}
                      </ul>
                    </Accordion.Body>
                  </Accordion.Item>
                ))}
              </Accordion>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Histórico de Hábitos */}
      <Row>
        <Col>
          <Card className="border-0 shadow-sm">
            <Card.Body>
              <h5 className="mb-4">Histórico de Hábitos</h5>
              {habitos.length === 0 ? (
                <div className="text-center py-5">
                  <FaLeaf size={60} className="text-muted mb-3" />
                  <h6>Nenhum registro ainda</h6>
                  <p className="text-muted">Comece a monitorar seus hábitos diários!</p>
                  <Button variant="success" onClick={() => setShowModal(true)}>
                    Fazer Primeiro Registro
                  </Button>
                </div>
              ) : (
                <Row>
                  {habitos.map((habito) => {
                    try {
                      const dataFormatada = habito.data || habito.createdAt 
                        ? format(parseISO(habito.data || habito.createdAt), 'dd/MM/yyyy')
                        : 'Data não disponível';
                      
                      return (
                        <Col md={6} lg={4} key={habito.id} className="mb-3">
                          <Card className="h-100 habito-card">
                            <Card.Body>
                              <div className="d-flex justify-content-between align-items-start mb-3">
                                <h6>{dataFormatada}</h6>
                                <Button
                                  variant="outline-danger"
                                  size="sm"
                                  onClick={() => handleDelete(habito.id)}
                                >
                                  <FaTimesCircle />
                                </Button>
                              </div>
                              <div className="habito-info">
                                <p className="mb-2">
                                  <FaBed className="me-2 text-primary" />
                                  <strong>Sono:</strong> {habito.horasSono || 0}h {habito.qualidadeSono && getQualidadeBadge(habito.qualidadeSono)}
                                </p>
                                <p className="mb-2">
                                  <FaGlassWhiskey className="me-2 text-info" />
                                  <strong>Água:</strong> {habito.aguaBebida || 0}L
                                </p>
                                <p className="mb-2">
                                  <FaAppleAlt className="me-2 text-success" />
                                  <strong>Refeições:</strong>{' '}
                                  {habito.refeicoesBalanceadas ? (
                                    <Badge bg="success">Balanceadas</Badge>
                                  ) : (
                                    <Badge bg="warning">Não Balanceadas</Badge>
                                  )}
                                </p>
                                <p className="mb-2">
                                  <FaSmile className="me-2 text-warning" />
                                  <strong>Humor:</strong> {habito.humorGeral && getHumorIcon(habito.humorGeral)} {habito.humorGeral || 'N/A'}
                                </p>
                                {habito.observacoes && (
                                  <p className="mb-0 text-muted small">
                                    <em>{habito.observacoes}</em>
                                  </p>
                                )}
                              </div>
                            </Card.Body>
                          </Card>
                        </Col>
                      );
                    } catch (error) {
                      console.error('Erro ao renderizar hábito:', error, habito);
                      return null;
                    }
                  })}
                </Row>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Modal Registrar Hábitos */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Registrar Hábitos do Dia</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="data">
              <Form.Label>Data</Form.Label>
              <Form.Control
                type="date"
                value={habitoData.data}
                onChange={handleChange}
                required
              />
            </Form.Group>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="horasSono">
                  <Form.Label>Horas de Sono *</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.5"
                    value={habitoData.horasSono}
                    onChange={handleChange}
                    required
                    placeholder="Ex: 7.5"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="qualidadeSono">
                  <Form.Label>Qualidade do Sono</Form.Label>
                  <Form.Select value={habitoData.qualidadeSono} onChange={handleChange}>
                    <option value="excelente">Excelente</option>
                    <option value="boa">Boa</option>
                    <option value="regular">Regular</option>
                    <option value="ruim">Ruim</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="aguaBebida">
                  <Form.Label>Água Bebida (Litros) *</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.1"
                    value={habitoData.aguaBebida}
                    onChange={handleChange}
                    required
                    placeholder="Ex: 2.5"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="humorGeral">
                  <Form.Label>Humor Geral</Form.Label>
                  <Form.Select value={habitoData.humorGeral} onChange={handleChange}>
                    <option value="otimo">😊 Ótimo</option>
                    <option value="bom">🙂 Bom</option>
                    <option value="neutro">😐 Neutro</option>
                    <option value="ruim">😕 Ruim</option>
                    <option value="pessimo">😢 Péssimo</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="estressLevel">
                  <Form.Label>Nível de Estresse (1-5): {habitoData.estressLevel}</Form.Label>
                  <Form.Range
                    min="1"
                    max="5"
                    value={habitoData.estressLevel}
                    onChange={handleChange}
                  />
                  <small className="text-muted">1 = Muito baixo | 5 = Muito alto</small>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3" controlId="refeicoesBalanceadas">
                  <Form.Label>Refeições</Form.Label>
                  <Form.Check
                    type="checkbox"
                    label="Refeições balanceadas hoje"
                    checked={habitoData.refeicoesBalanceadas}
                    onChange={handleChange}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Form.Group className="mb-3" controlId="observacoes">
              <Form.Label>Observações</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={habitoData.observacoes}
                onChange={handleChange}
                placeholder="Como foi seu dia? Algo importante aconteceu?"
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="success" type="submit">
                Registrar
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

