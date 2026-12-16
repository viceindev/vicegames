import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_ADMIN_IMAGE_BYTES,
  validateImageDimensions,
  validateImageFileMeta,
} from './adminImageValidation';

test('validateImageFileMeta accepts PNG, JPG, and WebP within 2MB', () => {
  assert.equal(
    validateImageFileMeta({ name: 'skin.webp', type: 'image/webp', size: 120_000 }).ok,
    true,
  );
  assert.equal(
    validateImageFileMeta({ name: 'pack.png', type: 'image/png', size: 800_000 }).ok,
    true,
  );
  assert.equal(
    validateImageFileMeta({ name: 'banner.jpg', type: 'image/jpeg', size: 1_500_000 }).ok,
    true,
  );
});

test('validateImageFileMeta rejects disallowed MIME types and oversized files', () => {
  const svgCheck = validateImageFileMeta({
    name: 'bad.svg',
    type: 'image/svg+xml',
    size: 50_000,
  });
  assert.equal(svgCheck.ok, false);
  assert.equal(svgCheck.errorCode, 'INVALID_MIME_TYPE');

  const bigCheck = validateImageFileMeta({
    name: 'huge.webp',
    type: 'image/webp',
    size: MAX_ADMIN_IMAGE_BYTES + 1,
  });
  assert.equal(bigCheck.ok, false);
  assert.equal(bigCheck.errorCode, 'FILE_TOO_LARGE');
});

test('validateImageDimensions enforces min 200x200 and max 4096x4096', () => {
  assert.equal(validateImageDimensions({ width: 1200, height: 750 }).ok, true);

  const tooSmall = validateImageDimensions({ width: 150, height: 300 });
  assert.equal(tooSmall.ok, false);
  assert.equal(tooSmall.errorCode, 'DIMENSIONS_TOO_SMALL');

  const tooBig = validateImageDimensions({ width: 5000, height: 2000 });
  assert.equal(tooBig.ok, false);
  assert.equal(tooBig.errorCode, 'DIMENSIONS_TOO_LARGE');
});
