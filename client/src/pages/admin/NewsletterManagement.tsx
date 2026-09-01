import { useState, lazy, Suspense } from 'react';
import { Newspaper } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';

const NewsletterSubscribers = lazy(() =>
  import('./newsletter/NewsletterSubscribers').then((m) => ({ default: m.NewsletterSubscribers })),
);
const NewsletterCampaigns = lazy(() =>
  import('./newsletter/NewsletterCampaigns').then((m) => ({ default: m.NewsletterCampaigns })),
);
const NewsletterQueue = lazy(() =>
  import('./newsletter/NewsletterQueue').then((m) => ({ default: m.NewsletterQueue })),
);
const NewsletterTaxReminders = lazy(() =>
  import('./newsletter/NewsletterTaxReminders').then((m) => ({
    default: m.NewsletterTaxReminders,
  })),
);

function TabFallback() {
  return (
    <div className="space-y-3 mt-6">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse" />
      ))}
    </div>
  );
}

export default function NewsletterManagement() {
  const [activeTab, setActiveTab] = useState('subscribers');

  return (
    <div className="space-y-6">
      <AdminPageHeader
        icon={Newspaper}
        title="Bülten Yönetimi"
        description="E-posta aboneleri, kampanyalar ve vergi hatırlatıcıları"
        theme="cyan"
      />
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="subscribers">Aboneler</TabsTrigger>
          <TabsTrigger value="campaigns">Kampanyalar</TabsTrigger>
          <TabsTrigger value="queue">E-posta Kuyruğu</TabsTrigger>
          <TabsTrigger value="tax-reminders">Vergi Hatırlatmaları</TabsTrigger>
        </TabsList>
        <div className="mt-6">
          <Suspense fallback={<TabFallback />}>
            {activeTab === 'subscribers' && <NewsletterSubscribers />}
            {activeTab === 'campaigns' && <NewsletterCampaigns />}
            {activeTab === 'queue' && <NewsletterQueue />}
            {activeTab === 'tax-reminders' && <NewsletterTaxReminders />}
          </Suspense>
        </div>
      </Tabs>
    </div>
  );
}
