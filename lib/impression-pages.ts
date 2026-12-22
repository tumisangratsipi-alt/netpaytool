// Search Console page-level impressions, 5 Sep to 20 Dec 2026.
// Homepage and /methodology also had impressions. These 21 salary x state
// URLs are the only /{salary}/{state} pages with page-level impressions.
export const IMPRESSION_SALARY_STATE_PAGES = [
  { salary: 30000, state: "ca", impressions: 1 },
  { salary: 30000, state: "mn", impressions: 1 },
  { salary: 30000, state: "va", impressions: 1 },
  { salary: 45000, state: "az", impressions: 1 },
  { salary: 50000, state: "ga", impressions: 3 },
  { salary: 55000, state: "oh", impressions: 2 },
  { salary: 60000, state: "fl", impressions: 3 },
  { salary: 65000, state: "il", impressions: 3 },
  { salary: 65000, state: "or", impressions: 1 },
  { salary: 80000, state: "ca", impressions: 1 },
  { salary: 80000, state: "ny", impressions: 4 },
  { salary: 90000, state: "co", impressions: 1 },
  { salary: 90000, state: "wa", impressions: 1 },
  { salary: 100000, state: "tx", impressions: 2 },
  { salary: 120000, state: "ca", impressions: 3 },
  { salary: 120000, state: "sd", impressions: 1 },
  { salary: 150000, state: "de", impressions: 2 },
  { salary: 150000, state: "ny", impressions: 2 },
  { salary: 175000, state: "in", impressions: 1 },
  { salary: 200000, state: "co", impressions: 4 },
  { salary: 300000, state: "ct", impressions: 1 },
] as const;

export function isImpressionSalaryStatePage(salary: number, stateSlug: string): boolean {
  return IMPRESSION_SALARY_STATE_PAGES.some(
    (page) => page.salary === salary && page.state === stateSlug,
  );
}
