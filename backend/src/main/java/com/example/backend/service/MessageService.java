package com.example.backend.service;

import com.example.backend.entity.Message;
import com.example.backend.entity.ReservationStatus;
import com.example.backend.entity.User;
import com.example.backend.repository.MessageRepository;
import com.example.backend.repository.ReservationRepository;
import com.example.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

        private final MessageRepository messageRepository;
        private final UserRepository userRepository;
        private final ReservationRepository reservationRepository; // To check if they can chat

        @Transactional
        public Message sendMessage(Long receiverId, String content) {
                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                User sender = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

                User receiver = userRepository.findById(receiverId)
                                .orElseThrow(() -> new RuntimeException("Destinataire non trouvé"));

                // Verify if they are allowed to chat:
                // There must be a CONFIRMED reservation involving both users
                boolean hasConfirmedReservation = reservationRepository.findAll().stream()
                                .anyMatch(r -> r.getStatus() == ReservationStatus.CONFIRMED
                                                && ((r.getPassenger().equals(sender)
                                                                && r.getTrip().getDriver().equals(receiver)) || // Sender
                                                                                                                // implies
                                                                                                                // Passenger
                                                                (r.getTrip().getDriver().equals(sender)
                                                                                && r.getPassenger().equals(receiver)) // Sender
                                                                                                                      // implies
                                                                                                                      // Driver
                                                ));

                if (!hasConfirmedReservation) {
                        throw new RuntimeException(
                                        "Vous ne pouvez discuter qu'avec une personne ayant une réservation confirmée.");
                }

                Message message = Message.builder()
                                .sender(sender)
                                .receiver(receiver)
                                .content(content)
                                .isRead(false)
                                .build();

                return messageRepository.save(message);
        }

        public List<Message> getConversation(Long otherUserId) {
                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                User currentUser = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

                return messageRepository.findConversation(currentUser.getId(), otherUserId);
        }

        @Transactional
        public void markAsRead(Long otherUserId) {
                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                User currentUser = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

                List<Message> conversation = messageRepository.findConversation(currentUser.getId(), otherUserId);
                conversation.stream()
                                .filter(m -> m.getReceiver().equals(currentUser) && !m.isRead())
                                .forEach(m -> m.setRead(true));

                messageRepository.saveAll(conversation);
        }

        public long getUnreadCount(Long otherUserId) {
                String email = ((UserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal())
                                .getUsername();
                User currentUser = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé"));

                return messageRepository.countUnreadMessages(currentUser.getId(), otherUserId);
        }
}
