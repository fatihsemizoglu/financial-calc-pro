/** 2026 Brütten Nete Bordro Simülasyonu — kümülatif gelir vergisi dilimleri */

export interface GelirVergisiDilim {
  ustSinir: number;
  oran: number;
}

/** 2026 gelir vergisi dilimleri (ücret gelirleri, GVK m.103) */
export const GV_DILIMLERI_2026: GelirVergisiDilim[] = [
  { ustSinir: 190_000, oran: 0.15 },
  { ustSinir: 400_000, oran: 0.2 },
  { ustSinir: 1_000_000, oran: 0.27 },
  { ustSinir: 5_300_000, oran: 0.35 },
  { ustSinir: Infinity, oran: 0.4 },
];

export const BORDRO_2026 = {
  asgariUcretBrutAylik: 33_030,
  sgkIsciOrani: 0.14,
  issizlikIsciOrani: 0.01,
  sgkIsverenOrani: 0.155,
  issizlikIsverenOrani: 0.02,
  damgaVergisiOrani: 0.00759,
  sgkTavanAylik: 33_030 * 7.5, // 247.725 TL
} as const;

export interface BordroAy {
  ay: number;
  brut: number;
  sgkIsci: number;
  issizlikIsci: number;
  matrah: number;
  kumulatifMatrah: number;
  gelirVergisi: number;
  istisna: number;
  damgaVergisi: number;
  kesintiToplam: number;
  net: number;
  dilimOrani: number;
}

export interface BordroSonuc {
  aylar: BordroAy[];
  yillik: {
    brut: number;
    sgkIsci: number;
    issizlikIsci: number;
    gelirVergisi: number;
    istisna: number;
    damgaVergisi: number;
    net: number;
    efektifVergiOrani: number;
    aylikOrtalamaNet: number;
  };
  isveren: {
    aylikMaliyet: number;
    yillikMaliyet: number;
  };
}

/** Kümülatif matraha karşılık gelen kümülatif gelir vergisi */
export function kumulatifVergi(
  matrah: number,
  dilimler: GelirVergisiDilim[] = GV_DILIMLERI_2026,
): number {
  let vergi = 0;
  let oncekiSinir = 0;
  for (const d of dilimler) {
    if (matrah <= oncekiSinir) break;
    const dilimTutari = Math.min(matrah, d.ustSinir) - oncekiSinir;
    vergi += dilimTutari * d.oran;
    if (matrah <= d.ustSinir) break;
    oncekiSinir = d.ustSinir;
  }
  return vergi;
}

/** Verilen kümülatif matrah için o ayın girdiği vergi dilimi oranı (%) */
export function aktifDilimOrani(kumulatifMatrah: number): number {
  for (const d of GV_DILIMLERI_2026) {
    if (kumulatifMatrah <= d.ustSinir) return d.oran * 100;
  }
  return 40;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export interface BordroOpts {
  /** Yıla başlarken mevcut kümülatif vergi matrahı (iş değişikliği vb. senaryolar) */
  oncekiKumulatifMatrah?: number;
}

/** 12 aylık brütten nete bordro dökümü */
export function hesaplaBordro(aylikBrut: number, opts: BordroOpts = {}): BordroSonuc {
  const brut = Math.max(0, aylikBrut);
  const baseOnces = opts.oncekiKumulatifMatrah ?? 0;

  const {
    asgariUcretBrutAylik,
    sgkIsciOrani,
    issizlikIsciOrani,
    damgaVergisiOrani,
    sgkTavanAylik,
  } = BORDRO_2026;

  const asgariMatrahAylik = asgariUcretBrutAylik * (1 - sgkIsciOrani - issizlikIsciOrani);

  const sigortaMatrahi =
    brut === 0 ? 0 : Math.min(Math.max(brut, asgariUcretBrutAylik), sgkTavanAylik);
  const sgkIsci = sigortaMatrahi * sgkIsciOrani;
  const issizlikIsci = sigortaMatrahi * issizlikIsciOrani;
  const matrah = brut - sgkIsci - issizlikIsci;

  const sgkIsveren = sigortaMatrahi * BORDRO_2026.sgkIsverenOrani;
  const issizlikIsveren = sigortaMatrahi * BORDRO_2026.issizlikIsverenOrani;
  const isverenAylik = brut + sgkIsveren + issizlikIsveren;

  const aylar: BordroAy[] = [];
  let kumulatif = baseOnces;

  for (let ay = 1; ay <= 12; ay++) {
    kumulatif += matrah;

    const hamVergi = Math.max(0, kumulatifVergi(kumulatif) - kumulatifVergi(kumulatif - matrah));
    // 7349 s.K. asgari ücret istisnası: asgari ücret matrahı × o ayın dilim oranı (GİB 322 nolu tebliğ)
    const oran = aktifDilimOrani(kumulatif) / 100;
    const istisna = Math.min(hamVergi, asgariMatrahAylik * oran);
    const gelirVergisi = Math.max(0, hamVergi - istisna);
    const damgaMatrahi = Math.max(0, brut - asgariUcretBrutAylik);
    const damgaVergisi = damgaMatrahi * damgaVergisiOrani;
    const kesintiToplam = sgkIsci + issizlikIsci + gelirVergisi + damgaVergisi;

    aylar.push({
      ay,
      brut,
      sgkIsci: round2(sgkIsci),
      issizlikIsci: round2(issizlikIsci),
      matrah: round2(matrah),
      kumulatifMatrah: round2(kumulatif),
      gelirVergisi: round2(gelirVergisi),
      istisna: round2(istisna),
      damgaVergisi: round2(damgaVergisi),
      kesintiToplam: round2(kesintiToplam),
      net: round2(brut - kesintiToplam),
      dilimOrani: aktifDilimOrani(kumulatif),
    });
  }

  const toplamVergi = aylar.reduce((s, a) => s + a.gelirVergisi + a.damgaVergisi, 0);
  const toplamNet = aylar.reduce((s, a) => s + a.net, 0);

  return {
    aylar,
    yillik: {
      brut: round2(brut * 12),
      sgkIsci: round2(sgkIsci * 12),
      issizlikIsci: round2(issizlikIsci * 12),
      gelirVergisi: round2(aylar.reduce((s, a) => s + a.gelirVergisi, 0)),
      istisna: round2(aylar.reduce((s, a) => s + a.istisna, 0)),
      damgaVergisi: round2(aylar.reduce((s, a) => s + a.damgaVergisi, 0)),
      net: round2(toplamNet),
      efektifVergiOrani: brut > 0 ? round2((toplamVergi / (brut * 12)) * 100) : 0,
      aylikOrtalamaNet: round2(toplamNet / 12),
    },
    isveren: {
      aylikMaliyet: round2(isverenAylik),
      yillikMaliyet: round2(isverenAylik * 12),
    },
  };
}
