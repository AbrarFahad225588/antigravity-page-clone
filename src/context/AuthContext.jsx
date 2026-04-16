import React, { createContext, useState, useContext, useEffect } from 'react';
import axiosInstance from '../utils/axios';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [profile, setProfile] = useState(null);

    useEffect(() => {
        const token = localStorage.getItem('access_token');
        if (token) {
            fetchProfile();
        } else {
            setLoading(false);
        }
    }, []);

    // Fetch the logged-in user's profile from api/profile/
    // The backend returns a list; we grab the first item (the authenticated user's profile).
    const fetchProfile = async () => {
        try {
            const response = await axiosInstance.get('profile/');
            // api/profile/ returns a list – grab the first (current user's) profile
            const profileData = Array.isArray(response.data)
                ? response.data[0]
                : response.data;
            setProfile(profileData);
            // Derive a minimal "user" object from the profile so Navbar etc. still work
            setUser({
                id: profileData?.user,
                username: profileData?.full_name || 'User',
                email: profileData?.email || '',
            });
        } catch (error) {
            console.error('Error fetching profile:', error);
            logout();
        } finally {
            setLoading(false);
        }
    };

    const login = async (email, password) => {
        try {
            const response = await axiosInstance.post('token/', { email, password });
            localStorage.setItem('access_token', response.data.access);
            localStorage.setItem('refresh_token', response.data.refresh);
            await fetchProfile();
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.detail || 'Login failed',
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await axiosInstance.post('register/', userData);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data || 'Registration failed',
            };
        }
    };

    // Update profile via PATCH api/profile/<pk>/
    const updateProfile = async (formData) => {
        if (!profile?.id) return { success: false, error: 'No profile ID found' };
        try {
            const response = await axiosInstance.patch(
                `profile/${profile.id}/`,
                formData,
                { headers: { 'Content-Type': 'multipart/form-data' } }
            );
            setProfile(response.data);
            return { success: true, data: response.data };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data || 'Update failed',
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        setProfile(null);
    };

    const value = {
        user,
        profile,
        login,
        register,
        logout,
        updateProfile,
        loading,
        refreshProfile: fetchProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};