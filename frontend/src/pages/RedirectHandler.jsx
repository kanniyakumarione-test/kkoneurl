import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getBackendRootUrl } from '../api';

const RedirectHandler = () => {
  const { code } = useParams();
  const [error, setError] = useState(false);

  useEffect(() => {
    const handleRedirect = () => {
      if (!code) {
        setError(true);
        return;
      }

      // Guard against @username paths accidentally flowing into short-link redirects.
      if (code.startsWith('@')) {
        window.location.replace(`/@/${code.substring(1)}`);
        return;
      }

      const backendRoot = getBackendRootUrl();
      if (!backendRoot || backendRoot === window.location.origin) {
        setError(true);
        return;
      }
      window.location.replace(`${backendRoot}/${code}${window.location.search}`);
    };
    handleRedirect();
  }, [code]);

  if (error) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center text-white">
        <div className="text-center">
          <h1 className="text-4xl font-black mb-4">404</h1>
          <p className="text-white/40">Link not found or has been removed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-purple border-t-transparent rounded-full animate-spin" />
        <p className="text-purple-light font-bold text-sm tracking-widest uppercase">Redirecting...</p>
      </div>
    </div>
  );
};

export default RedirectHandler;
