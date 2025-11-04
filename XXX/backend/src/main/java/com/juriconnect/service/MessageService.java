package com.juriconnect.service;

import com.juriconnect.dto.MessageDTO;
import com.juriconnect.model.LegalCase;
import com.juriconnect.model.Message;
import com.juriconnect.model.User;
import com.juriconnect.repository.LegalCaseRepository;
import com.juriconnect.repository.MessageRepository;
import com.juriconnect.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class MessageService {
    
    @Autowired
    private MessageRepository messageRepository;
    
    @Autowired
    private LegalCaseRepository caseRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private SimpMessagingTemplate messagingTemplate;
    
    @Transactional
    public MessageDTO sendMessage(Long caseId, String content) {
        LegalCase legalCase = caseRepository.findById(caseId)
                .orElseThrow(() -> new RuntimeException("Caso não encontrado"));
        
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getPrincipal() == null) {
            throw new RuntimeException("Usuário não autenticado");
        }
        
        // Extrair o email do principal (que é o User que implementa UserDetails)
        User principalUser = (User) authentication.getPrincipal();
        String userEmail = principalUser.getEmail();
        
        // Buscar o usuário por email para garantir que temos o usuário correto do banco
        // Isso evita problemas com objetos desatualizados ou compartilhados do SecurityContext
        User currentUser = userRepository.findByEmail(userEmail.toLowerCase().trim())
                .orElseThrow(() -> new RuntimeException("Usuário não encontrado no banco de dados com email: " + userEmail));
        
        // Validação adicional: verificar se o usuário foi carregado corretamente
        if (currentUser.getId() == null) {
            throw new RuntimeException("ID do usuário não encontrado");
        }
        
        System.out.println("=== ENVIANDO MENSAGEM ===");
        System.out.println("Thread: " + Thread.currentThread().getName());
        System.out.println("Case ID: " + caseId);
        System.out.println("Principal User Email: " + userEmail);
        System.out.println("Principal User ID (do SecurityContext): " + principalUser.getId());
        System.out.println("Current User ID (do banco): " + currentUser.getId());
        System.out.println("Current User Name: " + currentUser.getFullName());
        System.out.println("Current User Email: " + currentUser.getEmail());
        System.out.println("Current User Role: " + currentUser.getRole());
        System.out.println("Case Client ID: " + legalCase.getClient().getId());
        System.out.println("Case Lawyer ID: " + legalCase.getLawyer().getId());
        
        // Validação crítica: verificar se os IDs coincidem
        if (!principalUser.getId().equals(currentUser.getId())) {
            System.out.println("AVISO: Principal User ID diferente do Current User ID!");
            System.out.println("Usando Current User do banco de dados para garantir correção.");
        }
        
        if (!legalCase.getClient().getId().equals(currentUser.getId()) && 
            !legalCase.getLawyer().getId().equals(currentUser.getId())) {
            System.out.println("ERRO: Acesso negado - Usuário não é cliente nem advogado deste caso");
            throw new RuntimeException("Acesso negado");
        }
        
        Message message = new Message();
        message.setLegalCase(legalCase);
        message.setSender(currentUser); // Usar o usuário do banco, não do SecurityContext
        message.setContent(content);
        message.setRead(false);
        
        message = messageRepository.save(message);
        
        // Validação pós-salvamento: verificar se o sender foi salvo corretamente
        Message savedMessage = messageRepository.findById(message.getId())
                .orElseThrow(() -> new RuntimeException("Mensagem não encontrada após salvar"));
        
        if (!savedMessage.getSender().getId().equals(currentUser.getId())) {
            System.out.println("ERRO CRÍTICO: Sender salvo incorretamente!");
            System.out.println("Esperado: " + currentUser.getId() + " (" + currentUser.getFullName() + ")");
            System.out.println("Salvo: " + savedMessage.getSender().getId() + " (" + savedMessage.getSender().getFullName() + ")");
            throw new RuntimeException("Erro ao salvar o remetente da mensagem");
        }
        
        MessageDTO dto = convertToDTO(savedMessage);
        System.out.println("Mensagem salva e validada - Message ID: " + dto.getId() + ", Sender ID: " + dto.getSenderId() + ", Sender Name: " + dto.getSenderName());
        System.out.println("=========================");
        
        // Enviar via WebSocket
        messagingTemplate.convertAndSend("/topic/case/" + caseId + "/messages", dto);
        
        return dto;
    }
    
    public List<MessageDTO> getCaseMessages(Long caseId) {
        LegalCase legalCase = caseRepository.findById(caseId)
                .orElseThrow(() -> new RuntimeException("Caso não encontrado"));
        
        User currentUser = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!legalCase.getClient().getId().equals(currentUser.getId()) && 
            !legalCase.getLawyer().getId().equals(currentUser.getId())) {
            throw new RuntimeException("Acesso negado");
        }
        
        return messageRepository.findByLegalCaseOrderBySentAtAsc(legalCase).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
    
    @Transactional
    public void markAsRead(Long messageId) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Mensagem não encontrada"));
        message.setRead(true);
        messageRepository.save(message);
    }
    
    private MessageDTO convertToDTO(Message message) {
        MessageDTO dto = new MessageDTO();
        dto.setId(message.getId());
        Long senderId = message.getSender().getId();
        dto.setSenderId(senderId);
        dto.setSenderName(message.getSender().getFullName());
        dto.setSenderRole(message.getSender().getRole().name());
        dto.setContent(message.getContent());
        dto.setSentAt(message.getSentAt());
        dto.setRead(message.getRead());
        System.out.println("Convertendo para DTO - Sender ID: " + senderId + ", Sender Name: " + dto.getSenderName());
        return dto;
    }
}

