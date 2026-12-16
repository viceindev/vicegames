import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  MOTION_MANIFEST,
  resolveAmbientVideoEligibility,
} from '../data/motionManifest';

test('hero-citadel is the sole enabled motion slot and points to the verified local MP4 master', () => {
  const heroSpec = MOTION_MANIFEST['hero-citadel'];
  assert.equal(heroSpec.enabled, true);
  assert.equal(heroSpec.aspectRatio, '16:9');
  assert.equal(heroSpec.durationSec, 6);
  assert.equal(
    heroSpec.desktopMp4,
    '/assets/aistudio/Citadel_cinematic_animation_project_0a412687_1080p_ce7a5f0c.mp4',
  );
  assert.equal(heroSpec.desktopWebm, undefined);

  const diskPath = path.resolve(process.cwd(), 'public', heroSpec.desktopMp4.replace(/^\/+/, ''));
  assert.equal(fs.existsSync(diskPath), true);

  assert.equal(MOTION_MANIFEST['campaign-vault'].enabled, false);
  assert.equal(MOTION_MANIFEST['giftcards-vault'].enabled, false);
  assert.equal(MOTION_MANIFEST['game-worlds'].enabled, false);
});

test('resolveAmbientVideoEligibility enforces reduced motion, mobile policy, saveData, disableVideo, and fallback state', () => {
  assert.equal(
    resolveAmbientVideoEligibility({
      slotEnabled: true,
      disableVideo: false,
      effectiveReducedMotion: false,
      isMobileViewport: false,
      allowMobileVideo: false,
      saveDataEnabled: false,
      videoFailed: false,
    }),
    true,
  );

  assert.equal(
    resolveAmbientVideoEligibility({
      slotEnabled: true,
      disableVideo: false,
      effectiveReducedMotion: true,
      isMobileViewport: false,
      allowMobileVideo: false,
      saveDataEnabled: false,
      videoFailed: false,
    }),
    false,
  );

  assert.equal(
    resolveAmbientVideoEligibility({
      slotEnabled: true,
      disableVideo: false,
      effectiveReducedMotion: false,
      isMobileViewport: true,
      allowMobileVideo: false,
      saveDataEnabled: false,
      videoFailed: false,
    }),
    false,
  );

  assert.equal(
    resolveAmbientVideoEligibility({
      slotEnabled: true,
      disableVideo: true,
      effectiveReducedMotion: false,
      isMobileViewport: false,
      allowMobileVideo: false,
      saveDataEnabled: false,
      videoFailed: false,
    }),
    false,
  );

  assert.equal(
    resolveAmbientVideoEligibility({
      slotEnabled: true,
      disableVideo: false,
      effectiveReducedMotion: false,
      isMobileViewport: false,
      allowMobileVideo: false,
      saveDataEnabled: true,
      videoFailed: false,
    }),
    false,
  );

  assert.equal(
    resolveAmbientVideoEligibility({
      slotEnabled: true,
      disableVideo: false,
      effectiveReducedMotion: false,
      isMobileViewport: false,
      allowMobileVideo: false,
      saveDataEnabled: false,
      videoFailed: true,
    }),
    false,
  );
});
