import { Helmet } from 'react-helmet-async';
import { NotificationSettings } from '@/components/NotificationSettings';

export default function NotificationSettingsPage() {
  return (
    <>
      <Helmet>
        <title>Bildirim Ayarları - FinancialCalcPro</title>
        <meta name="description" content="Push bildirim tercihlerinizi yönetin." />
      </Helmet>
      <div className="max-w-2xl mx-auto py-8 px-4">
        <h1 className="text-2xl font-bold text-slate-900 mb-6">Bildirim Ayarları</h1>
        <NotificationSettings />
      </div>
    </>
  );
}
