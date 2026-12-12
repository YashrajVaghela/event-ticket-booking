import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../api/client';
import AuthCard from '../components/AuthCard';
import { inputClass, buttonClass } from '../components/ui';
import { ErrorMessage } from '../components/Status';
import PasswordInput from '../components/PasswordInput';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(name, email, password); // register, then log in
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  return (
    <AuthCard title="Create an account" subtitle="Sign up to start booking events.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <ErrorMessage message={error} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">Name</span>
          <input required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">Email</span>
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-slate-300">Password</span>
          <PasswordInput minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit" disabled={loading} className={buttonClass + ' w-full py-3'}>
          {loading ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-pink-400 hover:underline">Log in</Link>
      </p>
    </AuthCard>
  );
}
