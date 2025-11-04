package com.juriconnect.controller;

import com.juriconnect.dto.MessageDTO;
import com.juriconnect.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "http://localhost:3000")
public class MessageController {

    @Autowired
    private MessageService messageService;

    @GetMapping("/case/{caseId}")
    public ResponseEntity<List<MessageDTO>> getCaseMessages(@PathVariable Long caseId) {
        try {
            List<MessageDTO> messages = messageService.getCaseMessages(caseId);
            return ResponseEntity.ok(messages);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PostMapping(value = "/case/{caseId}", consumes = MediaType.TEXT_PLAIN_VALUE)
    public ResponseEntity<MessageDTO> sendMessage(@PathVariable Long caseId, @RequestBody String content) {
        try {
            if (content == null || content.trim().isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            MessageDTO messageDTO = messageService.sendMessage(caseId, content);
            return ResponseEntity.ok(messageDTO);
        } catch (RuntimeException ex) {
            return ResponseEntity.badRequest().build();
        }
    }
}


