// Sproutguard v3 — save.js
// Campaign persistence: stage reached, squad picks, stacked boons,
// ascension tier. localStorage when available, in-memory otherwise
// (headless screenshots and file:// both stay error-free). Ascension
// 1-3 unlocks after a full 24-stage clear: pests gain HP/ATK, hazard
// tiles pay double score, Grade S demands more hazard damage.

import { emptyBoonStacks } from './abilities.js';
import { idealSquadIds } from './units.js';

export const SAVE_KEY = 'sproutguard-v3-campaign';
export const maxAscensionTier = 3;

export function defaultCampaign() {
  return {
    stageIndex: 0,
    squadIds: [...idealSquadIds],
    boons: emptyBoonStacks(),
    ascensionTier: 0,
    stagesCleared: 0,
    totalHazardDamage: 0,
    totalShoves: 0,
  };
}

let memoryFallback = null;

export function loadCampaign() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (raw) return { ...defaultCampaign(), ...JSON.parse(raw) };
  } catch (err) { /* storage unavailable: fall through */ }
  return memoryFallback ? { ...memoryFallback } : defaultCampaign();
}

export function saveCampaign(campaign) {
  memoryFallback = { ...campaign };
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(campaign));
  } catch (err) { /* in-memory copy above still holds */ }
}

// Apply one draft pick: stacks accumulate, summary is printed on squad.
export function applyBoonPick(campaign, boonId) {
  campaign.boons[boonId] = (campaign.boons[boonId] || 0) + 1;
  saveCampaign(campaign);
  return campaign.boons;
}

export function ascensionTier(campaign) {
  return Math.min(maxAscensionTier, campaign.ascensionTier || 0);
}

export function ascensionPestScale(tier) {
  return { hpScale: 1 + tier * 0.25, atkBonus: tier, hazardScoreMultiplier: 1 + tier };
}
