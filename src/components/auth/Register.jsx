import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Input } from '../ui/Input';

export default function Register() {
    const { t } = useTranslation();
    const { register, login } = useAuth();
    const navigate = useNavigate();
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await register(fullName, email, password);
            await login(email, password);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to register');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto py-12">
            <div className="card-gradient space-y-6">
                <div className="text-center space-y-1">
                    <span className="badge-glow-blue text-xs mb-2">{t('auth_student_reg', 'Student Registration')}</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display">{t('auth_signup_title', 'Create Your Account')}</h2>
                    <p className="text-xs text-[#D8D7D2]/70">{t('auth_signup_desc', 'Unlock full access to AI recommendations and roadmaps.')}</p>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label={t('auth_fullname', 'Full Name')}
                        id="fullName"
                        type="text"
                        required
                        placeholder="John Doe"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                    />
                    <Input
                        label={t('auth_email', 'Email Address')}
                        id="email"
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                    <Input
                        label={t('auth_password', 'Password')}
                        id="password"
                        type="password"
                        required
                        placeholder={t('auth_pw_min', 'Minimum 8 characters')}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        error={password && password.length < 8 ? t('auth_pw_min_err', 'Password must be at least 8 characters') : ""}
                    />
                    <button type="submit" disabled={isLoading} className="btn w-full py-3 mt-2">
                        {isLoading ? t('processing', 'Processing...') : t('auth_signup_btn', 'Create Free Account →')}
                    </button>
                </form>

                <p className="text-center text-xs text-[#D8D7D2]/70">
                    {t('auth_has_account', 'Already have an account?')}{' '}
                    <Link to="/login" className="text-[#D8D7D2] font-bold hover:underline">
                        {t('nav_signin', 'Sign In')}
                    </Link>
                </p>
            </div>
        </div>
    );
}
