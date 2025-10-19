import { useState } from 'react';
import { useRouter } from 'next/router';
import { useAuth } from '@/contexts/AuthContext';
import Login from '@/components/Login';
import Register from '@/components/Register';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = (user: any, token: string) => {
    login(user, token);
    router.push('/');
  };

  const handleRegister = (user: any, token: string) => {
    login(user, token);
    router.push('/');
  };

  return (
    <div>
      {isLogin ? (
        <Login 
          onLogin={handleLogin} 
          onSwitchToRegister={() => setIsLogin(false)} 
        />
      ) : (
        <Register 
          onRegister={handleRegister} 
          onSwitchToLogin={() => setIsLogin(true)} 
        />
      )}
    </div>
  );
}
