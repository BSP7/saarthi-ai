import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate, useLocation, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Input } from '../ui/Input';

export default function Login() {
    const { t } = useTranslation();
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const sessionExpired = searchParams.get('expired') === '1';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const redirectTo = location.state?.from?.pathname || '/dashboard';

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await login(email, password);
            navigate(redirectTo, { replace: true });
        } catch (err) {
            setError(err.response?.data?.detail || 'Failed to login');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="max-w-md mx-auto py-10">
            <div className="card-gradient space-y-6">
                {/* Auth Mode Switcher */}
                <div className="grid grid-cols-2 gap-1.5 bg-[#182B30]/90 p-1 rounded-xl border border-[#D8D7D2]/15 text-xs font-bold">
                    <div className="py-2 text-center rounded-lg bg-[#9E2E1E] text-[#D8D7D2] shadow-sm">
                        {t('nav_signin', 'Sign In')}
                    </div>
                    <Link to="/register" state={location.state} className="py-2 text-center rounded-lg text-[#D8D7D2]/70 hover:text-white transition-colors">
                        {t('auth_create_one_free', 'Create Account')}
                    </Link>
                </div>

                <div className="text-center space-y-1">
                    <span className="badge-glow-blue text-xs mb-2">{t('auth_welcome_back', 'Welcome Back')}</span>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display">{t('auth_signin_title', 'Sign In to Saarthi AI')}</h2>
                    <p className="text-xs text-[#D8D7D2]/70">{t('auth_signin_desc', 'Access your saved roadmaps and assessment history.')}</p>
                </div>

                {sessionExpired && !error && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs rounded-xl font-medium">
                        ⏳ {t('auth_session_expired', 'Your session has expired. Please sign in again to continue.')}
                    </div>
                )}

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 text-red-400 text-xs rounded-xl font-medium">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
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
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <button type="submit" disabled={isLoading} className="btn w-full py-3 mt-2">
                        {isLoading ? t('processing', 'Processing...') : t('auth_signin_btn', 'Sign In →')}
                    </button>
                </form>

                <div className="space-y-2 text-center text-xs text-[#D8D7D2]/70">
                    <p>
                        {t('auth_no_account', "Don't have an account?")}{' '}
                        <Link to="/register" state={location.state} className="text-[#D8D7D2] font-bold hover:underline">
                            {t('auth_create_one_free', 'Create One Free')}
                        </Link>
                    </p>
                    <p>
                        <Link to="/" className="text-[#D8D7D2]/60 hover:text-[#D8D7D2] underline">
                            {t('auth_continue_guest', 'Continue as Guest (Offline Mode)')}
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
