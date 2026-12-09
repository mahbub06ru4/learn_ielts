import { Link } from 'react-router-dom';
import { useStore } from '@/lib/store';
export default function NotFound() { const { t } = useStore(); return <div className="card mx-auto max-w-lg space-y-3 text-center"><h1 className="text-3xl">404</h1><p className="font-semibold">{t('This page does not exist.', 'এই পাতাটি নেই।')}</p><Link to="/" className="btn btn-primary">{t('Back to home', 'হোমে ফিরে যাও')}</Link></div>; }
