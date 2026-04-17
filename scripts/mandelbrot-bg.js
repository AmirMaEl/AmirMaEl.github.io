(function () {
  const canvas = document.querySelector(".mandelbrot-bg");
  if (!canvas) {
    return;
  }

  const context = canvas.getContext("2d", { alpha: false });
  if (!context) {
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let width = 0;
  let height = 0;
  let imageData = null;
  let buffer = null;
  let frameHandle = null;
  let lastFrame = 0;

  const frameInterval = 90;
  const maxIterations = 78;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function setSize() {
    const targetWidth = clamp(Math.floor(window.innerWidth * 0.4), 260, 620);
    const targetHeight = clamp(Math.floor(window.innerHeight * 0.4), 180, 460);

    width = Math.max(1, Math.floor(targetWidth * dpr));
    height = Math.max(1, Math.floor(targetHeight * dpr));

    canvas.width = width;
    canvas.height = height;
    imageData = context.createImageData(width, height);
    buffer = imageData.data;

    context.imageSmoothingEnabled = false;
  }

  function colorize(iteration, limit) {
    if (iteration >= limit) {
      return [7, 8, 18];
    }

    const ratio = iteration / limit;
    const phase = 6.28318 * ratio;

    const red = Math.floor(44 + 192 * Math.pow(ratio, 0.65));
    const green = Math.floor(28 + 120 * (0.5 + 0.5 * Math.sin(phase + 0.9)));
    const blue = Math.floor(96 + 140 * (0.5 + 0.5 * Math.cos(phase + 1.7)));

    return [red, green, blue];
  }

  function draw(timeMs) {
    const elapsed = timeMs * 0.001;
    const zoom = reducedMotion ? 0.72 : 0.68 + 0.08 * Math.sin(elapsed * 0.18);
    const centerX = reducedMotion ? -0.746 : -0.746 + 0.009 * Math.cos(elapsed * 0.13);
    const centerY = reducedMotion ? 0.103 : 0.103 + 0.009 * Math.sin(elapsed * 0.11);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const scaledX = (x / width - 0.5) / zoom;
        const scaledY = (y / height - 0.5) / zoom;

        const cRe = centerX + scaledX * 3.2;
        const cIm = centerY + scaledY * 2.2;

        let zRe = 0;
        let zIm = 0;
        let i = 0;

        while (zRe * zRe + zIm * zIm <= 4 && i < maxIterations) {
          const nextRe = zRe * zRe - zIm * zIm + cRe;
          zIm = 2 * zRe * zIm + cIm;
          zRe = nextRe;
          i++;
        }

        const pixel = (y * width + x) * 4;
        const color = colorize(i, maxIterations);

        buffer[pixel] = color[0];
        buffer[pixel + 1] = color[1];
        buffer[pixel + 2] = color[2];
        buffer[pixel + 3] = 255;
      }
    }

    context.putImageData(imageData, 0, 0);
  }

  function loop(timestamp) {
    if (!lastFrame || timestamp - lastFrame >= frameInterval || reducedMotion) {
      draw(timestamp);
      lastFrame = timestamp;
    }

    if (!reducedMotion) {
      frameHandle = window.requestAnimationFrame(loop);
    }
  }

  function start() {
    setSize();
    if (frameHandle) {
      window.cancelAnimationFrame(frameHandle);
    }

    lastFrame = 0;
    frameHandle = window.requestAnimationFrame(loop);
  }

  window.addEventListener("resize", start, { passive: true });
  start();
})();