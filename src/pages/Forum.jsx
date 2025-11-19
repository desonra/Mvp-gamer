import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Modal, Badge, Alert } from 'react-bootstrap';
import { FaPlus, FaComments, FaReply, FaThumbsUp, FaUser } from 'react-icons/fa';
import { forumAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import './Forum.css';

export default function Forum() {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);
  const [formData, setFormData] = useState({
    titulo: '',
    conteudo: '',
    categoria: 'geral',
    anonimo: true
  });
  const [replyContent, setReplyContent] = useState('');

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    try {
      const response = await forumAPI.getAllPosts();
      setPosts(response.data.posts);
    } catch (error) {
      console.error('Erro ao carregar posts:', error);
    }
  }

  function handleChange(e) {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.id]: value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();

    try {
      await forumAPI.createPost(formData);

      setShowModal(false);
      setFormData({
        titulo: '',
        conteudo: '',
        categoria: 'geral',
        anonimo: true
      });
      loadPosts();
    } catch (error) {
      console.error('Erro ao criar post:', error);
    }
  }

  async function handleReply(e) {
    e.preventDefault();

    if (!replyContent.trim()) return;

    try {
      await forumAPI.addReply(selectedPost.id, { conteudo: replyContent });

      setShowReplyModal(false);
      setReplyContent('');
      setSelectedPost(null);
      loadPosts();
    } catch (error) {
      console.error('Erro ao responder:', error);
    }
  }

  async function handleLike(postId, likes) {
    try {
      await forumAPI.toggleLike(postId);
      loadPosts();
    } catch (error) {
      console.error('Erro ao curtir post:', error);
    }
  }

  function getCategoryBadge(categoria) {
    const badges = {
      geral: 'primary',
      'saude-mental': 'info',
      'exercicios': 'success',
      'nutricao': 'warning',
      'relacionamentos': 'danger'
    };
    return <Badge bg={badges[categoria]}>{categoria}</Badge>;
  }

  function openReplyModal(post) {
    setSelectedPost(post);
    setShowReplyModal(true);
  }

  return (
    <Container className="forum-page py-4 fade-in">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <div>
              <h2 className="mb-1"><FaComments className="me-2 text-primary" />Fórum de Apoio</h2>
              <p className="text-muted">Compartilhe experiências e obtenha apoio da comunidade</p>
            </div>
            <Button variant="primary" onClick={() => setShowModal(true)}>
              <FaPlus className="me-2" />Nova Discussão
            </Button>
          </div>
        </Col>
      </Row>

      <Row className="mb-3">
        <Col>
          <Alert variant="info">
            <strong>🔒 Espaço Seguro:</strong> Este é um ambiente de respeito e apoio mútuo. 
            Você pode postar anonimamente para se sentir mais confortável.
          </Alert>
        </Col>
      </Row>

      <Row>
        <Col>
          {posts.length === 0 ? (
            <Card className="border-0 shadow-sm">
              <Card.Body className="text-center py-5">
                <FaComments size={60} className="text-muted mb-3" />
                <h5>Nenhuma discussão ainda</h5>
                <p className="text-muted">Seja o primeiro a iniciar uma conversa!</p>
                <Button variant="primary" onClick={() => setShowModal(true)}>
                  Criar Primeira Discussão
                </Button>
              </Card.Body>
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post.id} className="border-0 shadow-sm mb-3 forum-post">
                <Card.Body>
                  <div className="d-flex justify-content-between align-items-start mb-2">
                    <div>
                      <h5 className="mb-2">{post.titulo}</h5>
                      <div className="post-meta">
                        <FaUser className="me-1" />
                        <small className="text-muted me-3">{post.autorNome}</small>
                        {getCategoryBadge(post.categoria)}
                        <small className="text-muted ms-3">
                          {formatDistanceToNow(parseISO(post.createdAt), { 
                            addSuffix: true, 
                            locale: ptBR 
                          })}
                        </small>
                      </div>
                    </div>
                  </div>
                  <p className="mb-3">{post.conteudo}</p>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <Button
                        variant={post.likes?.includes(currentUser.uid) ? 'primary' : 'outline-primary'}
                        size="sm"
                        className="me-2"
                        onClick={() => handleLike(post.id, post.likes || [])}
                      >
                        <FaThumbsUp className="me-1" />
                        {post.likes?.length || 0}
                      </Button>
                      <Button
                        variant="outline-secondary"
                        size="sm"
                        onClick={() => openReplyModal(post)}
                      >
                        <FaReply className="me-1" />
                        {post.respostas?.length || 0} Respostas
                      </Button>
                    </div>
                  </div>
                  
                  {/* Exibir respostas */}
                  {post.respostas && post.respostas.length > 0 && (
                    <div className="mt-3 pt-3 border-top">
                      <h6 className="mb-3">Respostas:</h6>
                      {post.respostas.map((resposta, index) => (
                        <Card key={index} className="mb-2 bg-light">
                          <Card.Body className="py-2">
                            <small>
                              <strong>{resposta.autorNome}</strong>
                              <span className="text-muted ms-2">
                                {formatDistanceToNow(parseISO(resposta.createdAt), { 
                                  addSuffix: true, 
                                  locale: ptBR 
                                })}
                              </span>
                            </small>
                            <p className="mb-0 mt-1">{resposta.conteudo}</p>
                          </Card.Body>
                        </Card>
                      ))}
                    </div>
                  )}
                </Card.Body>
              </Card>
            ))
          )}
        </Col>
      </Row>

      {/* Modal para Nova Discussão */}
      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Nova Discussão</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3" controlId="titulo">
              <Form.Label>Título *</Form.Label>
              <Form.Control
                type="text"
                value={formData.titulo}
                onChange={handleChange}
                required
                placeholder="Ex: Dificuldades com ansiedade no trabalho"
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="conteudo">
              <Form.Label>Conteúdo *</Form.Label>
              <Form.Control
                as="textarea"
                rows={5}
                value={formData.conteudo}
                onChange={handleChange}
                required
                placeholder="Compartilhe sua história ou dúvida..."
              />
            </Form.Group>
            <Form.Group className="mb-3" controlId="categoria">
              <Form.Label>Categoria</Form.Label>
              <Form.Select value={formData.categoria} onChange={handleChange}>
                <option value="geral">Geral</option>
                <option value="saude-mental">Saúde Mental</option>
                <option value="exercicios">Exercícios</option>
                <option value="nutricao">Nutrição</option>
                <option value="relacionamentos">Relacionamentos</option>
              </Form.Select>
            </Form.Group>
            <Form.Group className="mb-3" controlId="anonimo">
              <Form.Check
                type="checkbox"
                label="Postar anonimamente"
                checked={formData.anonimo}
                onChange={handleChange}
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                Publicar
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>

      {/* Modal para Responder */}
      <Modal show={showReplyModal} onHide={() => setShowReplyModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Responder Discussão</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form onSubmit={handleReply}>
            <Form.Group className="mb-3">
              <Form.Label>Sua Resposta</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                required
                placeholder="Escreva sua resposta..."
              />
            </Form.Group>
            <div className="d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => setShowReplyModal(false)}>
                Cancelar
              </Button>
              <Button variant="primary" type="submit">
                Enviar Resposta
              </Button>
            </div>
          </Form>
        </Modal.Body>
      </Modal>
    </Container>
  );
}

