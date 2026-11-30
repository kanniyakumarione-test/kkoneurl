import { Link, useSearchParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { AlertTriangle, Clock, ShieldAlert, ArrowLeft } from 'lucide-react';
import BrandMark from '../components/BrandMark';

const NotFound = () => {
  const [searchParams] = useSearchParams();
  const errorType = searchParams.get('error');

  const config =
    errorType === 'expired'
      ? {
          icon: <Clock size={28} className="text-orange" />,
          badge: 'Link Expired',
          title: 'This short link has expired',
          desc: 'The creator scheduled this link to stop redirecting after its expiration date.',
        }
      : errorType === 'limit'
      ? {
          icon: <ShieldAlert size={28} className="text-pink" />,
          badge: 'Click Limit Reached',
          title: 'Maximum clicks reached',
          desc: 'This promotional link has reached its maximum click cap and is no longer active.',
        }
      : errorType === 'scheduled'
      ? {
          icon: <Clock size={28} className="text-cyan" />,
          badge: 'Scheduled Launch',
          title: 'This link is not live yet',
          desc: 'The creator scheduled this link to activate at a later date. Please check back soon.',
        }
      : {
          icon: <AlertTriangle size={28} className="text-purple-light" />,
          badge: '404 • Not Found',
          title: 'Link not found',
          desc: 'This short link does not exist, has been paused, or was removed by its owner.',
        };

  return (
    <div className="min-h-screen bg-bg-primary text-[#f4f4f6] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <Helmet>
        <title>{config.title} | KKOneURL</title>
        <meta name="robots" content="noindex, nofollow" />
      </Helmet>

      <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-purple/10 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-md relative z-10 text-center space-y-6">
        <Link to="/" className="inline-flex items-center gap-2.5 mx-auto">
          <BrandMark size={36} />
          <span className="font-display text-xl font-extrabold text-white">
            kkone<span className="text-purple-light">url</span>
          </span>
        </Link>

        <div className="card !p-8 space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto">
            {config.icon}
          </div>
          <span className="badge bg-white/[0.05] border border-white/[0.08] text-white/60 text-[11px]">
            {config.badge}
          </span>
          <h1 className="text-2xl font-extrabold text-white">{config.title}</h1>
          <p className="text-sm text-white/50 leading-relaxed">{config.desc}</p>
          <Link to="/" className="btn btn-primary w-full !py-3 !rounded-xl text-xs">
            <ArrowLeft size={14} /> Back to KKOneURL
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;

