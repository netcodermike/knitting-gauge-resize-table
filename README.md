# Knitting Gauge Resize Table

Convert target measurements into stitches and rows, with rounding to a pattern repeat and size-deviation readouts.

![Sample run from Knitting Gauge Resize Table](docs/demo.webp)

## Run

Install Node.js 22 or newer. Run these commands from the repository root.

```sh
node app.mjs sample.json
```

Replace `sample.json` with a JSON file following the same structure. The app prints a JSON report to standard output.

Measure stitches and rows on a washed and dried swatch and scale them to 10 cm. Give the stitch and row repeats separately. The optional fixed edge stitches and border rows are total counts across both edges or borders. Supply finished target dimensions with any desired ease included. Nearest rounding sends a half repeat upward. Set rounding to up or down to prefer the larger or smaller valid count. Every dimension keeps at least one complete repeat. The difference is the resulting size minus the target size in cm.

## Verify

Run `python check.py` with Python 3.11 or newer after the build step when applicable. The check verifies the bundled scenario and confirms that an invalid input returns an error.

## Additional JSON output

Estimates the rectangular stitch count for each size in input order, including borders. Look for `stitchTotals` in the JSON report. Input files can include a UTF-8 byte order mark.
