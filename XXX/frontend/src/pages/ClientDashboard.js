import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Add, Chat, Logout } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState({
    totalConsultations: 0,
    activeCases: 0,
    averageSatisfaction: 0,
  });
  const [casesLoading, setCasesLoading] = useState(false);
  const [casesError, setCasesError] = useState('');

  const storageKey = user ? `clientCases:${user.userId}` : null;

  const loadCases = useCallback(async () => {
    if (!user) return;
    setCasesLoading(true);
    const tryFetch = async () => {
      const response = await api.get('/cases/client');
      if (!Array.isArray(response.data)) {
        throw new Error('Formato inesperado');
      }
      return response.data;
    };

    let attempts = 0;
    let success = false;
    while (attempts < 2 && !success) {
      try {
        const data = await tryFetch();
        setCases(data);
        if (storageKey) {
          localStorage.setItem(storageKey, JSON.stringify(data));
        }
        setCasesError('');
        success = true;
      } catch (error) {
        attempts += 1;
        console.error('Erro ao carregar casos:', error);
        if (attempts >= 2) {
          setCasesError('Não foi possível carregar seus casos. Tente novamente.');
        } else {
          await new Promise((resolve) => setTimeout(resolve, 600));
        }
      }
    }
    setCasesLoading(false);
  }, [user, storageKey]);

  useEffect(() => {
    if (!user) return;
    if (storageKey) {
      const cached = localStorage.getItem(storageKey);
      if (cached) {
        try {
          setCases(JSON.parse(cached));
        } catch {
          localStorage.removeItem(storageKey);
        }
      }
    }
    loadCases();
  }, [user, storageKey, loadCases]);

  useEffect(() => {
    setStats({
      totalConsultations: cases.length,
      activeCases: cases.filter((c) => c.status !== 'ENCERRADO').length,
      averageSatisfaction: cases.length ? 4.8 : 4.5,
    });
  }, [cases]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <Box sx={{ bgcolor: '#f5f6fb', minHeight: '100vh' }}>
      <Box
        sx={{
          backgroundColor: '#fff',
          borderBottom: '1px solid #e2e8f0',
          py: 3,
        }}
      >
        <Container maxWidth="lg">
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography variant="overline" color="text.secondary">
                Dashboard do Cliente
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                Olá, {user?.fullName}
              </Typography>
            </Box>
            <Stack direction="row" spacing={2}>
              <Button variant="contained" startIcon={<Add />} onClick={() => navigate('/case/new')}>
                Novo Caso
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<Logout />}
                onClick={handleLogout}
              >
                Terminar Sessão
              </Button>
            </Stack>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: 6 }}>
        {casesError && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            {casesError}
          </Alert>
        )}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {[
            { label: 'Consultas Realizadas', value: stats.totalConsultations },
            { label: 'Processos em Andamento', value: stats.activeCases },
            { label: 'Satisfação Média', value: stats.averageSatisfaction.toFixed(1) },
          ].map((item) => (
            <Grid item xs={12} md={4} key={item.label}>
              <Card
                sx={{
                  borderRadius: 3,
                  p: 2,
                  background:
                    'linear-gradient(135deg, rgba(11,99,246,0.1), rgba(15,23,42,0.08))',
                }}
              >
                <CardContent>
                  <Typography color="text.secondary">{item.label}</Typography>
                  <Typography variant="h3" fontWeight={700}>
                    {item.value}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper
          elevation={0}
          sx={{
            borderRadius: 3,
            p: 3,
            boxShadow: '0 25px 60px rgba(15,23,42,0.08)',
          }}
        >
          <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
            <Box>
              <Typography variant="h5" fontWeight={600}>
                Meus Casos
              </Typography>
              <Typography color="text.secondary">
                Acompanhe o progresso e acesse o chat com seu advogado.
              </Typography>
            </Box>
            <Button variant="text" size="small" onClick={loadCases} disabled={casesLoading}>
              Atualizar
            </Button>
          </Stack>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Advogado</TableCell>
                <TableCell>Área Jurídica</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Data</TableCell>
                <TableCell align="right">Ações</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {casesLoading && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <CircularProgress size={24} />
                  </TableCell>
                </TableRow>
              )}
              {!casesLoading && cases.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    Ainda não existem casos.
                  </TableCell>
                </TableRow>
              )}
              {cases.map((caseItem) => (
                <TableRow key={caseItem.id}>
                  <TableCell>{caseItem.id}</TableCell>
                  <TableCell>{caseItem.lawyerName}</TableCell>
                  <TableCell>{caseItem.legalArea}</TableCell>
                  <TableCell>{caseItem.status}</TableCell>
                  <TableCell>
                    {new Date(caseItem.createdAt).toLocaleDateString('pt-MZ')}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/case/${caseItem.id}`)}
                      title="Abrir Caso"
                    >
                      <Chat />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      </Container>
    </Box>
  );
};

export default ClientDashboard;

