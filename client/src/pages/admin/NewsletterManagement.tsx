import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NewsletterSubscribers } from './newsletter/NewsletterSubscribers';
import { NewsletterCampaigns } from './newsletter/NewsletterCampaigns';
import { NewsletterQueue } from './newsletter/NewsletterQueue';
import { NewsletterTaxReminders } from './newsletter/NewsletterTaxReminders';

export default function NewsletterManagement() {
  const [activeTab, setActiveTab] = useState('subscribers');

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="subscribers">Aboneler</TabsTrigger>
          <TabsTrigger value="campaigns">Kampanyalar</TabsTrigger>
          <TabsTrigger value="queue">E-posta Kuyruğu</TabsTrigger>
          <TabsTrigger value="tax-reminders">Vergi Hatırlatmaları</TabsTrigger>
        </TabsList>
        <div className="mt-6">
          <TabsContent value="subscribers">
            <NewsletterSubscribers />
          </TabsContent>
          <TabsContent value="campaigns">
            <NewsletterCampaigns />
          </TabsContent>
          <TabsContent value="queue">
            <NewsletterQueue />
          </TabsContent>
          <TabsContent value="tax-reminders">
            <NewsletterTaxReminders />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
