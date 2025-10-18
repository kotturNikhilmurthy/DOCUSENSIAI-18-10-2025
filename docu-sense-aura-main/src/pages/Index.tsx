import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Index = () => {
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect to login if not authenticated
    const token = localStorage.getItem('auth_token');
    if (token) {
      navigate('/dashboard');
    } else {
      navigate('/');
    }
  }, [navigate]);

  return null;
};

export default Index;
