export function HomeNewsletterBanner() {
  return (
    <section className="py-4">
      <div className="container mx-auto px-4">
        <div className="max-w-5xl mx-auto rounded-2xl border border-[#0288d1]/20 bg-gradient-to-br from-[#0288d1]/5 to-blue-50 p-5 mb-4">
          <div className="flex items-start gap-3">
            <div className="shrink-0 w-10 h-10 rounded-xl bg-[#0288d1]/10 flex items-center justify-center text-xl">
              📬
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-[15px] font-bold text-gray-900">Günlük Mevzuat Bülteni</h3>
              <p className="text-[12.5px] text-gray-500 mb-3">
                Günün önemli mevzuat değişiklikleri her sabah e-postanızda. Ücretsiz, istediğiniz an
                çıkabilirsiniz.
              </p>
              <form className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  name="email"
                  required
                  value=""
                  placeholder="E-posta adresiniz"
                  autoComplete="email"
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-lg bg-white border border-gray-200 text-gray-800 text-[13px] focus:outline-none focus:border-[#0288d1] focus:ring-2 focus:ring-[#0288d1]/20"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#0288d1] hover:bg-[#0277bd] text-white text-[13px] font-semibold whitespace-nowrap transition"
                >
                  Abone Ol
                </button>
              </form>
              <p className="text-[12px] mt-2 hidden"></p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
