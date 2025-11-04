import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Container,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
} from '@mui/material';
import { useDropzone } from 'react-dropzone';
import api from '../services/api';

const LEGAL_AREAS = [
  { value: 'PENAL', label: 'Direito Penal' },
  { value: 'COMERCIAL', label: 'Direito Comercial' },
  { value: 'CIVIL', label: 'Direito Civil' },
  { value: 'TRABALHISTA', label: 'Direito Trabalhista' },
  { value: 'ADMINISTRATIVO', label: 'Direito Administrativo' },
  { value: 'IMOBILIARIO', label: 'Direito Imobiliário' },
  { value: 'FISCAL', label: 'Direito Fiscal' },
  { value: 'DIREITOS_HUMANOS', label: 'Direitos Humanos' },
  { value: 'MARITIMO', label: 'Direito Marítimo' },
  { value: 'AMBIENTAL', label: 'Direito Ambiental' },
];

const CreateCase = () => {
  const navigate = useNavigate();
  const [selectedArea, setSelectedArea] = useState('');
  const [lawyers, setLawyers] = useState([]);
  const [selectedLawyer, setSelectedLawyer] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState('');

  const { getRootProps, getInputProps } = useDropzone({
    accept: {
      'application/pdf': ['.pdf'],
      'application/msword': ['.doc'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
    },
    onDrop: (acceptedFiles) => {
      setDocuments((prev) => [...prev, ...acceptedFiles]);
    },
  });

  useEffect(() => {
    if (selectedArea) {
      loadLawyers();
    }
  }, [selectedArea]);

  const loadLawyers = async () => {
    try {
      const response = await api.get(`/lawyers/available?legalArea=${selectedArea}`);
      setLawyers(response.data);
    } catch (error) {
      console.error('Erro ao carregar advogados:', error);
    }
  };

  const handleCreateCase = async () => {
    if (!selectedArea || !selectedLawyer) {
      setError('Selecione a área jurídica e um advogado');
      return;
    }

    try {
      // Criar caso
      const caseResponse = await api.post('/cases', {
        legalArea: selectedArea,
        lawyerId: selectedLawyer.id,
      });

      const caseId = caseResponse.data.id;

      // Upload de documentos
      for (const doc of documents) {
        const formData = new FormData();
        formData.append('file', doc);
        await api.post(`/documents/case/${caseId}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      navigate(`/case/${caseId}`);
    } catch (error) {
      setError('Erro ao criar caso. Tente novamente.');
    }
  };

  return (
    <Box sx={{ bgcolor: '#f5f6fb', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="lg">
        <Stack spacing={2} mb={4}>
          <Typography variant="overline" color="text.secondary">
            Novo Caso
          </Typography>
          <Typography variant="h3" fontWeight={700}>
            Descreva sua necessidade e encontre o especialista ideal
          </Typography>
          <Typography color="text.secondary">
            Em poucos passos você conecta-se a advogados certificados e compartilha documentos com
            segurança.
          </Typography>
        </Stack>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        <Card
          elevation={0}
          sx={{
            p: 4,
            borderRadius: 3,
            boxShadow: '0 30px 70px rgba(15,23,42,0.08)',
          }}
        >
          <Stack spacing={4}>
            <FormControl fullWidth>
              <InputLabel>Área Jurídica</InputLabel>
              <Select
                label="Área Jurídica"
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
              >
                {LEGAL_AREAS.map((area) => (
                  <MenuItem key={area.value} value={area.value}>
                    {area.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Box>
              <Typography variant="h6" gutterBottom>
                Upload de Documentos (Opcional)
              </Typography>
              <Box
                {...getRootProps()}
                sx={{
                  border: '2px dashed #94a3b8',
                  borderRadius: 2,
                  p: 4,
                  textAlign: 'center',
                  cursor: 'pointer',
                  backgroundColor: 'rgba(148,163,184,0.08)',
                  '&:hover': {
                    borderColor: 'primary.main',
                  },
                }}
              >
                <input {...getInputProps()} />
                <Typography fontWeight={600}>Arraste arquivos aqui ou clique para anexar</Typography>
                <Typography variant="body2" color="text.secondary">
                  PDF, DOCX, JPEG, PNG (máx. 10MB)
                </Typography>
              </Box>
              {documents.length > 0 && (
                <Stack spacing={1} mt={2}>
                  {documents.map((doc, index) => (
                    <Typography key={index} variant="body2">
                      {doc.name}
                    </Typography>
                  ))}
                </Stack>
              )}
            </Box>

            {selectedArea && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Advogados Disponíveis
                </Typography>
                <Grid container spacing={3}>
                  {lawyers.map((lawyer) => (
                    <Grid item xs={12} sm={6} md={4} key={lawyer.id}>
                      <Card
                        onClick={() => setSelectedLawyer(lawyer)}
                        sx={{
                          borderRadius: 3,
                          cursor: 'pointer',
                          border: selectedLawyer?.id === lawyer.id ? '2px solid #0b63f6' : '1px solid #e2e8f0',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            borderColor: '#0b63f6',
                            boxShadow: '0 15px 40px rgba(15,23,42,0.1)',
                          },
                        }}
                      >
                        <CardContent>
                          <Typography variant="h6" fontWeight={600}>
                            {lawyer.fullName}
                          </Typography>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            {lawyer.specializations.join(', ')}
                          </Typography>
                          <Typography variant="body2">
                            Casos concluídos: {lawyer.casesCompleted}
                          </Typography>
                          <Typography variant="body2">
                            Avaliação: {lawyer.averageRating.toFixed(1)} ⭐
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            <Button
              variant="contained"
              size="large"
              onClick={handleCreateCase}
              disabled={!selectedArea || !selectedLawyer}
            >
              Criar Caso e Iniciar Chat
            </Button>
          </Stack>
        </Card>
      </Container>
    </Box>
  );
};

export default CreateCase;

