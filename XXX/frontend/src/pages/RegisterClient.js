import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Grid,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import api from '../services/api';

const RegisterClient = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contact: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false,
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('As palavras-passe não coincidem');
      return;
    }

    if (!formData.acceptTerms) {
      setError('Deve aceitar os Termos e Políticas');
      return;
    }

    try {
      const response = await api.post('/auth/register/client', formData);
      const { email } = response.data;
      const successMessage = 'Registo realizado com sucesso! Faça login para continuar.';
      setSuccess(successMessage);
      setFormData({
        fullName: '',
        email: '',
        contact: '',
        password: '',
        confirmPassword: '',
        acceptTerms: false,
      });
      setTimeout(() => {
        navigate('/login', { state: { emailPrefill: email, successMessage } });
      }, 2000);
    } catch (err) {
      console.error('Erro ao registar:', err);
      const errorMessage = err.response?.data?.message || 
                          err.response?.data?.error || 
                          err.message || 
                          'Erro ao registar. Verifique se o backend está rodando e tente novamente.';
      setError(errorMessage);
    }
  };

  return (
    <Box sx={{ bgcolor: '#f5f6fb', minHeight: '100vh', py: 6 }}>
      <Card
        elevation={0}
        sx={{
          maxWidth: 1080,
          mx: 'auto',
          width: '92%',
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 40px 80px rgba(15, 23, 42, 0.12)',
        }}
      >
        <Grid container>
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              backgroundColor: '#0b63f6',
              color: '#fff',
              p: 5,
            }}
          >
            <Stack spacing={3}>
              <Typography variant="overline" color="rgba(255,255,255,0.7)">
                Sou Cliente
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                Resolva suas questões legais com confiança
              </Typography>
              <Typography color="rgba(255,255,255,0.9)">
                Crie sua conta, descreva seu caso e encontre rapidamente um advogado certificado em
                Moçambique.
              </Typography>
              <Stack spacing={2}>
                <Typography variant="subtitle2" color="rgba(255,255,255,0.8)">
                  Benefícios
                </Typography>
                <Typography>• Acesso a advogados verificados</Typography>
                <Typography>• Chat seguro e acompanhamento em tempo real</Typography>
                <Typography>• Upload protegido de documentos</Typography>
              </Stack>
            </Stack>
          </Grid>
          <Grid item xs={12} md={7}>
            <CardContent sx={{ p: { xs: 4, md: 6 } }}>
              <Stack spacing={2} mb={2}>
                <Typography variant="h4" fontWeight={600}>
                  Registar como Cliente
                </Typography>
                <Typography color="text.secondary">
                  Informe seus dados para criarmos o acesso à plataforma.
                </Typography>
              </Stack>
              {error && (
                <Alert severity="error" sx={{ mb: 2 }}>
                  {error}
                </Alert>
              )}
              {success && (
                <Alert severity="success" sx={{ mb: 2 }}>
                  {success}
                </Alert>
              )}
              <Stack component="form" spacing={2} onSubmit={handleSubmit}>
                <TextField
                  label="Nome Completo"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
                <TextField
                  label="Email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
                <TextField
                  label="Contacto (+258 8XX XXX XXX)"
                  name="contact"
                  placeholder="+258 8XX XXX XXX"
                  value={formData.contact}
                  onChange={handleChange}
                  required
                />
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Palavra-passe"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Confirmar Palavra-passe"
                      name="confirmPassword"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      required
                    />
                  </Grid>
                </Grid>
                <FormControlLabel
                  control={
                    <Checkbox
                      name="acceptTerms"
                      checked={formData.acceptTerms}
                      onChange={handleChange}
                    />
                  }
                  label="Aceito os Termos e Políticas"
                />
                <Button type="submit" variant="contained" size="large">
                  Registar
                </Button>
              </Stack>
              <Box textAlign="center" mt={3}>
                <Typography variant="body2">
                  Já tem uma conta? <Link to="/login">Fazer Login</Link>
                </Typography>
              </Box>
            </CardContent>
          </Grid>
        </Grid>
      </Card>
    </Box>
  );
};

export default RegisterClient;

