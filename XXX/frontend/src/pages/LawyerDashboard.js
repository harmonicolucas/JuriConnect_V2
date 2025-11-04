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
  FormControl,
  Grid,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Chat, Logout } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const LawyerDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState({
    clientsAttended: 0,
    activeClients: 0,
    averageRating: 0,
  });
  const [casesLoading, setCasesLoading] = useState(false);
  const [casesError, setCasesError] = useState('');

  const storageKey = user ? `lawyerCases:${user.userId}` : null;

  const loadCases = useCallback(async () => {
    if (!user) return;
    setCasesLoading(true);
    const tryFetch = async () => {
      const response = await api.get('/cases/lawyer');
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
          setCasesError('Não foi possível carregar os casos ativos. Tente novamente.');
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
      clientsAttended: cases.length,
      activeClients: cases.filter((c) => c.status !== 'ENCERRADO').length,
      averageRating: cases.length ? 4.7 : 4.5,
    });
  }, [cases]);

  const handleStatusChange = async (caseId, newStatus) => {
    try {
      await api.put(`/cases/${caseId}/status`, { status: newStatus });
      loadCases();
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const statusOptions = [
    'PROCESSO_INICIADO',
    'DOCUMENTACAO_RECEBIDA',
    'PETICAO_PROTOCOLADA',
    'AUDIENCIA_MARCADA',
    'JULGAMENTO_REALIZADO',
    'SENTENCA_PROFERIDA',
    'ACORDO_EXTRAJUDICIAL',
    'EXECUCAO_SENTENCA',
    'ENCERRADO',
  ];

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
                Dashboard do Advogado
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                Olá, {user?.fullName}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              color="inherit"
              startIcon={<Logout />}
              onClick={handleLogout}
            >
              Terminar Sessão
            </Button>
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
            { label: 'Clientes Atendidos', value: stats.clientsAttended },
            { label: 'Clientes em Atendimento', value: stats.activeClients },
            { label: 'Avaliação Média', value: stats.averageRating.toFixed(1) },
          ].map((item) => (
            <Grid item xs={12} md={4} key={item.label}>
              <Card
                sx={{
                  borderRadius: 3,
                  p: 2,
                  background:
                    'linear-gradient(135deg, rgba(15,23,42,0.95), rgba(11,99,246,0.8))',
                  color: '#fff',
                }}
              >
                <CardContent>
                  <Typography color="rgba(255,255,255,0.8)">{item.label}</Typography>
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
            <Typography variant="h5" fontWeight={600}>
              Meus Casos
            </Typography>
            <Button variant="text" size="small" onClick={loadCases} disabled={casesLoading}>
              Atualizar
            </Button>
          </Stack>

          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Cliente</TableCell>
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
                    Sem casos disponíveis no momento.
                  </TableCell>
                </TableRow>
              )}
              {cases.map((caseItem) => (
                <TableRow key={caseItem.id}>
                  <TableCell>{caseItem.id}</TableCell>
                  <TableCell>{caseItem.clientName}</TableCell>
                  <TableCell>{caseItem.legalArea}</TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 200 }}>
                      <Select
                        value={caseItem.status}
                        onChange={(e) => handleStatusChange(caseItem.id, e.target.value)}
                      >
                        {statusOptions.map((status) => (
                          <MenuItem key={status} value={status}>
                            {status.replace(/_/g, ' ')}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell>
                    {new Date(caseItem.createdAt).toLocaleDateString('pt-MZ')}
                  </TableCell>
                  <TableCell align="right">
                    <IconButton
                      size="small"
                      color="primary"
                      onClick={() => navigate(`/case/${caseItem.id}`)}
                      title="Abrir Chat"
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

export default LawyerDashboard;

