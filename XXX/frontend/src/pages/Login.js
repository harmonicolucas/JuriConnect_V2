import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (location.state) {
      const { emailPrefill, successMessage } = location.state;
      if (emailPrefill) {
        setFormData((prev) => ({ ...prev, email: emailPrefill }));
      }
      if (successMessage) {
        setSuccess(successMessage);
      }
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const response = await api.post('/auth/login', formData);
      const { token, email, role, userId, fullName } = response.data;
      
      login(token, { email, role, userId, fullName });
      
      if (role === 'CLIENT') {
        navigate('/dashboard/client');
      } else if (role === 'LAWYER') {
        navigate('/dashboard/lawyer');
      }
    } catch (err) {
      const serverMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Email ou palavra-passe incorretos';
      setError(serverMessage);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        bgcolor: '#f5f6fb',
        display: 'flex',
        alignItems: 'center',
        py: 6,
      }}
    >
      <Card
        elevation={0}
        sx={{
          maxWidth: 960,
          mx: 'auto',
          width: '90%',
          borderRadius: 3,
          overflow: 'hidden',
          display: 'flex',
          boxShadow: '0 40px 80px rgba(15, 23, 42, 0.15)',
        }}
      >
        <Grid container>
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              background:
                'linear-gradient(135deg, rgba(11,99,246,1) 0%, rgba(15,23,42,1) 100%)',
              color: '#fff',
              p: 5,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Stack spacing={4}>
              <Typography variant="h4" fontWeight={700}>
                Bem-vindo de Volta à JuriConnect
              </Typography>
              <Typography variant="body1" color="rgba(255,255,255,0.85)">
                Acesse o painel para acompanhar casos, conversar com clientes e gerir toda sua
                jornada jurídica.
              </Typography>
            </Stack>
            <Stack spacing={1}>
              <Typography variant="overline" color="rgba(255,255,255,0.7)">
                Precisa de uma conta?
              </Typography>
              <Button variant="contained" color="secondary" onClick={() => navigate('/')}>
                Voltar à Landing Page
              </Button>
            </Stack>
          </Grid>
          <Grid item xs={12} md={6}>
            <CardContent sx={{ p: { xs: 4, md: 6 } }}>
              <Stack spacing={2} mb={2}>
                <Typography variant="h4" fontWeight={600}>
                  Login
                </Typography>
                <Typography color="text.secondary">
                  Utilize seu email e senha para aceder ao painel.
                </Typography>
              </Stack>
              {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {success}
                </Alert>
              )}
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              <Stack component="form" spacing={2} onSubmit={handleSubmit}>
                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                <TextField
                  label="Palavra-passe"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <Button type="submit" variant="contained" size="large">
                  Entrar
                </Button>
              </Stack>
              <Box textAlign="center" mt={3}>
                <Typography variant="body2" color="text.secondary">
                  Ainda não tem acesso?{' '}
                  <Link to="/register/client">Registar como Cliente</Link> ou{' '}
                  <Link to="/register/lawyer">Registar como Advogado</Link>
                </Typography>
              </Box>
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};

export default Login;

