// Finds stretches of scroll where the screen is empty. Run it with Playwright
// against a production build opened at /?mode=universe&debug (the debug flag
// exposes the renderer). Call: await audit(page, from, to) with from/to in 0..1.
// A step counts as empty when under 0.4% of canvas pixels are lit AND no
// stage text is showing.
export async function audit(page, from, to, step = 0.005) {
  const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
  const rows = [];
  for (let p = from; p <= to + 1e-9; p += step) {
    await page.evaluate((y) => window.scrollTo(0, y), H * p);
    await page.waitForTimeout(650);
    rows.push(
      await page.evaluate(
        (progress) =>
          new Promise((resolve) => {
            // Queued after the renderer's own frame callback, so the drawing
            // buffer still holds this frame when it is read.
            requestAnimationFrame(() => {
              const gl = window.__gl.getContext();
              const w = gl.drawingBufferWidth;
              const h = gl.drawingBufferHeight;
              const px = new Uint8Array(w * h * 4);
              gl.bindFramebuffer(gl.FRAMEBUFFER, null);
              gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
              let lit = 0;
              for (let i = 0; i < px.length; i += 16) if (px[i] + px[i + 1] + px[i + 2] > 110) lit++;
              const stage = document.querySelector("[data-active] > .stage");
              const text = !!stage && +getComputedStyle(stage).opacity > 0.5 && stage.innerText.trim().length > 0;
              resolve({ p: +progress.toFixed(3), lit: +((lit / (px.length / 16)) * 100).toFixed(2), text });
            });
          }),
        p,
      ),
    );
  }
  return rows;
}
