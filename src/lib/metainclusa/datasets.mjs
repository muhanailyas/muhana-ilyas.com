// Example datasets for the generator. Every file lives in public/uploads/files/metainclusa/data/
// and comes from a published paper (see `source`), except where marked as built-in R data.
// Text settings may be { en, id }: the generator picks the one matching the figure language.
export const DATA_BASE = '/uploads/files/metainclusa/data/';

export const DATASETS = {
  prevalensi_rvd_ppcm: {
    label: 'Prevalensi disfungsi ventrikel kanan pada PPCM (14 studi)',
    file: 'prevalensi_rvd_ppcm.csv', type: 'prop', measure: 'PRAW', method: 'PM',
    map: { studi: 'studi', values: ['kejadian', 'total'], subgrup: 'modalitas', tahun: 'tahun', moderator: 'tahun' },
    settings: { xlab: { en: 'Prevalence of RVD', id: 'Prevalensi RVD' } },
    source: 'Wijayanto MA, dkk. Open Heart. 2025;12:e003253',
  },
  lvef_ppcm_rerata: {
    label: 'LVEF awal pasien PPCM (rerata satu kelompok)',
    file: 'lvef_ppcm_rerata.csv', type: 'mean', measure: 'MRAW', method: 'REML',
    map: { studi: 'studi', values: ['mean_lvef', 'sd_lvef', 'n'], tahun: 'tahun' },
    settings: { xlab: { en: 'Baseline LVEF (%)', id: 'LVEF awal (%)' } },
    source: 'Tabel 1 Wijayanto MA, dkk. Open Heart. 2025;12:e003253',
  },
  zf_sukses_rr: {
    label: 'Keberhasilan prosedur akut: zero- vs non-zero fluoroscopy (RR)',
    file: 'zf_sukses_rr.csv', type: 'bin', measure: 'RR', method: 'PM',
    map: { studi: 'studi', values: ['kejadian_zf', 'n_zf', 'kejadian_nzf', 'n_nzf'], tahun: 'tahun' },
    settings: { labelE: 'Zero-fluoroscopy', labelC: 'Non-zero fluoroscopy', labelLeft: { en: 'Favours NZF', id: 'Mendukung NZF' }, labelRight: { en: 'Favours ZF', id: 'Mendukung ZF' } },
    source: 'Irnizarifka I, dkk. Narra J. 2025;5(2):e2094',
  },
  lv_tidak_pulih_rr: {
    label: 'Fungsi LV tidak pulih: RVD vs non-RVD (RR)',
    file: 'lv_tidak_pulih_rr.csv', type: 'bin', measure: 'RR', method: 'DL',
    map: { studi: 'studi', values: ['kejadian_rvd', 'n_rvd', 'kejadian_nonrvd', 'n_nonrvd'], tahun: 'tahun' },
    settings: { labelE: 'RVD', labelC: 'Non-RVD' },
    source: 'Wijayanto MA, dkk. Open Heart. 2025;12:e003253',
  },
  akupunktur_memar: {
    label: 'Efek samping akupunktur pada PCOS: memar (OR, Mantel-Haenszel)',
    file: 'akupunktur_efek_samping.csv', type: 'bin', measure: 'OR', method: 'REML', filter: ['luaran', 'Memar (bruising)'],
    map: { studi: 'studi', values: ['kejadian_akupunktur', 'n_akupunktur', 'kejadian_kontrol', 'n_kontrol'] },
    settings: { labelE: { en: 'Acupuncture', id: 'Akupunktur' }, labelC: { en: 'Control', id: 'Kontrol' }, model: 'common', mh: true },
    source: 'Nurwati I, dkk. Med Acupunct. 2025;37(4)',
  },
  akupunktur_hematoma: {
    label: 'Efek samping akupunktur: hematoma (sel nol, MH)',
    file: 'akupunktur_efek_samping.csv', type: 'bin', measure: 'OR', method: 'REML', filter: ['luaran', 'Hematoma'],
    map: { studi: 'studi', values: ['kejadian_akupunktur', 'n_akupunktur', 'kejadian_kontrol', 'n_kontrol'] },
    settings: { labelE: { en: 'Acupuncture', id: 'Akupunktur' }, labelC: { en: 'Control', id: 'Kontrol' }, model: 'common', mh: true },
    source: 'Nurwati I, dkk. Med Acupunct. 2025;37(4)',
  },
  gerd_bipolar: {
    label: 'GERD dan risiko gangguan bipolar (OR, gaya RevMan)',
    file: 'gerd_bipolar.csv', type: 'bin', measure: 'OR', method: 'DL', filter: ['arah', 'GERD -> bipolar'],
    map: { studi: 'studi', values: ['kejadian_terpapar', 'n_terpapar', 'kejadian_tidak', 'n_tidak'] },
    settings: { labelE: 'GERD', labelC: 'Non-GERD', model: 'common', mh: true },
    source: 'Nurita R, dkk. Middle East J Dig Dis. 2025;17(1):68-75',
  },
  zf_durasi_md: {
    label: 'Durasi prosedur: zero- vs non-zero fluoroscopy (MD, menit)',
    file: 'zf_durasi_md.csv', type: 'cont', measure: 'MD', method: 'REML',
    map: { studi: 'studi', values: ['mean_zf', 'sd_zf', 'n_zf', 'mean_nzf', 'sd_nzf', 'n_nzf'], tahun: 'tahun', moderator: 'tahun' },
    settings: { labelE: 'Zero-fluoroscopy', labelC: 'Non-zero fluoroscopy', labelLeft: { en: 'Shorter with ZF', id: 'Lebih singkat (ZF)' }, labelRight: { en: 'Longer with ZF', id: 'Lebih lama (ZF)' }, xlab: { en: 'Difference in procedure time (min)', id: 'Selisih durasi (menit)' } },
    source: 'Irnizarifka I, dkk. Narra J. 2025;5(2):e2094',
  },
  lvef_rvd_md: {
    label: 'LVEF pada RVD vs non-RVD (MD)',
    file: 'lvef_rvd_md.csv', type: 'cont', measure: 'MD', method: 'REML',
    map: { studi: 'studi', values: ['mean_rvd', 'sd_rvd', 'n_rvd', 'mean_nonrvd', 'sd_nonrvd', 'n_nonrvd'], tahun: 'tahun' },
    settings: { labelE: 'RVD', labelC: 'Non-RVD', xlab: { en: 'Difference in LVEF (%)', id: 'Selisih LVEF (%)' } },
    source: 'Wijayanto MA, dkk. Open Heart. 2025;12:e003253',
  },
  komposit_hr: {
    label: 'Luaran komposit: RVD vs non-RVD (HR + 95% CI, Hartung-Knapp)',
    file: 'komposit_hr.csv', type: 'gen', measure: 'HR', method: 'REML',
    map: { studi: 'studi', fromLog: ['loghr', 'se_loghr'], tahun: 'tahun' },
    settings: { hk: true, labelLeft: { en: 'Lower with RVD', id: 'Lebih rendah pada RVD' }, labelRight: { en: 'Higher with RVD', id: 'Lebih tinggi pada RVD' } },
    source: 'Wijayanto MA, dkk. Open Heart. 2025;12:e003253',
  },
};

/** Column headers expected in the paste box, per data type */
export const HEADERS = {
  prop: ['studi', 'kejadian', 'total'],
  mean: ['studi', 'mean', 'sd', 'n'],
  bin: ['studi', 'kejadian_1', 'n_1', 'kejadian_2', 'n_2'],
  cont: ['studi', 'mean_1', 'sd_1', 'n_1', 'mean_2', 'sd_2', 'n_2'],
  gen: ['studi', 'estimasi', 'batas_bawah', 'batas_atas'],
  cor: ['studi', 'r', 'n'],
};
export const OPTIONAL = ['subgrup', 'tahun', 'moderator'];
