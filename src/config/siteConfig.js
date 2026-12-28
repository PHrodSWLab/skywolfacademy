/**
 * Single source of truth for SkyWolf Academy configuration.
 * Update CONTACT_PLACEHOLDER here when official channels are ready.
 * Never hardcode custom domains — keep internal page links relative ('./').
 */

export const SITE_CONFIG = {
  brandZh: '天狼學院',
  brandEn: 'SkyWolf Academy',
  founderZh: '天狼納維斯',
  founderEn: 'Navisk Skywoofer',
  foundingYear: 2023,
  originYear: 2022,
  misolSiteUrl: 'https://phrodswlab.github.io/misolchamber/',
  creatorLinks: {
    site: 'https://sites.google.com/view/nswoofer/home',
    youtube: 'https://www.youtube.com/c/NaviskSkywoofer/',
    x: 'https://twitter.com/NSWoofer',
  },
  // Placeholder contact channels — replace status & values once ready.
  contactPlaceholder: {
    status: 'placeholder',
    channels: [
      { id: 'email', label: 'Email', value: 'hello@[skywolf-domain-tbd]' },
      { id: 'whatsapp', label: 'WhatsApp', value: '[WhatsApp Link Pending]' },
      { id: 'line', label: 'LINE', value: '[LINE ID Pending]' },
      { id: 'discord', label: 'Discord', value: '[Discord Invite Pending]' },
    ],
  },
  // Grade 1-8 per-lesson pricing: [MYR 30m, MYR 60m, TWD 30m, TWD 60m]
  tuitionRates: [
    { grade: 1, myr30: 40, myr60: 80, twd30: 300, twd60: 600 },
    { grade: 2, myr30: 49, myr60: 97, twd30: 349, twd60: 697 },
    { grade: 3, myr30: 57, myr60: 107, twd30: 409, twd60: 817 },
    { grade: 4, myr30: 59, myr60: 117, twd30: 467, twd60: 929 },
    { grade: 5, myr30: 67, myr60: 129, twd30: 527, twd60: 1047 },
    { grade: 6, myr30: 77, myr60: 147, twd30: 587, twd60: 1167 },
    { grade: 7, myr30: 79, myr60: 157, twd30: 639, twd60: 1277 },
    { grade: 8, myr30: 87, myr60: 167, twd30: 699, twd60: 1397 },
  ],
  // Composition / arrangement commission estimator (first 60s + each started 30s)
  commissionRates: [
    { id: 'solo', myrBase: 100, myrStep: 35, twdBase: 700, twdStep: 250 },
    { id: 'electronic', myrBase: 120, myrStep: 50, twdBase: 900, twdStep: 350 },
    { id: 'chamber', myrBase: 160, myrStep: 60, twdBase: 1200, twdStep: 450 },
    { id: 'orchestra', myrBase: 240, myrStep: 90, twdBase: 1800, twdStep: 650 },
  ],
};
