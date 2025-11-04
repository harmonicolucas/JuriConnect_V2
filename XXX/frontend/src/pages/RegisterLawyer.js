import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  FormControlLabel,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import api from '../services/api';

const LEGAL_AREAS = [
  'PENAL',
  'COMERCIAL',
  'CIVIL',
  'TRABALHISTA',
  'ADMINISTRATIVO',
  'IMOBILIARIO',
  'FISCAL',
  'DIREITOS_HUMANOS',
  'MARITIMO',
  'AMBIENTAL',
];

const RegisterLawyer = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    contact: '',
    password: '',
    confirmPassword: '',
    oamNumber: '',
    specializations: [],
    acceptTerms: false,
  });
  const [oamDocument, setOamDocument] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData({
      ...formData,
      [e.target.name]: value,
    });
  };

  const handleSpecializationsChange = (e) => {
    setFormData({
      ...formData,
      specializations: e.target.value,
    });
  };

  const handleFileChange = (e) => {
    setOamDocument(e.target.files[0]);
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

    if (formData.specializations.length === 0) {
      setError('Selecione pelo menos uma área de atuação');
      return;
    }

    if (!oamDocument) {
      setError('Documento da OAM é obrigatório');
      return;
    }

    // Validar tamanho do arquivo (50MB = 50 * 1024 * 1024 bytes)
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (oamDocument.size > maxSize) {
      setError('Arquivo muito grande. Tamanho máximo permitido: 50MB. Por favor, use um arquivo menor.');
      return;
    }

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('data', JSON.stringify({
        fullName: formData.fullName,
        email: formData.email,
        contact: formData.contact,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        oamNumber: formData.oamNumber,
        specializations: formData.specializations,
        acceptTerms: formData.acceptTerms,
      }));
      formDataToSend.append('oamDocument', oamDocument);

      // Não definir Content-Type manualmente - deixar o axios/browser definir automaticamente para FormData
      const response = await api.post('/auth/register/lawyer', formDataToSend);
      const successMessage = 'Registo submetido com sucesso! Faça login para continuar.';
      const email = response.data?.email || formData.email;
      
      setSuccess(successMessage);
      setFormData({
        fullName: '',
        email: '',
        contact: '',
        password: '',
        confirmPassword: '',
        oamNumber: '',
        specializations: [],
        acceptTerms: false,
      });
      setOamDocument(null);
      setTimeout(() => {
        navigate('/login', { state: { emailPrefill: email, successMessage } });
      }, 2000);
    } catch (err) {
      console.error('Erro ao registar advogado:', err);
      console.error('Código do erro:', err.code);
      console.error('Mensagem:', err.message);
      console.error('Resposta do servidor:', err.response?.data);
      console.error('Status:', err.response?.status);
      
      let errorMessage = 'Erro ao registar. Tente novamente.';
      
      if (err.code === 'ECONNABORTED' || err.message?.includes('timeout')) {
        errorMessage = 'Tempo de espera esgotado. Verifique se o backend está rodando.';
      } else if (err.response?.status === 413 || err.response?.status === 400) {
        if (err.response?.data?.message?.includes('tamanho') || err.response?.data?.message?.includes('size')) {
          errorMessage = 'Arquivo muito grande. Tamanho máximo permitido: 50MB. Por favor, use um arquivo menor.';
        } else {
          errorMessage = err.response?.data?.message || 'Erro ao processar requisição.';
        }
      } else if (!err.response) {
        errorMessage = 'Erro de rede. Verifique se o backend está rodando em http://localhost:8080';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.response?.data?.error) {
        errorMessage = err.response.data.error;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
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
              backgroundColor: '#0f172a',
              color: '#fff',
              p: 5,
            }}
          >
            <Stack spacing={3}>
              <Typography variant="overline" color="rgba(255,255,255,0.7)">
                Sou Advogado
              </Typography>
              <Typography variant="h4" fontWeight={700}>
                Tenha acesso a clientes qualificados em todo o país
              </Typography>
              <Typography color="rgba(255,255,255,0.9)">
                Registe-se com sua carteira OAM e participe de casos relevantes com suporte
                tecnológico completo.
              </Typography>
              <Stack spacing={1}>
                <Typography>• Gestão integrada de casos e documentos</Typography>
                <Typography>• Chat seguro com clientes</Typography>
                <Typography>• Estatísticas e reputação profissional</Typography>
              </Stack>
            </Stack>
          </Grid>
          <Grid item xs={12} md={7}>
            <CardContent sx={{ p: { xs: 4, md: 6 } }}>
              <Stack spacing={2} mb={2}>
                <Typography variant="h4" fontWeight={600}>
                  Registar como Advogado
                </Typography>
                <Typography color="text.secondary">
                  Forneça seus dados profissionais para validar seu perfil.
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
                <TextField
                  label="Número da Carteira OAM"
                  name="oamNumber"
                  value={formData.oamNumber}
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
                <FormControl fullWidth>
                  <InputLabel>Áreas de Atuação</InputLabel>
                  <Select
                    multiple
                    label="Áreas de Atuação"
                    value={formData.specializations}
                    onChange={handleSpecializationsChange}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {LEGAL_AREAS.map((area) => (
                      <MenuItem key={area} value={area}>
                        {area}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Box>
                  <input
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    style={{ display: 'none' }}
                    id="oam-document"
                    type="file"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="oam-document">
                    <Button variant="outlined" component="span" fullWidth>
                      {oamDocument ? oamDocument.name : 'Upload Declaração OAM'}
                    </Button>
                  </label>
                </Box>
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

export default RegisterLawyer;

