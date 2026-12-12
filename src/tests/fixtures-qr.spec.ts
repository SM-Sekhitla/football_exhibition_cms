import { test,expect } from '@playwright/test';

test('printed QR destination opens fixtures directly and exposes printable downloads',async({page})=>{
  await page.route(/https:\/\/fonts\.(googleapis|gstatic)\.com\//,route=>route.abort());
  await page.goto('/tournament?tab=fixtures',{waitUntil:'domcontentloaded'});
  await expect(page.getByRole('button',{name:'Fixtures',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.getByRole('region',{name:'Fixtures QR code'})).toBeVisible();
  await expect(page.getByAltText('QR code: open BEST5 fixtures')).toBeVisible();
  const pdf=await page.request.get('/assets/documents/best5-fixtures-qr.pdf');
  expect(pdf.ok()).toBeTruthy();
  expect((await pdf.body()).subarray(0,5).toString()).toBe('%PDF-');
  await page.getByRole('button',{name:'Results',exact:true}).click();
  await expect(page).toHaveURL(/tab=results/);
  await page.reload({waitUntil:'domcontentloaded'});
  await expect(page.getByRole('button',{name:'Results',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Fixtures',exact:true}).click();
  await page.setViewportSize({width:390,height:844});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
});
