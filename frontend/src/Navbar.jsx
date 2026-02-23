import React from 'react';
import { useAuth } from './AuthContext';
import { LogOut, Landmark } from 'lucide-react';

const Navbar = () => {
    const { user, logout } = useAuth();

    return (
        <nav style={{
            background: 'rgba(15, 23, 42, 0.8)',
            backdropFilter: 'blur(8px)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            padding: '1rem 2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            position: 'sticky',
            top: 0,
            zIndex: 100
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ background: '#38bdf8', p: '0.5rem', borderRadius: '8px', padding: '0.4rem' }}>
                    <Landmark color="#0f172a" size={20} />
                </div>
                <h1 style={{ fontSize: '1.25rem', fontWeight: 'bold', letterSpacing: '1px' }}>KOD <span style={{ color: '#38bdf8' }}>BANK</span></h1>
            </div>

            {user && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontSize: '0.875rem', fontWeight: '500' }}>{user.name}</p>
                        <p style={{ fontSize: '0.75rem', color: '#94a3b8' }}>ID: {user.id}</p>
                    </div>
                    <button
                        onClick={logout}
                        style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                        className="hover-bright"
                    >
                        <LogOut size={18} />
                    </button>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
