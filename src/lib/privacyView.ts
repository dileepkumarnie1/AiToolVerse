// D19: the privacy and use facts a tool page shows, in plain words. Pure; `npm run test:price` checks it.
// Only checked facts appear. A missing fact means "not checked", never "no", so nothing is shown for it.
import type { Tool } from './types';

export interface PrivacyRow {
  key: 'trainsOnUserData' | 'commercialUse' | 'accountRequired';
  label: string;
  value: string;
  note?: string;
  source: string;
  checkedAt: string;
}

const LABEL: Record<PrivacyRow['key'], string> = {
  trainsOnUserData: 'Trains its AI on what you put in',
  commercialUse: 'Commercial use of what you make',
  accountRequired: 'Needs an account',
};

const VALUE: Record<PrivacyRow['key'], Record<'yes' | 'no', string>> = {
  trainsOnUserData: { yes: 'Yes, by default', no: 'No, by default' },
  commercialUse: { yes: 'Allowed', no: 'Not allowed' },
  accountRequired: { yes: 'Yes', no: 'No' },
};

const ORDER: PrivacyRow['key'][] = ['trainsOnUserData', 'commercialUse', 'accountRequired'];

/** The checked privacy and use facts of a tool, in a fixed order. Empty when none are checked. */
export function privacyRows(tool: Pick<Tool, 'facts'>): PrivacyRow[] {
  const rows: PrivacyRow[] = [];
  for (const key of ORDER) {
    const f = tool.facts?.[key];
    if (!f) continue;
    // "Starter (annual)" and "Starter" are one plan to a reader: name each once, without the billing detail.
    const plans = [...new Set((f.plans ?? []).map((name) => name.replace(/\s*\(.*\)$/, '')))];
    const onPlans = plans.length ? ` on ${plans.join(', ')}` : '';
    rows.push({ key, label: LABEL[key], value: VALUE[key][f.value] + onPlans, note: f.note, source: f.source, checkedAt: f.checkedAt });
  }
  return rows;
}
