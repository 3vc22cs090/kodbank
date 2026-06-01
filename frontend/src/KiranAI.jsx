import React, { useState } from 'react';
import { Send, Plus, MessageSquare, History, User, Bot, Menu, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const KiranAI = () => {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([
        { role: 'bot', content: "Hello! I'm Kiran AI. How can I assist you today with your Kodbank account or development queries?" }
    ]);
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [aiUrl, setAiUrl] = useState('https://huggingface.co/spaces/Kiran143/kiran_ppai');
    const [showSettings, setShowSettings] = useState(false);
    const navigate = useNavigate();

    // Function to format URL to direct HF Space endpoint
    const formatAiUrl = (url) => {
        if (!url) return '';
        let formatted = url.trim();
        // If it's a UI URL, convert it: https://huggingface.co/spaces/user/space -> https://user-space.hf.space
        if (formatted.includes('huggingface.co/spaces/')) {
            const parts = formatted.split('huggingface.co/spaces/')[1].split('/');
            if (parts.length >= 2) {
                const user = parts[0];
                const space = parts[1].replace(/_/g, '-'); // HF subdomains use dashes
                return `https://${user.toLowerCase()}-${space.toLowerCase()}.hf.space`;
            }
        }
        return formatted;
    };

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userContent = input;
        const newUserMessage = { role: 'user', content: userContent };
        setMessages(prev => [...prev, newUserMessage]);
        setInput('');
        setIsLoading(true);

        try {
            // Using backend proxy to bypass CORS (dynamic URL for remote access)
            const backendUrl = '/api/ai-proxy';
            const response = await fetch(backendUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    targetUrl: formatAiUrl(aiUrl),
                    data: {
                        data: [userContent, null, "You are a friendly Chatbot.", 512, 0.7, 0.95]
                    }
                })
            });

            if (!response.ok) throw new Error('API server unreachable');

            const data = await response.json();
            const botReply = data.data?.[0] || data.result || data.message || "I received your message but couldn't parse the response.";

            setMessages(prev => [...prev, { role: 'bot', content: botReply }]);
        } catch (err) {
            console.error('Kiran AI Error:', err);
            setMessages(prev => [...prev, {
                role: 'bot',
                content: `I'm having trouble connecting to my neural core at ${aiUrl}. Please ensure the AI server is active and CORS is enabled. You can update the server URL in settings (top right).`
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chatgpt-container" style={{
            display: 'flex',
            height: 'calc(100vh - 64px)',
            background: '#050505',
            color: '#ececec',
            fontFamily: "'Inter', sans-serif"
        }}>
            {/* Sidebar */}
            {isSidebarOpen && (
                <div className="sidebar" style={{
                    width: '260px',
                    background: '#000000',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '0.5rem',
                    borderRight: '1px solid #202123'
                }}>
                    <button style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem',
                        padding: '12px',
                        border: '1px solid #4d4d4f',
                        borderRadius: '6px',
                        background: 'transparent',
                        color: 'white',
                        cursor: 'pointer',
                        marginBottom: '1rem',
                        transition: 'background 0.2s'
                    }} onMouseOver={(e) => e.target.style.background = '#202123'} onMouseOut={(e) => e.target.style.background = 'transparent'}>
                        <Plus size={16} />
                        <span>New chat</span>
                    </button>

                    <div className="history" style={{ flex: 1, overflowY: 'auto' }}>
                        <div style={{ padding: '0.5rem', fontSize: '0.75rem', color: '#8e8ea0', fontWeight: 'bold' }}>Yesterday</div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.75rem',
                            padding: '12px',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.875rem'
                        }} onMouseOver={(e) => e.target.style.background = '#202123'} onMouseOut={(e) => e.target.style.background = 'transparent'}>
                            <MessageSquare size={16} />
                            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>Banking Security Tips</span>
                        </div>
                    </div>

                    <div className="sidebar-footer" style={{ borderTop: '1px solid #202123', padding: '0.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '12px', borderRadius: '6px', cursor: 'pointer' }}>
                            <User size={16} />
                            <span>My Account</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Content */}
            <div className="main-content" style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative' }}>
                <header style={{
                    padding: '0.75rem 1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderBottom: '1px solid #202123'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} style={{ background: 'transparent', border: 'none', color: '#ececec', cursor: 'pointer' }}>
                            <Menu size={20} />
                        </button>
                    </div>
                    <div style={{ fontWeight: '600' }}>Kiran AI Assistance</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button onClick={() => setShowSettings(!showSettings)} style={{ background: 'transparent', border: 'none', color: '#ececec', cursor: 'pointer' }}>
                            <History size={20} />
                        </button>
                        <button onClick={() => navigate('/')} style={{ background: 'transparent', border: 'none', color: '#ececec', cursor: 'pointer' }}>
                            <X size={20} />
                        </button>
                    </div>
                </header>

                {/* Settings Panel */}
                {showSettings && (
                    <div style={{
                        position: 'absolute',
                        top: '60px',
                        right: '1rem',
                        zIndex: 100,
                        background: '#202123',
                        padding: '1.5rem',
                        borderRadius: '12px',
                        border: '1px solid #3e3f4b',
                        width: '300px',
                        boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                    }}>
                        <h4 style={{ marginBottom: '1rem' }}>AI Configuration</h4>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ fontSize: '0.75rem', color: '#8e8ea0', display: 'block', marginBottom: '0.5rem' }}>Server URL</label>
                            <input
                                type="text"
                                value={aiUrl}
                                onChange={(e) => setAiUrl(e.target.value)}
                                style={{
                                    width: '100%',
                                    background: '#050505',
                                    border: '1px solid #4d4d4f',
                                    color: 'white',
                                    padding: '0.5rem',
                                    borderRadius: '4px',
                                    fontSize: '0.875rem'
                                }}
                            />
                            <p style={{ fontSize: '0.7rem', color: '#8e8ea0', marginTop: '0.5rem' }}>
                                Use http://localhost:8501 for local or the URL of your Hugging Face Space.
                            </p>
                        </div>
                        <button onClick={() => setShowSettings(false)} className="btn-primary" style={{ width: '100%', padding: '0.5rem', fontSize: '0.875rem' }}>
                            Save & Close
                        </button>
                    </div>
                )}

                <div className="messages" style={{
                    flex: 1,
                    overflowY: 'auto',
                    padding: '2rem 15%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '1.5rem'
                }}>
                    {messages.map((msg, i) => (
                        <div key={i} style={{
                            display: 'flex',
                            gap: '1rem',
                            padding: '1.5rem',
                            borderRadius: '8px',
                            background: msg.role === 'bot' ? '#1a1a1b' : 'transparent',
                            maxWidth: '100%'
                        }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '4px',
                                background: msg.role === 'bot' ? '#10a37f' : '#ab68ff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                {msg.role === 'bot' ? <Bot size={18} color="white" /> : <User size={18} color="white" />}
                            </div>
                            <div style={{ lineHeight: '1.6', fontSize: '1rem' }}>
                                {msg.content}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div style={{
                            display: 'flex',
                            gap: '1rem',
                            padding: '1.5rem',
                            borderRadius: '8px',
                            background: '#1a1a1b',
                            maxWidth: '100%'
                        }}>
                            <div style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '4px',
                                background: '#10a37f',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <Bot size={18} color="white" />
                            </div>
                            <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                <div style={{ width: '8px', height: '8px', background: '#8e8ea0', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both' }}></div>
                                <div style={{ width: '8px', height: '8px', background: '#8e8ea0', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.16s' }}></div>
                                <div style={{ width: '8px', height: '8px', background: '#8e8ea0', borderRadius: '50%', animation: 'bounce 1.4s infinite ease-in-out both', animationDelay: '0.32s' }}></div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="input-area" style={{ padding: '2rem 15%', background: 'linear-gradient(to top, #050505 70%, transparent)' }}>
                    <form onSubmit={handleSend} style={{
                        display: 'flex',
                        alignItems: 'center',
                        background: '#202123',
                        borderRadius: '12px',
                        padding: '0.75rem 1rem',
                        boxShadow: '0 0 15px rgba(0,0,0,0.1)',
                        border: '1px solid #3e3f4b'
                    }}>
                        <textarea
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Message Kiran AI..."
                            disabled={isLoading}
                            style={{
                                flex: 1,
                                background: 'transparent',
                                border: 'none',
                                color: 'white',
                                outline: 'none',
                                resize: 'none',
                                fontSize: '1rem',
                                height: '24px',
                                opacity: isLoading ? 0.5 : 1
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault();
                                    handleSend(e);
                                }
                            }}
                        />
                        <button type="submit" disabled={!input.trim() || isLoading} style={{
                            background: (input.trim() && !isLoading) ? '#10a37f' : 'transparent',
                            border: 'none',
                            color: (input.trim() && !isLoading) ? 'white' : '#565869',
                            cursor: (input.trim() && !isLoading) ? 'pointer' : 'default',
                            borderRadius: '4px',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            transition: 'all 0.2s'
                        }}>
                            <Send size={18} />
                        </button>
                    </form>
                    <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#8e8ea0', marginTop: '0.75rem' }}>
                        Kiran AI uses an external model. Replies may take a moment.
                    </div>
                </div>
            </div>
            <style>{`
                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0); }
                    40% { transform: scale(1.0); }
                }
            `}</style>
        </div>
    );
};

export default KiranAI;
