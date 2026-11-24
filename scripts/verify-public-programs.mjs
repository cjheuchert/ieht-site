// Runs only against an explicitly supplied URL and pre-created QA records.
// Example: IEHT_E2E_URL=http://127.0.0.1:3100 IEHT_E2E_SEARCH='QA hierarchy'
// IEHT_E2E_CLINIC_PATH=/programs/qa/uuid IEHT_E2E_TEAM_PATH=/programs/qa/uuid node scripts/verify-public-programs.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const base = process.env.IEHT_E2E_URL;
const search = process.env.IEHT_E2E_SEARCH;
const clinic = process.env.IEHT_E2E_CLINIC_PATH;
const team = process.env.IEHT_E2E_TEAM_PATH;
if (!base || !search || !clinic || !team) throw new Error('Set IEHT_E2E_URL, IEHT_E2E_SEARCH, IEHT_E2E_CLINIC_PATH and IEHT_E2E_TEAM_PATH to a prepared QA environment.');
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 1000 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('/programs', base).href, { waitUntil: 'networkidle' });
    await page.getByLabel('Search programs').fill(search);
    await page.getByText('2 programs found', { exact: true }).waitFor();
    assert.equal(await page.locator('.registration-card').count(), 2);
    await page.getByLabel('Program type', { exact: true }).selectOption('team');
    await page.getByText('1 program found', { exact: true }).waitFor();
    assert.equal(await page.locator('.registration-card').getAttribute('href'), team);
    await page.getByLabel('Program type', { exact: true }).selectOption('clinic');
    await page.getByText('1 program found', { exact: true }).waitFor();
    assert.equal(await page.locator('.registration-card').getAttribute('href'), clinic);
    await page.getByRole('button', { name: 'Other', exact: true }).click();
    const otherYear = page.getByLabel('Choose another birth year');
    await otherYear.selectOption(await otherYear.locator('option').last().getAttribute('value')); // Outside youth eligibility for QA records.
    await page.getByText('0 programs found', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'All years', exact: true }).click();
    await page.getByText('1 program found', { exact: true }).waitFor();
    await page.screenshot({ path: `/tmp/ieht-programs-${width}.png`, fullPage: true });
    await page.locator('.registration-card').click();
    await page.waitForURL(new URL(clinic, base).href);
    await page.getByRole('heading', { name: 'Session schedule', exact: true }).waitFor();
    assert.ok(await page.locator('.program-session-table tbody tr').count() > 0);
    assert.ok(await page.locator('.program-back-bar').evaluate(el => el.getBoundingClientRect().bottom) <= await page.locator('.program-detail-banner').evaluate(el => el.getBoundingClientRect().top));
    await page.screenshot({ path: `/tmp/ieht-clinic-${width}.png`, fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'No horizontal page overflow on clinic');
    await page.goto(new URL(team, base).href, { waitUntil: 'networkidle' });
    await page.getByRole('heading', { name: 'Program registration', exact: true }).waitFor();
    assert.equal(await page.locator('.program-session-table').count(), 0);
    assert.equal(await page.getByRole('heading', { name: 'Session schedule', exact: true }).count(), 0);
    await page.screenshot({ path: `/tmp/ieht-team-${width}.png`, fullPage: true });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'No horizontal page overflow on team');
    assert.deepEqual(errors, [], 'No browser runtime errors');
    results.push({ width, filters: 'passed', cardNavigation: 'passed', clinicSchedule: 'passed', teamRegistration: 'passed', horizontalOverflow: false });
    await page.close();
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
