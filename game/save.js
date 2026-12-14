// save.js — campaign persistence: stage progress, boon stacks, ascension
// unlocks, best grades. Guarded so the game still runs where storage is
// unavailable (file://, sandboxed frames).

const SAVE_KEY = 'sproutguard-v4-campaign';

export function defaultCampaign() {
  return {
    stage: 0,
    squad: ['bram', 'mira', 'tomas', 'gus'],
    boons: { barbedBeds: 0, longHaft: 0, keenPruners: 0, deepRoots: 0, thickRind: 0, swiftBoots: 0 },
    ascension: 0,
    ascensionUnlocked: 0,
    grades: {},
    hazardLifetime: 0,
    chainBestLifetime: 0,
  };
}

export function loadCampaign() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultCampaign();
    const parsed = JSON.parse(raw);
    return { ...defaultCampaign(), ...parsed, boons: { ...defaultCampaign().boons, ...(parsed.boons || {}) } };
  } catch {
    return defaultCampaign();
  }
}

export function saveCampaign(campaign) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(campaign));
    return true;
  } catch {
    return false;
  }
}

export function recordStageClear(campaign, stageIndex, grade, stats) {
  campaign.grades[stageIndex] = grade;
  campaign.stage = Math.min(29, Math.max(campaign.stage, stageIndex + 1));
  campaign.hazardLifetime += stats.hazardDamageTotal || 0;
  campaign.chainBestLifetime = Math.max(campaign.chainBestLifetime, stats.chainBest || 0);
  if (stageIndex >= 29) {
    campaign.ascensionUnlocked = Math.min(5, campaign.ascensionUnlocked + 1);
  }
  saveCampaign(campaign);
  return campaign;
}

export function resetCampaign() {
  const fresh = defaultCampaign();
  saveCampaign(fresh);
  return fresh;
}
