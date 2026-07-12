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
    <section className="py-3">
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto rounded-xl border border-[#0288d1]/20 bg-gradient-to-br from-[#0288d1]/5 to-blue-50 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="shrink-0 w-8 h-8 rounded-lg bg-[#0288d1]/10 flex items-center justify-center text-sm">
              📬
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[13px] font-bold text-gray-900">Günlük Mevzuat Bülteni</h3>
              <p className="text-[11px] text-gray-500">
                Günün önemli mevzuat değişiklikleri her sabah e-postanızda
              </p>
            </div>
            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-posta"
                required
                className="w-36 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-800 text-[12px] focus:outline-none focus:border-[#0288d1] focus:ring-1 focus:ring-[#0288d1]/20"
              />
              <button
                type="submit"
                disabled={status === 'loading' || status === 'success'}
                className="px-3 py-1.5 rounded-lg bg-[#0288d1] hover:bg-[#0277bd] disabled:bg-green-500 text-white text-[12px] font-medium whitespace-nowrap transition"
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
