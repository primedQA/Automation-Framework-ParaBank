import { test, expect } from '@playwright/test';
import { registerNewUser, goToOverviewAndGetFirstAccountId } from '../../helpers/userFlows';
import { accountApiUrl, createAccountUrl } from '../../helpers/apiEndpoints';

const accountTypes = [
  { label: 'CHECKING', value: 0 },
  { label: 'SAVINGS', value: 1 },
];

for (const { label, value } of accountTypes) {
  test(`POST createAccount opens a new ${label} account`, async ({ page }) => {
    await registerNewUser(page);
    const initialAccountId = await goToOverviewAndGetFirstAccountId(page);

    const accountResponse = await page.request.get(accountApiUrl(initialAccountId));
    expect(accountResponse.ok()).toBeTruthy();
    const { customerId } = await accountResponse.json();

    const createResponse = await page.request.post(createAccountUrl, {
      params: { customerId, newAccountType: value, fromAccountId: initialAccountId },
    });
    expect(createResponse.ok()).toBeTruthy();

    const newAccount = await createResponse.json();
    expect(newAccount.type).toBe(label);
    expect(newAccount.customerId).toBe(customerId);
    expect(String(newAccount.id)).not.toBe(initialAccountId);

    const getResponse = await page.request.get(accountApiUrl(newAccount.id));
    expect(getResponse.ok()).toBeTruthy();
    const fetched = await getResponse.json();
    expect(fetched.id).toBe(newAccount.id);
    expect(fetched.type).toBe(label);
  });
}