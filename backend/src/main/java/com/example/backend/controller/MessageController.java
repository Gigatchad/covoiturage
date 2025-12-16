package com.example.backend.controller;

import com.example.backend.entity.Message;
import com.example.backend.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    public ResponseEntity<Message> sendMessage(@RequestBody Map<String, Object> payload) {
        Long receiverId = Long.valueOf(payload.get("receiverId").toString());
        String content = payload.get("content").toString();
        return ResponseEntity.ok(messageService.sendMessage(receiverId, content));
    }

    @GetMapping("/{otherUserId}")
    public ResponseEntity<List<Message>> getConversation(@PathVariable Long otherUserId) {
        return ResponseEntity.ok(messageService.getConversation(otherUserId));
    }

    @PutMapping("/read/{otherUserId}")
    public ResponseEntity<Void> markAsRead(@PathVariable Long otherUserId) {
        messageService.markAsRead(otherUserId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/unread/{otherUserId}")
    public ResponseEntity<Long> getUnreadCount(@PathVariable Long otherUserId) {
        return ResponseEntity.ok(messageService.getUnreadCount(otherUserId));
    }
}
