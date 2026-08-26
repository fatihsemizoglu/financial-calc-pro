import { describe, it, expect } from 'vitest';
import {
  GV_DILIMLERI_2026,
  BORDRO_2026,
  kumulatifVergi,
  aktifDilimOrani,
  hesaplaBordro,
} from './bordro';

const r2 = (n: number) => Math.round(n * 100) / 100;

describe('kumulatifVergi', () => {
  it('dönüm noktalarında doğru kümülatif vergi üretir', () => {
    expect(kumulatifVergi(190_000)).toBeCloseTo(28_500, 2);
    expect(kumulatifVergi(400_000)).toBeCloseTo(70_500, 2);
    expect(kumulatifVergi(1_000_000)).toBeCloseTo(232_500, 2);
    expect(kumulatifVergi(5_300_000)).toBeCloseTo(1_737_500, 2);
    expect(kumulatifVergi(10_000_000)).toBeCloseTo(3_617_500, 2);
  });

  it('dilim ortasında doğru hesaplar', () => {
    expect(kumulatifVergi(100_000)).toBeCloseTo(15_000, 2);
    expect(kumulatifVergi(250_000)).toBeCloseTo(28_500 + 60_000 * 0.2, 2);
  });

  it('sıfır matrahta vergi üretmez', () => {
    expect(kumulatifVergi(0)).toBe(0);
  });
});

describe('aktifDilimOrani', () => {
  it('dönüm noktalarında doğru dilimi verir', () => {
    expect(aktifDilimOrani(1)).toBe(15);
    expect(aktifDilimOrani(190_000)).toBe(15);
    expect(aktifDilimOrani(190_000.01)).toBe(20);
    expect(aktifDilimOrani(400_000)).toBe(20);
    expect(aktifDilimOrani(400_001)).toBe(27);
    expect(aktifDilimOrani(1_000_001)).toBe(35);
    expect(aktifDilimOrani(5_300_001)).toBe(40);
  });
});

describe('hesaplaBordro — asgari ücret', () => {
  const sonuc = hesaplaBordro(BORDRO_2026.asgariUcretBrutAylik);

  it('2026 asgari ücret neti 28.075,50 TL olur', () => {
    for (const ay of sonuc.aylar) {
      expect(ay.net).toBeCloseTo(28_075.5, 1);
      expect(ay.gelirVergisi).toBeCloseTo(0, 2);
      expect(ay.damgaVergisi).toBeCloseTo(0, 2);
    }
  });

  it('istisna ham verginin tamamını karşılar', () => {
    for (const ay of sonuc.aylar) {
      expect(ay.istisna).toBeGreaterThan(0);
      expect(ay.gelirVergisi).toBe(0);
    }
  });

  it('SGK işçi %14 ve işsizlik %1 doğru kesilir', () => {
    expect(sonuc.aylar[0].sgkIsci).toBeCloseTo(4_624.2, 2);
    expect(sonuc.aylar[0].issizlikIsci).toBeCloseTo(330.3, 2);
  });
});

describe('hesaplaBordro — dilim geçişleri (100.000 TL brüt)', () => {
  const sonuc = hesaplaBordro(100_000);

  it('vergi matrahı brütün %85 idir', () => {
    expect(sonuc.aylar[0].matrah).toBeCloseTo(85_000, 2);
  });

  it('1.-2. ay %15, 3.-4. ay %20, 5. aydan itibaren %27 dilime girer', () => {
    expect(sonuc.aylar[0].dilimOrani).toBe(15);
    expect(sonuc.aylar[1].dilimOrani).toBe(15);
    expect(sonuc.aylar[2].dilimOrani).toBe(20);
    expect(sonuc.aylar[3].dilimOrani).toBe(20);
    expect(sonuc.aylar[4].dilimOrani).toBe(27);
  });

  it('dilim atlanan ayda ham vergi artar', () => {
    const m2 = sonuc.aylar[1].gelirVergisi;
    const m3 = sonuc.aylar[2].gelirVergisi;
    expect(m3).toBeGreaterThan(m2);
  });

  it('damga vergisi asgari ücret istisnası sonrası %0,759', () => {
    const beklenen = (100_000 - BORDRO_2026.asgariUcretBrutAylik) * BORDRO_2026.damgaVergisiOrani;
    for (const ay of sonuc.aylar) {
      expect(ay.damgaVergisi).toBeCloseTo(beklenen, 1);
    }
  });

  it('her ayda net + kesintiler = brüt', () => {
    for (const ay of sonuc.aylar) {
      expect(ay.net + ay.kesintiToplam).toBeCloseTo(ay.brut, 1);
    }
  });

  it('yıl sonu toplamları ay toplamlarıyla tutarlıdır', () => {
    expect(sonuc.yillik.gelirVergisi).toBeCloseTo(
      r2(sonuc.aylar.reduce((s, a) => s + a.gelirVergisi, 0)),
      1,
    );
    expect(sonuc.yillik.net).toBeCloseTo(r2(sonuc.aylar.reduce((s, a) => s + a.net, 0)), 1);
    expect(sonuc.yillik.brut).toBeCloseTo(1_200_000, 2);
  });

  it('1. ay neti elle hesapla uyumludur', () => {
    // matrah 85.000 → ham vergi 12.750, istisna 28.075,5×%15 = 4.211,33 → GV ≈ 8.538,68
    // damga = 66.970×0,00759 ≈ 508,30 → net ≈ 75.953,02
    expect(sonuc.aylar[0].gelirVergisi).toBeCloseTo(8_538.68, 1);
    expect(sonuc.aylar[0].net).toBeCloseTo(75_953.0, 0);
  });
});

describe('hesaplaBordro — SGK tavanı', () => {
  it('brüt 300.000 iken SGK matrahı tavana (247.725) sabitlenir', () => {
    const sonuc = hesaplaBordro(300_000);
    const beklenenSgk = BORDRO_2026.sgkTavanAylik * BORDRO_2026.sgkIsciOrani;
    for (const ay of sonuc.aylar) {
      expect(ay.sgkIsci).toBeCloseTo(beklenenSgk, 2);
    }
  });

  it('gelir vergisi matrahı tavandan etkilenmez', () => {
    const sonuc = hesaplaBordro(300_000);
    const beklenenMatrah =
      300_000 -
      BORDRO_2026.sgkTavanAylik * BORDRO_2026.sgkIsciOrani -
      BORDRO_2026.sgkTavanAylik * BORDRO_2026.issizlikIsciOrani;
    expect(sonuc.aylar[0].matrah).toBeCloseTo(beklenenMatrah, 2);
  });
});

describe('hesaplaBordro — işveren maliyeti', () => {
  it('brüt 100.000 için aylık maliyet %20,5 işveren payı içerir', () => {
    const sonuc = hesaplaBordro(100_000);
    expect(sonuc.isveren.aylikMaliyet).toBeCloseTo(117_500, 1);
    expect(sonuc.isveren.yillikMaliyet).toBeCloseTo(1_410_000, 0);
  });
});

describe('hesaplaBordro — önceki kümülatif matrah', () => {
  it('yıl ortasında işe başlayan 27 diliminden girer', () => {
    const sonuc = hesaplaBordro(100_000, { oncekiKumulatifMatrah: 400_000 });
    expect(sonuc.aylar[0].dilimOrani).toBe(27);
    expect(sonuc.aylar[0].gelirVergisi).toBeGreaterThan(
      hesaplaBordro(100_000).aylar[0].gelirVergisi,
    );
  });
});

describe('hesaplaBordro — kenar durumlar', () => {
  it('sıfır ve negatif giriş hatasız çalışır', () => {
    expect(hesaplaBordro(0).yillik.net).toBe(0);
    expect(hesaplaBordro(-5000).yillik.brut).toBe(0);
  });

  it('efektif vergi oranı 0-40 aralığındadır', () => {
    for (const brut of [33_030, 100_000, 500_000, 2_000_000]) {
      const sonuc = hesaplaBordro(brut);
      expect(sonuc.yillik.efektifVergiOrani).toBeGreaterThanOrEqual(0);
      expect(sonuc.yillik.efektifVergiOrani).toBeLessThanOrEqual(40);
    }
  });

  it('daima 12 ay üretir', () => {
    expect(hesaplaBordro(50_000).aylar).toHaveLength(12);
  });

  it('2026 dilim sabitleri GVK m.103 ile uyumludur', () => {
    expect(GV_DILIMLERI_2026.map((d) => d.oran)).toEqual([0.15, 0.2, 0.27, 0.35, 0.4]);
    expect(GV_DILIMLERI_2026[0].ustSinir).toBe(190_000);
    expect(GV_DILIMLERI_2026[1].ustSinir).toBe(400_000);
    expect(GV_DILIMLERI_2026[2].ustSinir).toBe(1_000_000);
    expect(GV_DILIMLERI_2026[3].ustSinir).toBe(5_300_000);
  });
});
