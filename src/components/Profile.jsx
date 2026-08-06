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

    if (isLoading) return <div>Loading profile...</div>;

    return (
        <div className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Your Profile</h2>
                <Button className="w-auto bg-red-600 hover:bg-red-700" onClick={logout}>Logout</Button>
            </div>
            
            {profile && (
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email</label>
                        <p className="mt-1">{profile.email}</p>
                    </div>
                    
                    {!isEditing ? (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <p className="mt-1">{profile.full_name}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Career Interest</label>
                                <p className="mt-1">{profile.profile?.career_interest || 'Not set'}</p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Bio</label>
                                <p className="mt-1">{profile.profile?.bio || 'Not set'}</p>
                            </div>
                            <Button className="w-auto mt-4" onClick={() => setIsEditing(true)}>Edit Profile</Button>
                        </>
                    ) : (
                        <div className="space-y-4">
                            <Input label="Full Name" id="full_name" value={formData.full_name || ''} onChange={handleChange} />
                            <Input label="Career Interest" id="career_interest" value={formData.career_interest || ''} onChange={handleChange} />
                            <div className="mb-4">
                                <label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
                                <textarea id="bio" rows="4" className="w-full px-3 py-2 border border-gray-300 rounded-md" value={formData.bio || ''} onChange={handleChange}></textarea>
                            </div>
                            <div className="flex gap-2">
                                <Button className="w-auto" onClick={handleSave}>Save Changes</Button>
                                <Button className="w-auto bg-gray-500 hover:bg-gray-600" onClick={() => setIsEditing(false)}>Cancel</Button>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
