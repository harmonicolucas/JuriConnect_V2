import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import {
  Balance,
  BusinessCenter,
  Gavel,
  Groups2,
  HomeWork,
  MilitaryTech,
  Public,
  Scale,
  Shield,
  Spa,
} from '@mui/icons-material';
import api from '../services/api';

const statsFallback = {
  totalClients: 2300,
  totalLawyers: 500,
  satisfactionRate: 97,
};

const specialties = [
  { title: 'Direito Penal', description: 'Defesa e acusação em processos criminais.', icon: <Gavel /> },
  { title: 'Direito Comercial', description: 'Contratos, fusões e aquisições estratégicas.', icon: <BusinessCenter /> },
  { title: 'Direito Civil', description: 'Disputas de propriedade e responsabilidade civil.', icon: <Balance /> },
  { title: 'Direito do Trabalho', description: 'Questões laborais, contratos e litígios.', icon: <Groups2 /> },
  { title: 'Direito Administrativo', description: 'Relações com entidades públicas.', icon: <MilitaryTech /> },
  { title: 'Direito Imobiliário', description: 'Transações de imóveis e arrendamentos.', icon: <HomeWork /> },
  { title: 'Direito Fiscal', description: 'Consultoria e litígios tributários.', icon: <Shield /> },
  { title: 'Direitos Humanos', description: 'Defesa de liberdades fundamentais.', icon: <Public /> },
  { title: 'Direito Ambiental', description: 'Regulação e litígios ambientais.', icon: <Spa /> },
];

const steps = [
  {
    title: 'Descreva Sua Necessidade Legal',
    description: 'Preencha um formulário detalhado com o contexto e documentos.',
  },
  {
    title: 'Encontre o Advogado Certo',
    description: 'Conectamos você a especialistas alinhados ao seu caso.',
  },
  {
    title: 'Obtenha Consulta e Acompanhamento',
    description: 'Converse, compartilhe documentos e acompanhe cada etapa.',
  },
];

const heroImage =
  'https://images.unsplash.com/photo-1453945619913-79ec89a82c51?auto=format&fit=crop&w=1200&q=80';

const LandingPage = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(statsFallback);

  useEffect(() => {
    let mounted = true;
    api
      .get('/public/stats')
      .then((response) => {
        if (mounted && response?.data) {
          setStats({
            totalClients: response.data.totalClients || statsFallback.totalClients,
            totalLawyers: response.data.totalLawyers || statsFallback.totalLawyers,
            satisfactionRate: response.data.satisfactionRate || statsFallback.satisfactionRate,
          });
        }
      })
      .catch(() => {
        setStats(statsFallback);
      });

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <Box sx={{ bgcolor: '#f5f6fb', minHeight: '100vh' }}>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <Container maxWidth="lg" sx={{ py: 2, display: 'flex', alignItems: 'center' }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexGrow: 1 }}>
            <Scale color="primary" />
            <Typography variant="h6" fontWeight={700}>
              JuriConnect
            </Typography>
          </Stack>
          <Stack direction="row" spacing={3} sx={{ display: { xs: 'none', md: 'flex' } }}>
            <Button color="inherit" onClick={() => navigate('/register/lawyer')}>
              Sou Advogado
            </Button>
            <Button color="inherit" onClick={() => navigate('/register/client')}>
              Sou Cliente
            </Button>
            <Button color="inherit">Sobre Nós</Button>
            <Button color="inherit">Contactos</Button>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ ml: 3 }}>
            <Button variant="text" onClick={() => navigate('/login')}>
              Login
            </Button>
            <Button variant="contained" onClick={() => navigate('/register/client')}>
              Registo
            </Button>
          </Stack>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 6, md: 10 } }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Stack spacing={3}>
              <Typography variant="h2" fontWeight={700} sx={{ lineHeight: 1.1 }}>
                Conectando Cidadãos aos Melhores Advogados Moçambicanos
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ fontSize: 18 }}>
                A Plataforma Jurídica é a ponte entre você e a justiça. Encontre advogados
                certificados, obtenha consultas rápidas e resolva suas questões legais com confiança.
              </Typography>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button
                  size="large"
                  variant="contained"
                  onClick={() => navigate('/register/lawyer')}
                >
                  Sou Advogado
                </Button>
                <Button
                  size="large"
                  variant="outlined"
                  onClick={() => navigate('/register/client')}
                >
                  Sou Cliente
                </Button>
              </Stack>
            </Stack>
          </Grid>
          <Grid item xs={12} md={6}>
            <Box
              component="img"
              src={heroImage}
              alt="Justiça"
              sx={{
                width: '100%',
                borderRadius: 3,
                boxShadow: '0 30px 80px rgba(15, 23, 42, 0.15)',
                objectFit: 'cover',
              }}
            />
          </Grid>
        </Grid>
      </Container>

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 10 } }}>
        <Card
          sx={{
            p: 4,
            borderRadius: 3,
            boxShadow: '0 20px 50px rgba(15, 23, 42, 0.08)',
          }}
        >
          <Typography variant="h4" textAlign="center" fontWeight={600} mb={4}>
            Nossos Números Falam por Si
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h3" color="primary" fontWeight={700}>
                  {stats.totalClients}+
                </Typography>
                <Typography color="text.secondary">Clientes Atendidos</Typography>
              </CardContent>
            </Grid>
            <Grid item xs={12} md={4}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h3" color="primary" fontWeight={700}>
                  {stats.totalLawyers}+
                </Typography>
                <Typography color="text.secondary">Advogados Certificados</Typography>
              </CardContent>
            </Grid>
            <Grid item xs={12} md={4}>
              <CardContent sx={{ textAlign: 'center' }}>
                <Typography variant="h3" color="primary" fontWeight={700}>
                  {stats.satisfactionRate}%
                </Typography>
                <Typography color="text.secondary">Clientes Satisfeitos</Typography>
              </CardContent>
            </Grid>
          </Grid>
        </Card>
      </Container>

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 10 } }}>
        <Stack spacing={3} textAlign="center" mb={4}>
          <Typography variant="h4" fontWeight={600}>
            Explore Nossas Áreas de Especialidade
          </Typography>
          <Typography color="text.secondary">
            Conectamos você ao especialista ideal para cada tipo de demanda.
          </Typography>
        </Stack>
        <Grid container spacing={3}>
          {specialties.map((speciality) => (
            <Grid item xs={12} sm={6} md={4} key={speciality.title}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  p: 2,
                  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
                }}
              >
                <Stack spacing={2}>
                  <Box
                    sx={{
                      width: 54,
                      height: 54,
                      borderRadius: 1.5,
                      backgroundColor: 'rgba(15, 99, 246, 0.08)',
                      color: 'primary.main',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 28,
                    }}
                  >
                    {speciality.icon}
                  </Box>
                  <Typography variant="h6" fontWeight={600}>
                    {speciality.title}
                  </Typography>
                  <Typography color="text.secondary">{speciality.description}</Typography>
                </Stack>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>

      <Container maxWidth="lg" sx={{ pb: { xs: 8, md: 10 } }}>
        <Stack spacing={3} textAlign="center" mb={4}>
          <Typography variant="h4" fontWeight={600}>
            Como Funciona a Plataforma Jurídica
          </Typography>
          <Typography color="text.secondary">
            Três passos simples para resolver as suas questões legais.
          </Typography>
        </Stack>
        <Grid container spacing={3}>
          {steps.map((step, index) => (
            <Grid item xs={12} md={4} key={step.title}>
              <Card
                sx={{
                  borderRadius: 3,
                  height: '100%',
                  p: 3,
                  textAlign: 'center',
                  boxShadow: '0 20px 45px rgba(15, 23, 42, 0.06)',
                }}
              >
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: '50%',
                    mx: 'auto',
                    mb: 2,
                    fontWeight: 700,
                    fontSize: 20,
                    backgroundColor: 'primary.main',
                    color: '#fff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {index + 1}
                </Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  {step.title}
                </Typography>
                <Typography color="text.secondary">{step.description}</Typography>
              </Card>
            </Grid>
          ))}
        </Grid>
        <Box textAlign="center" mt={4}>
          <Button variant="outlined" size="large" onClick={() => navigate('/login')}>
            Ver Mais Detalhes
          </Button>
        </Box>
      </Container>

      <Box component="footer" sx={{ backgroundColor: '#0f172a', color: '#fff', py: 6 }}>
        <Container maxWidth="lg">
          <Grid container spacing={4}>
            <Grid item xs={12} md={4}>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Scale />
                  <Typography variant="h6" fontWeight={700}>
                    JuriConnect
                  </Typography>
                </Stack>
                <Typography color="rgba(255,255,255,0.7)">
                  Conectando você aos melhores advogados moçambicanos.
                </Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Navegação
              </Typography>
              <Stack spacing={1} color="rgba(255,255,255,0.7)">
                <Button color="inherit" onClick={() => navigate('/register/lawyer')}>
                  Sou Advogado
                </Button>
                <Button color="inherit" onClick={() => navigate('/register/client')}>
                  Sou Cliente
                </Button>
                <Button color="inherit">Sobre Nós</Button>
                <Button color="inherit">Contactos</Button>
              </Stack>
            </Grid>
            <Grid item xs={12} md={2}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Legal
              </Typography>
              <Stack spacing={1} color="rgba(255,255,255,0.7)">
                <Typography>Termos de Serviço</Typography>
                <Typography>Política de Privacidade</Typography>
              </Stack>
            </Grid>
            <Grid item xs={12} md={4}>
              <Typography variant="subtitle1" fontWeight={600} gutterBottom>
                Contacto
              </Typography>
              <Stack spacing={1} color="rgba(255,255,255,0.7)">
                <Typography>info@juriconnect.co.mz</Typography>
                <Typography>+258 84 XXX XXX</Typography>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>
      <Box textAlign="center" py={2} bgcolor="#050b16" color="rgba(255,255,255,0.6)">
        Made with ♥ by JuriConnect
      </Box>
    </Box>
  );
};

export default LandingPage;

