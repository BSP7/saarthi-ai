import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../services/apiClient';
import { Input } from './ui/Input';
import { Button } from './ui/Button';

export default function Profile() {
    const { user, logout } = useAuth();
    const [profile, setProfile] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await apiClient.get('/v1/profile/me');
                setProfile(response.data);
                setFormData({
                    full_name: response.data.full_name,
                    ...response.data.profile
                });
            } catch (err) {
                console.error("Failed to fetch profile", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchProfile();
    }, []);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSave = async () => {
        try {
            const response = await apiClient.put('/v1/profile/me', formData);
            setProfile(response.data);
            setIsEditing(false);
        } catch (err) {
            console.error("Failed to save profile", err);
        }
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-28 space-y-4">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-slate-300 text-sm font-medium">Loading your profile...</div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto py-8">
            <div className="card-gradient space-y-6">
                <div className="flex justify-between items-center border-b border-slate-800 pb-4">
                    <div>
                        <span className="badge-glow-blue text-xs mb-1">User Account</span>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-white font-display">Student Profile</h1>
                    </div>
                    <button 
                        onClick={logout}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold rounded-xl transition-colors"
                    >
                        Sign Out
                    </button>
                </div>
                
                {profile && (
                    <div className="space-y-6">
                        <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                            <label className="label">Account Email</label>
                            <p className="text-slate-200 font-semibold text-sm">{profile.email}</p>
                        </div>
                        
                        {!isEditing ? (
                            <div className="space-y-4">
                                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                                    <label className="label">Full Name</label>
                                    <p className="text-slate-200 font-semibold text-sm">{profile.full_name}</p>
                                </div>
                                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                                    <label className="label">Primary Career Interest</label>
                                    <p className="text-slate-200 font-semibold text-sm">{profile.profile?.career_interest || 'Not specified'}</p>
                                </div>
                                <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
                                    <label className="label">Bio & Aspirations</label>
                                    <p className="text-slate-200 text-sm leading-relaxed">{profile.profile?.bio || 'No bio added yet.'}</p>
                                </div>
                                <div className="pt-2">
                                    <button className="btn py-2.5 px-6 text-xs" onClick={() => setIsEditing(true)}>
                                        ✏️ Edit Profile
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <Input label="Full Name" id="full_name" value={formData.full_name || ''} onChange={handleChange} />
                                <Input label="Primary Career Interest" id="career_interest" value={formData.career_interest || ''} onChange={handleChange} placeholder="e.g. Cybersecurity, AI, Data Science" />
                                <div className="mb-4">
                                    <label htmlFor="bio" className="label">Bio & Career Goals</label>
                                    <textarea id="bio" rows="4" className="input" value={formData.bio || ''} onChange={handleChange} placeholder="Tell us about your learning background and career goals..."></textarea>
                                </div>
                                <div className="flex gap-3 pt-2">
                                    <button className="btn py-2.5 px-6 text-xs" onClick={handleSave}>
                                        Save Changes
                                    </button>
                                    <button className="btn-secondary py-2.5 px-5 text-xs" onClick={() => setIsEditing(false)}>
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
