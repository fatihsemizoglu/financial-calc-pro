import { useState } from 'react';

export function HomeNewsletterBanner() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setStatus('loading');
    try {
      const response = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (response.ok) {
        setStatus('success');
        setEmail('');
      } else {
        const data = await response.json();
        alert(data.error || data.message || 'Bir hata oluştu');
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <section className="py-4">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto rounded-2xl border border-[#0288d1]/30 bg-gradient-to-br from-[#0288d1]/10 to-blue-50 px-5 py-4 shadow-lg">
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <div className="shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br from-[#0288d1] to-blue-600 flex items-center justify-center text-xl shadow-md">
              📬
            </div>
            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-base font-bold text-gray-900">Günlük Mevzuat Bülteni</h3>
              <p className="text-xs text-gray-600">
                Her sabah e-postanızda. Ücretsiz, istediğiniz an çıkabilirsiniz.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-2 w-full sm:w-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-posta"
                required
                className="flex-1 sm:w-56 px-3 py-2.5 rounded-lg bg-white border border-gray-200 text-gray-800 text-sm focus:outline-none focus:border-[#0288d1] focus:ring-2 focus:ring-[#0288d1]/20"
              />
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className="px-4 py-2.5 rounded-lg bg-[#0288d1] hover:bg-[#0277bd] disabled:bg-green-500 text-white text-sm font-medium whitespace-nowrap transition shadow-md"
              >
                {status === 'loading' ? '...' : status === 'success' ? '✓' : 'Abone Ol'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
