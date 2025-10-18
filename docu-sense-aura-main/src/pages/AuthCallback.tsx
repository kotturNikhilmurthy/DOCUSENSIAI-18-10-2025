import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { Loader2 } from 'lucide-react';

const AuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Get token and user info from URL params
        const token = searchParams.get('token');
        const error = searchParams.get('error');
        const name = searchParams.get('name');
        const email = searchParams.get('email');
        const picture = searchParams.get('picture');

        if (error) {
          // Handle error
          let errorMessage = 'Authentication failed';
          if (error === 'auth_failed') errorMessage = 'Google authentication failed';
          else if (error === 'no_user') errorMessage = 'Could not retrieve user information';
          else if (error === 'server_error') errorMessage = 'Server error occurred';
          
          toast.error(errorMessage);
          navigate('/login');
          return;
        }

        if (!token) {
          toast.error('No authentication token received');
          navigate('/login');
          return;
        }

        // Store auth token
        localStorage.setItem('auth_token', token);

        // Store user info if available
        if (name) localStorage.setItem('user_name', decodeURIComponent(name));
        if (email) localStorage.setItem('user_email', decodeURIComponent(email));
        if (picture) localStorage.setItem('user_picture', decodeURIComponent(picture));

        toast.success(`Welcome back${name ? ', ' + decodeURIComponent(name) : ''}!`);
        
        // Redirect to dashboard
        navigate('/dashboard');
      } catch (error) {
        console.error('Callback error:', error);
        toast.error('Authentication failed');
        navigate('/login');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/5">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
        <h2 className="text-2xl font-semibold mb-2">Completing sign in...</h2>
        <p className="text-muted-foreground">Please wait while we log you in</p>
      </div>
    </div>
  );
};

export default AuthCallback;
