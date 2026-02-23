import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

axios.defaults.withCredentials = true;

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const checkAuth = async () => {
        try {
            const res = await axios.get('/api/balance');
            setUser({ id: res.data.customer_id, name: res.data.customer_name });
        } catch (err) {
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const login = async (customer_id, password) => {
        const res = await axios.post('/api/login', { customer_id, password });
        setUser(res.data.user);
        return res.data;
    };

    const register = async (customer_id, customer_name, email_id, password) => {
        const res = await axios.post('/api/register', { customer_id, customer_name, email_id, password });
        return res.data;
    };

    const logout = async () => {
        await axios.post('/api/logout');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
