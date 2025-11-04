import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Card,
  Container,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import api from '../services/api';
import Chat from '../components/Chat';
import DocumentList from '../components/DocumentList';
import CaseTimeline from '../components/CaseTimeline';

const CaseDetails = () => {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [tabValue, setTabValue] = useState(0);

  useEffect(() => {
    loadCase();
  }, [id]);

  const loadCase = async () => {
    try {
      const response = await api.get(`/cases/${id}`);
      setCaseData(response.data);
    } catch (error) {
      console.error('Erro ao carregar caso:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  if (!caseData) {
    return <div>Carregando...</div>;
  }

  return (
    <Box sx={{ bgcolor: '#f5f6fb', minHeight: '100vh', py: 6 }}>
      <Container maxWidth="lg">
        <Card
          sx={{
            p: 4,
            borderRadius: 3,
            boxShadow: '0 30px 70px rgba(15,23,42,0.08)',
          }}
        >
          <Typography variant="overline" color="text.secondary">
            Processo #{caseData.id}
          </Typography>
          <Typography variant="h3" fontWeight={700} gutterBottom>
            {caseData.legalArea}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Status atual: {caseData.status}
          </Typography>

          <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 4 }}>
            <Tabs value={tabValue} onChange={handleTabChange}>
              <Tab label="Chat" />
              <Tab label="Documentos" />
              <Tab label="Acompanhamento" />
            </Tabs>
          </Box>

          <Box sx={{ mt: 4 }}>
            {tabValue === 0 && <Chat caseId={id} />}
            {tabValue === 1 && <DocumentList caseId={id} />}
            {tabValue === 2 && <CaseTimeline caseData={caseData} />}
          </Box>
        </Card>
      </Container>
    </Box>
  );
};

export default CaseDetails;

