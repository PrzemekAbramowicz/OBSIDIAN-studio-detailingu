import assert from 'node:assert/strict';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const viewports = [320, 375, 390, 768, 1024, 1440, 1920];
const heroTitle = 'Perfekcja. W każdym detalu.';

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(violations).toEqual([]);
}

for (const width of viewports) {
  test(`layout fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('./');
    await expect(page.getByRole('heading', { name: heroTitle })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const dimensions = await page.locator('body').evaluate(() => ({
      width: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(dimensions.scrollWidth).toBe(dimensions.width);
  });
}

test('desktop anchors, example contact data and all published image variants resolve', async ({
  page,
  request,
}) => {
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) failures.push(message.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) failures.push(response.url());
  });

  await page.goto('./');
  await page.getByRole('link', { name: 'Przejdź do treści' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
  await page
    .getByRole('navigation', { name: 'Nawigacja główna' })
    .getByRole('link', { name: 'O nas' })
    .click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.locator('[data-header]')).toHaveClass(/is-scrolled/);
  await page.getByRole('link', { name: 'Wróć na górę' }).click();
  await expect(page).toHaveURL(/#top$/);
  await expect(page.locator('[data-header]')).not.toHaveClass(/is-scrolled/);

  const links = await page
    .locator('a[href^="#"]')
    .evaluateAll((anchors: HTMLAnchorElement[]) =>
      anchors
        .filter((anchor) => !document.getElementById(anchor.hash.slice(1)))
        .map((anchor) => anchor.href),
    );
  expect(links).toEqual([]);
  const assets = await page
    .locator('img[src], source[srcset]')
    .evaluateAll((images: (HTMLImageElement | HTMLSourceElement)[]) => {
      const sources = images.flatMap((image) => [
        image.src,
        ...image.srcset
          .split(',')
          .filter(Boolean)
          .map((src) => new URL(src.trim().split(' ')[0], location.href).href),
      ]);
      return [...new Set(sources.filter(Boolean))];
    });
  for (const asset of assets)
    expect((await request.get(asset)).headers()['content-type']).toMatch(/^image\//);
  expect(failures).toEqual([]);
});

test('motion-enabled anchors scroll and focus their destination', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await page.getByRole('link', { name: 'Zobacz realizacje' }).click();
  await expect(page).toHaveURL(/#realizacje$/);
  await expect(page.locator('#realizacje')).toBeFocused();
  await expect(page.getByRole('heading', { name: 'Efekt z bliska.' })).toBeInViewport();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
});

test('mobile loads scroll animations when the studio comes into view', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  await expect(page.locator('html')).not.toHaveClass(/lenis/);
  await expect
    .poll(() => page.locator('.hero__media img').evaluate((image: HTMLImageElement) => image.currentSrc))
    .toContain('hero-mobile');
  await page.getByRole('link', { name: 'Przewiń w dół' }).click();
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.locator('html')).toHaveClass(/lenis/);
  await expect(page.locator('#studio-title')).toBeInViewport();
});

test('mobile menu opens, supports keyboard and restores focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./');
  const menu = page.locator('.menu-toggle');
  const nav = page.locator('#menu');
  const firstLink = nav.getByRole('link', { name: 'O nas' });
  await expect(menu).toHaveAccessibleName('Otwórz menu');
  await expect(menu).toHaveText('');
  await menu.focus();
  await page.keyboard.press('Enter');
  await expect(firstLink).toBeFocused();
  await expect(menu).toHaveAccessibleName('Zamknij menu');
  await expect(menu).toHaveText('');
  await audit(page);
  await page.keyboard.press('Escape');
  await expect(menu).toBeFocused();
  await expect(nav).toHaveAttribute('inert', '');
  await expect(nav).toHaveCSS('opacity', '0');
  await menu.click();
  await expect(firstLink).toBeFocused();
  await firstLink.press('Enter');
  await expect(page).toHaveURL(/#studio$/);
  await expect(page.locator('#studio')).toBeFocused();
  await expect(nav).toHaveAttribute('inert', '');
  await expect(nav).toHaveCSS('opacity', '0');
});

test('services are keyboard-selectable and prefill the contact form', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('./');
  const preview = page.locator('.services__preview');
  const services = page.locator('.services__body');
  const summary = page.locator('.service summary').filter({ hasText: 'Folie ochronne PPF' });
  await expect(preview.locator('.is-current img')).toBeVisible();
  await services.evaluate((element: HTMLElement) => {
    element.addEventListener('transitionrun', (event) => {
      if (
        event.propertyName === 'opacity' &&
        event.target instanceof Element &&
        event.target.matches('.is-current')
      ) {
        element.dataset.fading = 'true';
      }
    });
  });
  await summary.evaluate((element) => {
    const panel = element.parentElement;
    if (!panel) throw new Error('Missing service panel.');
    element.addEventListener(
      'click',
      () => {
        const heights = [panel.offsetHeight];
        const start = performance.now();
        const sample = (time: number) => {
          heights.push(panel.offsetHeight);
          if (time - start < 420) requestAnimationFrame(sample);
          else panel.dataset.heights = JSON.stringify(heights);
        };
        requestAnimationFrame(sample);
      },
      { once: true },
    );
  });
  await summary.press('Enter');
  const service = page.locator('.service[open]');
  await expect(service).toHaveCount(1);
  await expect(
    preview
      .locator('.is-current')
      .getByRole('img', { name: 'Detailer dopasowuje przezroczystą folię do maski' }),
  ).toBeVisible();
  await expect(service).toHaveAttribute('data-heights', /.+/);
  const heights: number[] = JSON.parse((await service.getAttribute('data-heights')) ?? '[]');
  const first = heights.at(0);
  const last = heights.at(-1);
  assert(first !== undefined && last !== undefined, 'Panel heights were not recorded.');
  expect(heights.some((height) => height > first && height < last)).toBe(true);
  await expect(services).toHaveAttribute('data-fading', 'true');
  await service.getByRole('link', { name: 'Zapytaj o usługę' }).click();
  await expect(page).toHaveURL(/#kontakt$/);
  await expect(page.getByLabel('Usługa')).toHaveValue('3');
});

test('gallery opens and wraps using controls, keys and Escape', async ({ page }) => {
  await page.goto('./');
  const trigger = page.getByRole('link', { name: /powiększ zdjęcie/i }).first();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  const close = dialog.getByRole('button', { name: 'Zamknij galerię' });
  await expect(close).toBeFocused();
  await expect(dialog.locator('img')).toHaveJSProperty('complete', true);
  await expect(dialog.locator('figcaption')).toContainText('1 / 3');
  await audit(page);
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('figcaption')).toContainText('3 / 3');
  await dialog.getByRole('button', { name: 'Następne zdjęcie' }).click();
  await expect(dialog.locator('figcaption')).toContainText('1 / 3');
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test('comparison responds to arrow keys and pointer dragging', async ({ page }) => {
  await page.goto('./');
  const range = page.getByRole('slider');
  await range.scrollIntoViewIfNeeded();
  await range.press('ArrowRight');
  await expect(range).toHaveValue('51');
  const box = await range.boundingBox();
  assert(box, 'The comparison range must be visible.');
  await page.mouse.move(box.x + box.width * 0.51, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.79, box.y + box.height / 2, { steps: 8 });
  await page.mouse.up();
  expect(Number(await range.inputValue())).toBeGreaterThan(70);
  await expect(range).toHaveAttribute('aria-valuetext', /Przed: \d+%, po: \d+%/);
});

test('FAQ opens from the keyboard and keeps one answer open', async ({ page }) => {
  await page.goto('./');
  const first = page
    .locator('.faq__item summary')
    .filter({ hasText: 'Czym różni się powłoka ceramiczna' });
  const second = page
    .locator('.faq__item summary')
    .filter({ hasText: 'Ile czasu zajmuje detailing samochodu?' });
  await first.press('Enter');
  await expect(page.getByText(/Ceramika ogranicza przywieranie/)).toBeVisible();
  await second.press('Space');
  await expect(page.getByText(/Ceramika ogranicza przywieranie/)).toBeHidden();
  await expect(page.getByText(/Zakres prac i stan auta decydują/)).toBeVisible();
  expect(await page.locator('.faq__item summary').count()).toBeGreaterThanOrEqual(6);
});

test('form reports invalid inputs and validates without transmitting any data', async ({ page }) => {
  await page.goto('./');
  const form = page.locator('form');
  const submit = form.getByRole('button', { name: 'Sprawdź formularz' });
  await submit.click();
  await expect(form.locator('[aria-invalid="true"]')).toHaveCount(5);
  await expect(form.getByLabel('Imię')).toBeFocused();
  await form.getByLabel('Imię').fill('Anna');
  await form.getByLabel('E-mail').fill('anna@example.com');
  await form.getByLabel('Telefon').fill('123abc');
  await form.getByLabel('Usługa').selectOption('2');
  await form.getByLabel('Wiadomość').fill('Chcę poznać zakres zabezpieczenia lakieru.');
  await submit.click();
  await expect(form.getByText(/od 7 do 15 cyfr/)).toBeVisible();
  await form.getByLabel('Telefon').fill('+48 500 600 700');
  const requests: string[] = [];
  page.on('request', (request) => requests.push(request.url()));
  const initialUrl = page.url();
  await submit.click();
  await expect(form.getByRole('status')).toContainText('Wiadomość nie została wysłana');
  expect(page.url()).toBe(initialUrl);
  expect(requests).toEqual([]);
});

test('axe checks the main desktop and mobile layouts', async ({ page }) => {
  await page.goto('./');
  await audit(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await audit(page);
});

test.describe('touch', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });

  test('comparison and gallery respond to horizontal swipes', async ({ page, context }) => {
    await page.goto('./');
    const session = await context.newCDPSession(page);
    async function swipe(startX: number, endX: number, y: number) {
      await session.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: startX, y }],
      });
      for (let step = 1; step <= 8; step += 1) {
        const x = startX + ((endX - startX) * step) / 8;
        await session.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y }] });
      }
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    const slider = page.getByRole('slider');
    await slider.scrollIntoViewIfNeeded();
    const box = await slider.boundingBox();
    assert(box, 'The comparison range must be visible.');
    const menu = page.getByRole('button', { name: 'Otwórz menu' });
    const menuBox = await menu.boundingBox();
    const centerY = box.y + box.height / 2;
    await swipe(box.x + box.width / 2, box.x + box.width + 10, centerY);
    await expect(slider).toHaveValue('100');
    const knob = page.locator('.comparison__handle > span');
    expect(await knob.boundingBox()).toMatchObject({ x: box.x + box.width - 44 });
    expect(await menu.boundingBox()).toEqual(menuBox);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await swipe(box.x + box.width - 1, box.x - 10, centerY);
    await expect(slider).toHaveValue('0');
    expect(await knob.boundingBox()).toMatchObject({ x: box.x });
    expect(await menu.boundingBox()).toEqual(menuBox);

    await page
      .getByRole('link', { name: /powiększ zdjęcie/i })
      .first()
      .tap();
    const dialog = page.getByRole('dialog');
    const image = dialog.getByRole('img');
    await expect(image).toHaveJSProperty('complete', true);
    const photo = await image.boundingBox();
    assert(photo, 'The lightbox photo must be visible.');
    await swipe(photo.x + photo.width * 0.8, photo.x + photo.width * 0.2, photo.y + photo.height / 2);
    await expect(dialog.locator('figcaption')).toContainText('2 / 3');
  });
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test('mobile navigation, gallery links, service and FAQ content remain available', async ({
    page,
  }) => {
    await page.goto('./');
    await page
      .getByRole('navigation', { name: 'Nawigacja główna' })
      .getByRole('link', { name: 'Usługi' })
      .click();
    await expect(page).toHaveURL(/#uslugi$/);
    await page.locator('.service summary').filter({ hasText: 'Detailing wnętrza' }).click();
    await expect(page.getByText(/Czyścimy skórę/)).toBeVisible();
    await page.getByText('Ile czasu zajmuje detailing samochodu?', { exact: true }).click();
    await expect(page.getByText(/Zakres prac i stan auta decydują/)).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sprawdź formularz' })).toBeDisabled();
    const galleryLink = page.getByRole('link', { name: /powiększ zdjęcie/i }).first();
    const imageURL = await galleryLink.evaluate((link: HTMLAnchorElement) => link.href);
    await galleryLink.click();
    await expect(page).toHaveURL(imageURL);
  });
});

for (const [device, viewport] of [
  ['desktop', { width: 1440, height: 900 }],
  ['mobile', { width: 390, height: 844 }],
] as const) {
  test(`capture ${device} screenshot`, async ({ page }) => {
    test.skip(process.env.OBSIDIAN_SCREENSHOTS !== '1', 'Run with OBSIDIAN_SCREENSHOTS=1');
    await page.setViewportSize(viewport);
    await page.goto('./');
    await page.evaluate(async () => {
      for (const image of document.images) {
        if (image.loading === 'lazy' && image.checkVisibility()) image.loading = 'eager';
      }
      await document.fonts.ready;
      await Promise.all(
        [...document.images].filter((image) => image.checkVisibility()).map((image) => image.decode()),
      );
    });
    await page.screenshot({ path: `output/playwright/obsidian-${device}.png`, animations: 'disabled' });
    await page.screenshot({
      path: `output/playwright/obsidian-${device}-full.png`,
      fullPage: true,
      animations: 'disabled',
    });
  });
}
