import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { FormField } from '../components/FormField';
import { Alert } from '../components/Alert';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 px-4">
      <div className="max-w-md w-full">
        <Card>
          <div className="p-8">
            <h1 className="text-3xl font-bold text-primary-600 text-center mb-2">
              Core.AI
            </h1>
            <p className="text-neutral-500 text-center mb-8">
              Learning &amp; Qualification Compliance Assistant
            </p>

            {error && (
              <Alert variant="error" className="mb-4">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <FormField
                label="Email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your email"
              />
              <FormField
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
              />
              <Button
                type="submit"
                variant="primary"
                loading={loading}
                className="w-full"
              >
                Sign In
              </Button>
            </form>

            <div className="mt-6 bg-neutral-100 rounded-lg p-4">
              <p className="text-sm font-medium text-neutral-700 mb-2">
                Demo Credentials
              </p>
              <div className="space-y-1 text-xs">
                <p>
                  <span className="font-mono">admin@core.ai / Admin123!</span>{' '}
                  <span className="text-neutral-500">(Admin)</span>
                </p>
                <p>
                  <span className="font-mono">qual@core.ai / Qual123!</span>{' '}
                  <span className="text-neutral-500">(Qualifications)</span>
                </p>
                <p>
                  <span className="font-mono">reviewer@core.ai / Review123!</span>{' '}
                  <span className="text-neutral-500">(Reviewer)</span>
                </p>
                <p>
                  <span className="font-mono">viewer@core.ai / View123!</span>{' '}
                  <span className="text-neutral-500">(Viewer)</span>
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
