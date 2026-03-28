# Selfie quality pre-check: blur, light and exposure (runs in your browser)

Tell people their selfie is blurry or too dark right away, before it is sent to a liveness check that is going to fail it anyway.

## Why

A large share of failed face verifications are not attacks. They are dark rooms, backlighting and shaky hands. Catching those on the capture screen is faster for the person and cheaper for you than a server round trip and a retry. These are the cheap statistics worth computing first.

## Example

The logic lives in `src/core.js` and has no DOM dependency, so you can import it into your own page or bundler too:

```js
import { analyzeSelfie } from "./src/core.js";

// `canvas` is any canvas you drew the image on
const { width, height } = canvas;
const rgba = canvas.getContext("2d").getImageData(0, 0, width, height).data;
const result = analyzeSelfie(width, height, rgba);
```

## Getting started

Open `index.html` through any static server. ES modules do not load from `file://`, so from the repository folder:

```bash
cd selfie-quality-checker-online
python -m http.server 8000
# then open http://localhost:8000
```

Everything runs in the browser and nothing is uploaded. To host it, publish the repo with GitHub Pages (Settings, Pages, deploy from the main branch). A sample file to try is in `examples/` (`sample.png`), made up for the tests.

## Under the hood

- Converts to luminance (Rec. 601 weights) and measures mean brightness and contrast as the standard deviation of luminance.
- Sharpness is the variance of the Laplacian, the usual blur measure: sharp edges give a high value, a smooth blurry image gives a low one.
- Reports the share of nearly black pixels (luma 15 or less) and nearly white pixels (245 or more).
- Turns the numbers into plain-language issues: too small, too dark, too bright, blurry, low contrast, large dark areas and blown-out highlights.

## Before you rely on it

- The thresholds are starting points for a typical front camera at about 600 px wide. Calibrate them on your own photos.
- It looks at the whole frame. It does not find the face, so a sharp background can hide a blurry face. Crop to the face first if you can.
- Quality is a precondition for liveness and recognition, not a substitute.

## Tests

The shared test cases live in `test/cases.json` and run with plain `node --test`. The same cases are used by the Python, Node and browser versions of this tool, so the three stay in step.

## Going further

FaceOnLive's face recognition SDK reports face quality, pose angles and landmarks alongside detection, and its Android library includes a guided capture screen.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
