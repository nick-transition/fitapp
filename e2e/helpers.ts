import { test as base, Page } from '@playwright/test';

export const test = base.extend({
  page: async ({ page }, use) => {
    const originalGoto = page.goto;
    page.goto = async (url, options) => {
      const response = await originalGoto(url, options);
      // Wait for the app to be fully loaded
      await page.waitForLoadState('networkidle');
      return response;
    };
    await use(page);
  },
});

export {
  test,
  expect,
};

export const ATHLETE = 'athlete@example.com';
export const COACH = 'coach@example.com';
export const PROGRAM_NAME = 'Strength & Conditioning';
export const WORKOUT_NAME = 'Workout A';

export async function gotoApp(page: Page) {
  await page.goto('/');
}

export async function signIn(page: Page, user: string) {
  await page.fill('input[type="email"]', user);
  await page.fill('input[type="password"]', 'password');
  await page.click('button:has-text("Sign In")');
  // Wait for the Programs tab to be visible
  await page.waitForSelector('text=Programs');
}

export async function signOut(page: Page) {
  await page.click('button:has-text("Sign Out")');
}

export async function openAthleteDetail(page: Page) {
  await page.click('button:has-text("Athletes")');
  await page.waitForSelector('text=Select an Athlete');
  await page.click('button:has-text("Select an Athlete")');
  await page.waitForSelector('text=Programs');
}

export function tab(page: Page, name: string) {
  return page.click(`.tab-bar:has-text("${name}")`);
}

export function text(page: Page, text: string | RegExp) {
  return page.locator('text=' + text);
}

export async function goBack(page: Page) {
  await page.click('button:has-text("<")');
}
