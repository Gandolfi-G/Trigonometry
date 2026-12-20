export const colors = { left: '#a54120', right: '#176b87', value: '#67419a', axis: '#435263', grid: '#e2e8df' };

const formatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 3, useGrouping: false });
const scientific = new Intl.NumberFormat('fr-FR', { notation: 'scientific', maximumSignificantDigits: 4 });
export function number(value) {
  const magnitude = Math.abs(value);
  const display = magnitude >= 1e6 || (magnitude > 0 && magnitude < 0.001) ? scientific : formatter;
  return display.format(value).replaceAll('-', '−');
}

function tickStep(span, count) {
  const step = span / count;
  const unit = 10 ** Math.floor(Math.log10(step));
  return ([1, 2, 5, 10].find((factor) => factor * unit >= step) ?? 10) * unit;
}

export function makePlot(canvas, xRange, yRange, importantY = [], adaptive = false) {
  const width = canvas.clientWidth || 520;
  const height = canvas.clientHeight || 340;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  const backingWidth = Math.round(width * pixelRatio);
  const backingHeight = Math.round(height * pixelRatio);
  if (canvas.width !== backingWidth) canvas.width = backingWidth;
  if (canvas.height !== backingHeight) canvas.height = backingHeight;

  const ctx = canvas.getContext('2d');
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const [minX, maxX] = xRange;
  const [minY, maxY] = yRange;
  const bounds = { left: 32, right: width - 19, top: 17, bottom: height - 25 };
  const px = (x) => bounds.left + (x - minX) / (maxX - minX) * (bounds.right - bounds.left);
  const py = (y) => bounds.bottom - (y - minY) / (maxY - minY) * (bounds.bottom - bounds.top);
  const axisX = Math.min(Math.max(0, minX), maxX);
  const axisY = Math.min(Math.max(0, minY), maxY);

  function line(x1, y1, x2, y2, color, stroke = 1, dashed = false) {
    ctx.strokeStyle = color;
    ctx.lineWidth = stroke;
    ctx.setLineDash(dashed ? [5, 4] : []);
    ctx.beginPath();
    ctx.moveTo(px(x1), py(y1));
    ctx.lineTo(px(x2), py(y2));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.font = '11px "Segoe UI", sans-serif';
  ctx.fillStyle = colors.axis;
  ctx.textBaseline = 'middle';
  const xStep = adaptive ? tickStep(maxX - minX, Math.max(3, Math.floor(width / 70)))
    : maxX - minX > 20 ? (width < 380 ? 10 : 5) : 1;
  const yStep = adaptive ? tickStep(maxY - minY, 5)
    : maxY - minY > 20 ? 10 : (width < 360 && maxY - minY > 8 ? 2 : 1);
  for (let x = Math.ceil(minX / xStep) * xStep; x <= maxX; x += xStep) {
    line(x, minY, x, maxY, colors.grid);
    ctx.textAlign = 'center';
    ctx.fillText(number(x), px(x), py(axisY) + 12);
  }
  const yTicks = new Set(importantY);
  for (let y = Math.ceil(minY / yStep) * yStep; y <= maxY; y += yStep) yTicks.add(y);
  for (const y of yTicks) {
    line(minX, y, maxX, y, colors.grid);
    if (y === axisY) continue;
    ctx.textAlign = 'right';
    ctx.fillText(number(y), bounds.left - 6, py(y));
  }
  line(minX, axisY, maxX, axisY, colors.axis, 1.4);
  line(axisX, minY, axisX, maxY, colors.axis, 1.4);
  ctx.textAlign = 'left';
  ctx.fillText('x', bounds.right + 5, py(axisY));
  ctx.fillText('y', px(axisX) + 5, bounds.top - 8);

  ctx.save();
  ctx.beginPath();
  ctx.rect(bounds.left - 1, bounds.top - 1, bounds.right - bounds.left + 2, bounds.bottom - bounds.top + 2);
  ctx.clip();

  function curve(fn, start, end, color, breakJumps = false) {
    if (!fn) return;
    ctx.beginPath();
    let previousY = NaN;
    for (let i = 0; i <= 260; i++) {
      const x = start + (end - start) * i / 260;
      const y = fn(x);
      if (Number.isFinite(y)) {
        const crossesFrame = (previousY > maxY && y < minY) || (previousY < minY && y > maxY);
        const screenY = Math.max(bounds.top - height, Math.min(bounds.bottom + height, py(y)));
        if (!Number.isFinite(previousY) || (breakJumps && crossesFrame)) ctx.moveTo(px(x), screenY);
        else ctx.lineTo(px(x), screenY);
      }
      previousY = y;
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }

  function point(x, y, color, open = false, size = 5) {
    ctx.beginPath();
    ctx.arc(px(x), py(y), size, 0, 2 * Math.PI);
    ctx.fillStyle = open ? '#fff' : color;
    ctx.strokeStyle = open ? color : '#fff';
    ctx.lineWidth = open ? 2.3 : 1.3;
    ctx.fill();
    ctx.stroke();
  }

  function sample(x, y, color, readHeight = false, { points = true, guides = true } = {}) {
    if (points) point(x, axisY, color, false, 4);
    if (!Number.isFinite(y)) return '';
    if (y >= minY && y <= maxY) {
      if (guides) line(x, axisY, x, y, color, 1, true);
      if (guides && readHeight) {
        line(axisX, y, x, y, color, 1.3, true);
        if (points) point(axisX, y, color, false, 3.2);
      }
      if (points) point(x, y, color);
      return '';
    }
    if (!points) return y > maxY ? 'Hors cadre vers le haut' : 'Hors cadre vers le bas';
    const top = y > maxY;
    const tip = top ? bounds.top + 3 : bounds.bottom - 3;
    const base = tip + (top ? 9 : -9);
    ctx.beginPath();
    ctx.moveTo(px(x), tip);
    ctx.lineTo(px(x) - 4.5, base);
    ctx.lineTo(px(x) + 4.5, base);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    return top ? 'Hors cadre vers le haut' : 'Hors cadre vers le bas';
  }

  return { line, curve, point, sample, finish: () => ctx.restore() };
}
