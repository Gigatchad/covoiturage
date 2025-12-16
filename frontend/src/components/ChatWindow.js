'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';

export default function ChatWindow({ otherUser, onClose }) {
    const { authFetch, user } = useAuth();
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const fetchMessages = async () => {
        try {
            // Mark as read immediately when fetching
            await authFetch(`http://localhost:8080/api/messages/read/${otherUser.id}`, { method: 'PUT' });

            const res = await authFetch(`http://localhost:8080/api/messages/${otherUser.id}`);
            if (res.ok) {
                const data = await res.json();
                setMessages(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMessages();
        // Poll for new messages every 3 seconds
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, [otherUser.id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Force focus on mount
    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, []);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const res = await authFetch('http://localhost:8080/api/messages', {
                method: 'POST',
                body: JSON.stringify({
                    receiverId: otherUser.id,
                    content: newMessage
                })
            });

            if (res.ok) {
                const sentMsg = await res.json();
                setMessages([...messages, sentMsg]);
                setNewMessage('');
                // Keep focus after sending
                setTimeout(() => inputRef.current?.focus(), 10);
            }
        } catch (err) {
            alert("Erreur lors de l'envoi");
        }
    };

    return (
        <div style={{
            position: 'fixed',
            bottom: '20px',
            right: '20px',
            width: '350px',
            height: '500px',
            background: 'white',
            boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
            borderRadius: '12px',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 99999, // Super high z-index
            overflow: 'hidden',
            border: '1px solid #e5e7eb'
        }}>
            {/* Header */}
            <div style={{
                padding: '15px',
                background: '#3b82f6',
                color: 'white',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {otherUser.firstName[0]}
                    </div>
                    <strong>{otherUser.firstName} {otherUser.lastName}</strong>
                </div>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1 }}>×</button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, padding: '15px', overflowY: 'auto', background: '#f9fafb', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {loading && <div style={{ textAlign: 'center', color: '#9ca3af' }}>Chargement...</div>}

                {!loading && messages.length === 0 && (
                    <div style={{ textAlign: 'center', color: '#9ca3af', marginTop: 'auto', marginBottom: 'auto' }}>
                        Démarrez la conversation ! 👋
                    </div>
                )}

                {messages.map((msg) => {
                    const isMe = msg.sender.id === user.id;
                    return (
                        <div key={msg.id} style={{
                            alignSelf: isMe ? 'flex-end' : 'flex-start',
                            maxWidth: '85%',
                        }}>
                            <div style={{
                                padding: '8px 12px',
                                borderRadius: '12px',
                                // Blue for me, White for others
                                background: isMe ? '#3b82f6' : 'white',
                                color: isMe ? 'white' : '#1f2937',
                                border: isMe ? 'none' : '1px solid #e5e7eb',
                                boxShadow: isMe ? '0 2px 4px rgba(59, 130, 246, 0.2)' : '0 1px 2px rgba(0,0,0,0.05)',
                                borderBottomRightRadius: isMe ? '2px' : '12px',
                                borderBottomLeftRadius: isMe ? '12px' : '2px',
                            }}>
                                {msg.content}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: '#9ca3af', marginTop: '4px', textAlign: isMe ? 'right' : 'left' }}>
                                {new Date(msg.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} style={{
                padding: '15px',
                background: 'white',
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                gap: '10px',
                position: 'relative' // Ensure stacking context
            }}>
                <input
                    ref={inputRef}
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Écrivez un message..."
                    autoFocus
                    autoComplete="off"
                    style={{
                        flex: 1,
                        padding: '10px 15px',
                        borderRadius: '20px',
                        border: '1px solid #d1d5db',
                        outline: 'none',
                        color: 'black',
                        background: 'white',
                        fontSize: '0.95rem'
                    }}
                />
                <button type="submit" disabled={!newMessage.trim()} style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '50%',
                    width: '40px',
                    height: '40px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    opacity: newMessage.trim() ? 1 : 0.5,
                    transition: 'opacity 0.2s'
                }}>
                    <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                    </svg>
                </button>
            </form>
        </div>
    );
}
