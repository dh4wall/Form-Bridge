import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

export default function AuthSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (token) {
      localStorage.setItem('token', token);
      setTimeout(() => navigate('/dashboard'), 1000);
    } else {
      navigate('/');
    }
  }, [navigate, searchParams]);

  return (
    <div className="h-screen flex items-center justify-center bg-background text-foreground">
      <div className="text-center">
        <div className="text-2xl font-semibold text-foreground mb-2">Authentication Successful!</div>
        <div className="text-muted-foreground">Redirecting to dashboard...</div>
      </div>
    </div>
  );
}