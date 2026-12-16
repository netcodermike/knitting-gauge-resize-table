import { readFileSync } from 'node:fs'

function positive(value, label) {
  if (!Number.isFinite(value) || value <= 0 || value > 10000) {
    throw new RangeError(label + ' must be a positive number at most 10000.');
  }
  return value;
}

function repeatCount(value, minimum, label) {
  if (!Number.isSafeInteger(value) || value < minimum || value > 10000) {
    throw new RangeError(label + ' must be an integer from ' + minimum + ' to 10000.');
  }
  return value;
}

function analyze(payload) {
  if (!payload?.gauge || !payload.repeat || !Array.isArray(payload.sizes)
      || payload.sizes.length === 0 || payload.sizes.length > 500) {
    throw new TypeError('Supply gauge, repeat, and between 1 and 500 sizes.');
  }
  const gauge = payload.gauge;
  const pattern = payload.repeat;
  const stitchGauge = positive(gauge.stitches_per_10cm, 'Stitch gauge') / 10;
  const rowGauge = positive(gauge.rows_per_10cm, 'Row gauge') / 10;
  const stitchRepeat = repeatCount(pattern.stitches, 1, 'Stitch repeat');
  const rowRepeat = repeatCount(pattern.rows, 1, 'Row repeat');
  const edge = repeatCount(pattern.edge_stitches ?? 0, 0, 'Fixed edge stitches');
  const border = repeatCount(pattern.border_rows ?? 0, 0, 'Fixed border rows');
  const rounding = payload.rounding ?? 'nearest';
  const roundRepeats = new Map([['nearest', Math.round], ['up', Math.ceil], ['down', Math.floor]]).get(rounding);
  if (!roundRepeats) throw new RangeError('Rounding must be nearest, up or down.');
  const seen = new Set();
  const roundCm = value => Number(value.toFixed(2));

  function dimension(target, perCm, repeat, fixed) {
    const repeats = Math.max(1, roundRepeats((target * perCm - fixed) / repeat));
    const count = fixed + repeats * repeat;
    const actual = count / perCm;
    if (!Number.isFinite(actual)) throw new RangeError('Gauge is too small to represent the resulting measurement.');
    return { count, actual: roundCm(actual), difference: roundCm(actual - target) };
  }

  const sizes = payload.sizes.map(entry => {
    const label = typeof entry?.label === 'string' ? entry.label.trim() : '';
    if (!label || seen.has(label)) throw new RangeError('Each size needs a unique nonempty label.');
    seen.add(label);
    const width = dimension(positive(entry.width_cm, 'Target width'), stitchGauge, stitchRepeat, edge);
    const height = dimension(positive(entry.height_cm, 'Target height'), rowGauge, rowRepeat, border);
    return {
      label, stitches: width.count, rows: height.count, width_cm: width.actual, height_cm: height.actual,
      width_difference_cm: width.difference, height_difference_cm: height.difference,
    };
  });
  const stitchTotals = sizes.map(size => size.stitches * size.rows);
  return { rounding, sizes, stitchTotals };
}

try {
  if (process.argv.length !== 3) throw new Error('Usage: node app.mjs input.json')
  console.log(JSON.stringify(analyze(JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')))))
} catch (error) {
  console.error(error.message)
  process.exitCode = 2
}
