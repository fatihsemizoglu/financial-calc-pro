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
    <section className="py-6">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto rounded-2xl border border-[#0288d1]/30 bg-gradient-to-br from-[#0288d1]/10 to-blue-50 px-6 py-5 shadow-lg">
          <div className="flex items-center gap-4">
            <div className="shrink-0 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0288d1] to-blue-600 flex items-center justify-center text-2xl shadow-md">
              📬
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-bold text-gray-900 mb-1">Günlük Mevzuat Bülteni</h3>
              <p className="text-sm text-gray-600">
                Günün önemli mevzuat değişiklikleri her sabah e-postanızda. Ücretsiz, istediğiniz an
                çıkabilirsiniz.
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-3 shrink-0">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-posta adresiniz"
                required
                className="w-48 px-4 py-3 rounded-xl bg-white border border-gray-200 text-gray-800 text-sm focus:outline-none focus:border-[#0288d1] focus:ring-2 focus:ring-[#0288d1]/20"
              />
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className="px-5 py-3 rounded-xl bg-[#0288d1] hover:bg-[#0277bd] disabled:bg-green-500 text-white text-sm font-semibold whitespace-nowrap transition shadow-md"
              >
                {status === 'loading'
                  ? 'Gönderiliyor...'
                  : status === 'success'
                    ? '✓ Abone Oldunuz!'
                    : 'Abone Ol'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
