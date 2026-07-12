import { DynamicBreadcrumbs } from '@/components/Breadcrumbs';
import { NoSearchResults, ErrorState } from '@/components/EmptyStates';
import { CalculatorCardSkeleton, BlogCardSkeleton } from '@/components/SkeletonLoaders';
import { useToastNotifications, ToastContainer } from '@/components/ToastNotifications';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, AlertTriangle, Info } from 'lucide-react';

/**
 * Test & Demo Page for New UI Components
 * Path: /test-components
 */
export default function ComponentTestPage() {
  const { toasts, success, error, warning, info } = useToastNotifications();

  return (
    <div className="container mx-auto px-4 py-8 space-y-12">
      {/* Page Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">UI Component Test & Demo</h1>
        <p className="text-slate-600 dark:text-slate-400">
          Sprint 1'de eklenen yeni component'lerin test ve demo sayfası
        </p>
      </div>

      {/* Breadcrumbs Demo */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>1. Breadcrumbs Navigation</CardTitle>
            <CardDescription>Otomatik URL-based breadcrumb</CardDescription>
          </CardHeader>
          <CardContent>
            <DynamicBreadcrumbs />
          </CardContent>
        </Card>
      </section>

      {/* Toast Notifications Demo */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>2. Toast Notifications</CardTitle>
            <CardDescription>4 variant: success, error, warning, info</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Button
                onClick={() => success('Başarılı!', 'İşlem başarıyla tamamlandı')}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="mr-2 h-4 w-4" />
                Success Toast
              </Button>
              <Button
                onClick={() => error('Hata!', 'Bir şeyler ters gitti')}
                variant="destructive"
              >
                <XCircle className="mr-2 h-4 w-4" />
                Error Toast
              </Button>
              <Button
                onClick={() => warning('Dikkat!', 'Bu işlem geri alınamaz')}
                className="bg-yellow-600 hover:bg-yellow-700"
              >
                <AlertTriangle className="mr-2 h-4 w-4" />
                Warning Toast
              </Button>
              <Button
                onClick={() => info('Bilgi', 'Yeni özellik kullanıma hazır')}
                variant="outline"
              >
                <Info className="mr-2 h-4 w-4" />
                Info Toast
              </Button>
            </div>
            
            <div className="mt-6 p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                <strong>Active Toasts:</strong> {toasts.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Empty States Demo */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>3. Empty States</CardTitle>
            <CardDescription>6 farklı boş durum component'i</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <div className="border rounded-lg p-6">
              <h4 className="font-semibold mb-4">No Search Results</h4>
              <NoSearchResults searchTerm="test arama" onReset={() => alert('Reset!')} />
            </div>
            
            <div className="border rounded-lg p-6">
              <h4 className="font-semibold mb-4">Error State</h4>
              <ErrorState 
                description="Veriler yüklenirken bir hata oluştu" 
                onRetry={() => alert('Retry!')} 
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Skeleton Loaders Demo */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>4. Skeleton Loaders</CardTitle>
            <CardDescription>Loading states için animasyonlu placeholder'lar</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-3 text-sm">Calculator Card Skeleton</h4>
                <CalculatorCardSkeleton />
              </div>
              <div>
                <h4 className="font-semibold mb-3 text-sm">Blog Card Skeleton</h4>
                <BlogCardSkeleton />
              </div>
              <div>
                <h4 className="font-semibold mb-3 text-sm">Calculator Card Skeleton</h4>
                <CalculatorCardSkeleton />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Code Examples */}
      <section>
        <Card>
          <CardHeader>
            <CardTitle>5. Kullanım Örnekleri</CardTitle>
            <CardDescription>Component'lerin kodda nasıl kullanılacağı</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-slate-900 text-slate-100 p-4 rounded-lg overflow-x-auto">
              <pre className="text-xs">
{`// Toast Notifications
import { useToastNotifications } from '@/components/ToastNotifications';

const { success, error } = useToastNotifications();
success('Başarılı!', 'İşlem tamamlandı');

// Empty States
import { NoSearchResults } from '@/components/EmptyStates';
<NoSearchResults searchTerm={query} onReset={clearSearch} />

// Breadcrumbs
import { DynamicBreadcrumbs } from '@/components/Breadcrumbs';
<DynamicBreadcrumbs />

// Skeleton Loaders
import { CalculatorCardSkeleton } from '@/components/SkeletonLoaders';
{isLoading ? <CalculatorCardSkeleton /> : <CalculatorCard />}`}
              </pre>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Toast Container - Required for toasts to work */}
      <ToastContainer toasts={toasts} position="top-right" />
    </div>
  );
}
