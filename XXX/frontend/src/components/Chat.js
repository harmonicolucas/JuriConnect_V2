import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  List,
  ListItem,
} from '@mui/material';
import { Send } from '@mui/icons-material';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

const Chat = ({ caseId }) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const clientRef = useRef(null);
  const messagesEndRef = useRef(null);
  
  // Log do usuário atual sempre que mudar
  useEffect(() => {
    console.log('=== CONTEXTO DO USUÁRIO NO CHAT ===');
    console.log('User ID:', user?.userId);
    console.log('User Name:', user?.fullName);
    console.log('User Role:', user?.role);
    console.log('User Email:', user?.email);
    console.log('==================================');
  }, [user]);

  const loadMessages = useCallback(async () => {
    try {
      const response = await api.get(`/messages/case/${caseId}`);
      const messages = response.data || [];
      // Garantir que as mensagens estão ordenadas por data
      const sortedMessages = messages.sort((a, b) => {
        const dateA = new Date(a.sentAt).getTime();
        const dateB = new Date(b.sentAt).getTime();
        return dateA - dateB;
      });
      setMessages(sortedMessages);
      console.log('=== MENSAGENS CARREGADAS ===');
      console.log('Total de mensagens:', sortedMessages.length);
      console.log('User ID atual:', user?.userId);
      console.log('User Name atual:', user?.fullName);
      console.log('User Role atual:', user?.role);
      sortedMessages.forEach((msg, idx) => {
        console.log(`Mensagem ${idx + 1}:`, {
          id: msg.id,
          senderId: msg.senderId,
          senderName: msg.senderName,
          isOwn: Number(msg.senderId) === Number(user?.userId)
        });
      });
      console.log('===========================');
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    }
  }, [caseId, user?.userId, user?.fullName, user?.role]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const appendMessage = useCallback((message) => {
    setMessages((prev) => {
      // Verificar se a mensagem já existe
      if (prev.some((existing) => existing.id === message.id)) {
        console.log('Mensagem duplicada ignorada:', message.id);
        return prev;
      }
      // Adicionar a nova mensagem e ordenar por data
      const updated = [...prev, message];
      return updated.sort((a, b) => {
        const dateA = new Date(a.sentAt).getTime();
        const dateB = new Date(b.sentAt).getTime();
        return dateA - dateB;
      });
    });
  }, []);

  useEffect(() => {
    if (!user?.userId || !caseId) {
      console.log('Aguardando autenticação ou caseId...', { userId: user?.userId, caseId });
      return;
    }

    // Capturar o userId atual no momento da criação do efeito
    const userIdAtConnection = Number(user.userId);
    
    const socketUrl = process.env.REACT_APP_WS_URL || 'http://localhost:8080/ws';
    const client = new Client({
      webSocketFactory: () => new SockJS(socketUrl),
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      onConnect: () => {
        console.log('=== WEBSOCKET CONECTADO ===');
        console.log('User ID:', userIdAtConnection);
        console.log('User Name:', user.fullName);
        console.log('User Role:', user.role);
        console.log('User Email:', user.email);
        console.log('Case ID:', caseId);
        console.log('===========================');
        
        client.subscribe(`/topic/case/${caseId}/messages`, (message) => {
          try {
            const newMsg = JSON.parse(message.body);
            const messageSenderId = Number(newMsg.senderId);
            const isOwn = userIdAtConnection === messageSenderId;
            
            console.log('=== NOVA MENSAGEM VIA WEBSOCKET ===');
            console.log('Message ID:', newMsg.id);
            console.log('Sender ID:', messageSenderId);
            console.log('Sender Name:', newMsg.senderName);
            console.log('Current User ID (capturado):', userIdAtConnection);
            console.log('Current User Name:', user.fullName);
            console.log('Current User Role:', user.role);
            console.log('Is Own Message:', isOwn);
            console.log('Comparison:', `${userIdAtConnection} === ${messageSenderId} = ${isOwn}`);
            if (!isOwn && userIdAtConnection === messageSenderId) {
              console.error('ERRO: IDs são iguais mas isOwn é false!');
            }
            if (isOwn && userIdAtConnection !== messageSenderId) {
              console.error('ERRO: IDs são diferentes mas isOwn é true!');
            }
            console.log('===================================');
            
            appendMessage(newMsg);
          } catch (error) {
            console.error('Erro ao processar mensagem WebSocket:', error);
          }
        });
        console.log('Subscrito ao tópico:', `/topic/case/${caseId}/messages`);
      },
      onStompError: (frame) => {
        console.error('Erro STOMP:', frame.headers['message']);
      },
      onWebSocketError: (event) => {
        console.error('Erro WebSocket:', event);
      },
      onDisconnect: () => {
        console.log('WebSocket desconectado');
      },
    });

    client.activate();
    clientRef.current = client;

    return () => {
      if (clientRef.current) {
        clientRef.current.deactivate();
        clientRef.current = null;
      }
    };
  }, [caseId, user?.userId, user?.fullName, user?.role, user?.email, appendMessage]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    if (!user?.userId) {
      console.error('Usuário não autenticado');
      return;
    }

    // Verificar se o token está presente
    const token = localStorage.getItem('token');
    if (!token) {
      console.error('Token não encontrado no localStorage');
      return;
    }

    const messageContent = newMessage.trim();
    setNewMessage(''); // Limpar o campo imediatamente para melhor UX

    try {
      console.log('=== ENVIANDO MENSAGEM DO FRONTEND ===');
      console.log('User ID:', user.userId);
      console.log('User Name:', user.fullName);
      console.log('User Role:', user.role);
      console.log('User Email:', user.email);
      console.log('Case ID:', caseId);
      console.log('Mensagem:', messageContent);
      console.log('Token presente:', !!token);
      console.log('Token (primeiros 20 chars):', token.substring(0, 20) + '...');
      
      // Enviar mensagem via HTTP (o backend enviará via WebSocket automaticamente)
      const response = await api.post(`/messages/case/${caseId}`, messageContent, {
        headers: {
          'Content-Type': 'text/plain',
          'Authorization': `Bearer ${token}`, // Garantir que o token está sendo enviado
        },
      });
      
      console.log('Resposta do backend:', response.data);
      console.log('Sender ID na resposta:', response.data?.senderId);
      console.log('Sender Name na resposta:', response.data?.senderName);
      console.log('Sender Role na resposta:', response.data?.senderRole);
      
      // Validação crítica: verificar se o senderId na resposta corresponde ao userId atual
      const responseSenderId = Number(response.data?.senderId);
      const currentUserIdNum = Number(user.userId);
      if (responseSenderId !== currentUserIdNum) {
        console.error('ERRO CRÍTICO: Sender ID na resposta não corresponde ao User ID atual!');
        console.error('Esperado:', currentUserIdNum, '(' + user.fullName + ')');
        console.error('Recebido:', responseSenderId, '(' + response.data?.senderName + ')');
      } else {
        console.log('✓ Sender ID correto na resposta');
      }
      console.log('=====================================');
      
      // A mensagem será adicionada automaticamente via WebSocket quando o backend a enviar
      // Não precisamos adicionar manualmente aqui para evitar duplicação
    } catch (error) {
      console.error('Erro ao enviar mensagem:', error);
      console.error('Detalhes do erro:', error.response?.data);
      // Restaurar a mensagem em caso de erro
      setNewMessage(messageContent);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Memoizar o userId atual para garantir consistência
  const currentUserId = useMemo(() => {
    if (!user || !user.userId) {
      console.warn('Usuário não disponível no contexto do Chat');
      return null;
    }
    const id = Number(user.userId);
    
    // Validação: garantir que o userId é um número válido
    if (isNaN(id) || id <= 0) {
      console.error('User ID inválido:', user.userId);
      return null;
    }
    
    console.log('Current User ID memoizado:', id, 'User completo:', {
      userId: user.userId,
      fullName: user.fullName,
      role: user.role,
      email: user.email
    });
    return id;
  }, [user?.userId, user?.fullName, user?.role, user?.email]);

  return (
    <Box sx={{ height: '600px', display: 'flex', flexDirection: 'column' }}>
      <Paper
        variant="outlined"
        sx={{
          flex: 1,
          overflow: 'auto',
          p: 2,
          mb: 2,
        }}
      >
        <List>
          {messages.map((message) => {
            // Comparação robusta: converter ambos para Number para garantir comparação correta
            const messageSenderId = message.senderId ? Number(message.senderId) : null;
            const isOwnMessage = currentUserId !== null && messageSenderId !== null && currentUserId === messageSenderId;
            
            // Log detalhado para cada mensagem renderizada (apenas as primeiras vezes para debug)
            if (message.id && Math.random() < 0.1) { // Log apenas 10% das vezes para não poluir o console
              console.log('Renderizando mensagem:', {
                messageId: message.id,
                messageSenderId,
                messageSenderName: message.senderName,
                currentUserId,
                currentUserName: user?.fullName,
                currentUserRole: user?.role,
                isOwnMessage,
                comparison: `${currentUserId} === ${messageSenderId} = ${isOwnMessage}`
              });
            }
            
            return (
              <ListItem
                key={message.id}
                sx={{
                  justifyContent: isOwnMessage ? 'flex-end' : 'flex-start',
                }}
              >
                <Box
                  sx={{
                    maxWidth: '70%',
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: isOwnMessage ? 'primary.main' : 'grey.300',
                    color: isOwnMessage ? 'white' : 'text.primary',
                  }}
                >
                <Typography variant="body2" fontWeight="bold">
                  {isOwnMessage ? 'Eu' : message.senderName}
                </Typography>
                <Typography variant="body1">{message.content}</Typography>
                <Typography variant="caption" sx={{ opacity: 0.7 }}>
                  {new Date(message.sentAt).toLocaleString('pt-MZ')}
                </Typography>
              </Box>
            </ListItem>
            );
          })}
          <div ref={messagesEndRef} />
        </List>
      </Paper>

      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          fullWidth
          placeholder="Digite sua mensagem..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyPress={(e) => {
            if (e.key === 'Enter') {
              sendMessage();
            }
          }}
        />
        <Button
          variant="contained"
          onClick={sendMessage}
          startIcon={<Send />}
        >
          Enviar
        </Button>
      </Box>
    </Box>
  );
};

export default Chat;

