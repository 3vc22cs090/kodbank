import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { Wallet, Send, RefreshCw, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const [account, setAccount] = useState(null);
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [msg, setMsg] = useState('');
    const [password, setPassword] = useState('');
    const [isTransferring, setIsTransferring] = useState(false);
    const [isRevealing, setIsRevealing] = useState(false);
    const { user } = useAuth();
    const navigate = useNavigate();

    const fetchSecureBalance = async (e) => {
        if (e) e.preventDefault();
        try {
            const res = await axios.post('/api/secure-balance', { password });
            setAccount(res.data);
            setPassword('');
        } catch (err) {
            alert(err.response?.data?.message || 'Invalid password');
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setIsTransferring(true);
        setMsg('');
        try {
            await axios.post('/api/transfer', {
                recipient_id: recipient,
                amount: parseFloat(amount)
            });
            setMsg('Transfer successful!');
            setRecipient('');
            setAmount('');
            // If balance is already revealed, refresh it
            if (account) fetchSecureBalance();
        } catch (err) {
            setMsg(err.response?.data?.message || 'Transfer failed');
        } finally {
            setIsTransferring(false);
        }
    };

    return (
        <div className="container">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1rem' }}>
                {/* Balance & Security Card */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ background: '#38bdf822', padding: '0.75rem', borderRadius: '12px' }}>
                            <Wallet color="#38bdf8" />
                        </div>
                        <h3 style={{ fontSize: '1.25rem' }}>Account Balance</h3>
                    </div>

                    {!account ? (
                        <div>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                                For security, please enter your password to view your balance and transaction history.
                            </p>
                            <form onSubmit={fetchSecureBalance}>
                                <input
                                    type="password"
                                    className="input-field"
                                    placeholder="Enter your password"
                                    style={{ marginBottom: '1rem' }}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                                <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                                    Reveal Balance
                                </button>
                            </form>
                        </div>
                    ) : (
                        <div style={{ animation: 'fadeIn 0.5s ease' }}>
                            <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Available Funds</p>
                            <h1 style={{ fontSize: '3rem', fontWeight: 'bold', margin: '0.5rem 0' }}>
                                ${account.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                            </h1>
                            <button className="btn-primary" onClick={() => setAccount(null)} style={{ background: 'rgba(255,255,255,0.1)', color: 'white' }}>
                                Hide Balance
                            </button>
                        </div>
                    )}
                </div>

                {/* Transfer Card */}
                <div className="glass-card" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
                        <div style={{ background: '#10b98122', padding: '0.75rem', borderRadius: '12px' }}>
                            <Send color="#10b981" />
                        </div>
                        <h3 style={{ fontSize: '1.25rem' }}>Transfer Money</h3>
                    </div>
                    <form onSubmit={handleTransfer}>
                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Recipient ID</label>
                            <input
                                type="text"
                                className="input-field"
                                placeholder="Enter Customer ID"
                                value={recipient}
                                onChange={(e) => setRecipient(e.target.value)}
                                required
                            />
                        </div>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>Amount ($)</label>
                            <input
                                type="number"
                                className="input-field"
                                placeholder="0.00"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                required
                            />
                        </div>
                        {msg && <p style={{ color: msg.includes('success') ? '#10b981' : '#f43f5e', marginBottom: '1rem' }}>{msg}</p>}
                        <button type="submit" className="btn-primary" style={{ width: '100%', background: '#10b981', color: 'white' }} disabled={isTransferring}>
                            {isTransferring ? 'Processing...' : 'Send Money'}
                        </button>
                    </form>
                </div>

                {/* Kiran AI Assistance Card */}
                <div className="glass-card" style={{
                    padding: '2rem',
                    gridColumn: 'span 2',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    background: 'linear-gradient(135deg, rgba(16, 163, 127, 0.1), rgba(0, 0, 0, 0.4))'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                        <div style={{ background: '#10a37f22', padding: '1rem', borderRadius: '16px' }}>
                            <Bot color="#10a37f" size={32} />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Kiran AI Assistance</h3>
                            <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>Get instant help with your banking queries and platform navigation.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/kiran-ai')}
                        className="btn-primary"
                        style={{
                            background: '#10a37f',
                            padding: '1rem 2rem',
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            boxShadow: '0 4px 14px rgba(16, 163, 127, 0.4)'
                        }}
                    >
                        Launch Kiran AI
                    </button>
                </div>
            </div>

            {/* Transaction History Section */}
            {account && account.history && (
                <div className="glass-card" style={{ marginTop: '2rem', padding: '2rem' }}>
                    <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Transaction History</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid var(--glass-border)', color: '#94a3b8', fontSize: '0.9rem' }}>
                                    <th style={{ padding: '1rem' }}>Type</th>
                                    <th style={{ padding: '1rem' }}>Entity</th>
                                    <th style={{ padding: '1rem' }}>ID</th>
                                    <th style={{ padding: '1rem' }}>Amount</th>
                                    <th style={{ padding: '1rem' }}>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {account.history.map((tx) => {
                                    const isDebit = tx.sender_id === user.id;
                                    return (
                                        <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.95rem' }}>
                                            <td style={{ padding: '1rem' }}>
                                                <span style={{
                                                    color: isDebit ? '#f43f5e' : '#10b981',
                                                    background: isDebit ? '#f43f5e11' : '#10b98111',
                                                    padding: '0.2rem 0.6rem',
                                                    borderRadius: '4px',
                                                    fontSize: '0.8rem',
                                                    fontWeight: 'bold'
                                                }}>
                                                    {isDebit ? 'DEBIT' : 'CREDIT'}
                                                </span>
                                            </td>
                                            <td style={{ padding: '1rem' }}>{isDebit ? tx.recipient_name : tx.sender_name}</td>
                                            <td style={{ padding: '1rem', color: '#64748b' }}>{isDebit ? tx.recipient_id : tx.sender_id}</td>
                                            <td style={{ padding: '1rem', fontWeight: 'bold' }}>
                                                {isDebit ? '-' : '+'}${tx.amount.toFixed(2)}
                                            </td>
                                            <td style={{ padding: '1rem', color: '#64748b', fontSize: '0.85rem' }}>
                                                {new Date(tx.timestamp).toLocaleString()}
                                            </td>
                                        </tr>
                                    );
                                })}
                                {account.history.length === 0 && (
                                    <tr>
                                        <td colSpan="5" style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>No transactions found.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
