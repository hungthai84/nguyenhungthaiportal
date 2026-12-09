import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  GLOBAL_CARD_TOKENS,
  CARD_CANONICAL_TYPES,
  CARD_SURFACE_MODES,
  CARD_ELEVATION_TIERS,
  CARD_DENSITY_TIERS,
  CARD_INTERACTION_STATES,
  computeConcentricCardRadii,
  normalizeCardType,
  resolveCardMetadata,
} from './cardSystemTokens.ts';
import { VALID_CARD_STYLES } from './themeRegistry.ts';

const ROOT = process.cwd();
const readProjectFile = (relPath: string): string =>
  fs.readFileSync(path.join(ROOT, relPath), 'utf-8');

describe('Global Card Design System — Single Source of Truth Tokens', () => {
  it('defines canonical radii, responsive paddings, gaps, border, and transition tokens', () => {
    assert.deepEqual(GLOBAL_CARD_TOKENS.radius, {
      main: 14,
      section: 14,
      subcard: 11,
      mini: 9,
    });
    assert.deepEqual(GLOBAL_CARD_TOKENS.padding, {
      desktop: 16,
      tablet: 14,
      mobile: 12,
      subcard: 12,
      mini: 10,
    });
    assert.deepEqual(GLOBAL_CARD_TOKENS.gap, {
      card: 14,
      subcard: 10,
      heading: 8,
    });
    assert.equal(GLOBAL_CARD_TOKENS.border.width, 1);
    assert.equal(GLOBAL_CARD_TOKENS.transition.durationMs, 260);
  });

  it('computes concentric card radii cleanly across customization range', () => {
    assert.deepEqual(computeConcentricCardRadii(14), {
      main: 14,
      section: 14,
      subcard: 11,
      mini: 9,
    });
    assert.deepEqual(computeConcentricCardRadii(20), {
      main: 20,
      section: 20,
      subcard: 17,
      mini: 15,
    });
    assert.deepEqual(computeConcentricCardRadii(2), {
      main: 2,
      section: 2,
      subcard: 0,
      mini: 0,
    });
  });

  it('normalizes card types and resolves deterministic metadata across all 4 hierarchy levels', () => {
    assert.equal(CARD_CANONICAL_TYPES.length, 8);
    assert.equal(CARD_SURFACE_MODES.length, 5);
    assert.equal(CARD_ELEVATION_TIERS.length, 3);
    assert.equal(CARD_DENSITY_TIERS.length, 3);
    assert.equal(CARD_INTERACTION_STATES.length, 5);

    assert.equal(normalizeCardType('info'), 'information');
    assert.equal(normalizeCardType(undefined), 'information');
    assert.equal(normalizeCardType('timeline'), 'timeline');

    const mainMeta = resolveCardMetadata({ variant: 'main' });
    assert.equal(mainMeta.level, 1);
    assert.equal(mainMeta.elevation, 'floating');
    assert.equal(mainMeta.interaction, 'static');

    const sectionMeta = resolveCardMetadata({ variant: 'info', cardType: 'information' });
    assert.equal(sectionMeta.level, 2);
    assert.equal(sectionMeta.elevation, 'elevated');
    assert.equal(sectionMeta.surface, 'glass');

    const subMeta = resolveCardMetadata({ variant: 'subcard' });
    assert.equal(subMeta.level, 3);
    assert.equal(subMeta.elevation, 'flat');
    assert.equal(subMeta.surface, 'nested');

    const miniMeta = resolveCardMetadata({ variant: 'mini' });
    assert.equal(miniMeta.level, 4);
    assert.equal(miniMeta.elevation, 'flat');
    assert.equal(miniMeta.density, 'compact');

    const disabledMeta = resolveCardMetadata({ variant: 'action', disabled: true });
    assert.equal(disabledMeta.interaction, 'disabled');

    const expandableMeta = resolveCardMetadata({ variant: 'info', expandable: true });
    assert.equal(expandableMeta.interaction, 'expandable');
  });
});

describe('Global Card Design System — CSS Consolidation & Conflict Elimination', () => {
  it('places all @import statements before any CSS rules in src/index.css', () => {
    const indexCss = readProjectFile('src/index.css');
    const lines = indexCss.split('\n');
    let sawStyleRule = false;
    for (let i = 0; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('*/')) {
        continue;
      }
      if (trimmed.startsWith('@import ')) {
        assert.equal(
          sawStyleRule,
          false,
          `Found spec-invalid @import after CSS rules at line ${i + 1}: ${trimmed}`
        );
      } else if (!trimmed.startsWith('@charset') && !trimmed.startsWith('@layer ')) {
        sawStyleRule = true;
      }
    }
  });

  it('declares responsive card tokens in tokens.css and avoids duplicate :root token conflicts', () => {
    const tokensCss = readProjectFile('src/styles/tokens.css');
    assert.match(tokensCss, /--card-radius:\s*14px/);
    assert.match(tokensCss, /--subcard-radius:\s*11px/);
    assert.match(tokensCss, /--mini-card-radius:\s*9px/);
    assert.match(tokensCss, /--card-padding:\s*12px/);
    assert.match(tokensCss, /@media\s*\(min-width:\s*768px\)[\s\S]*?--card-padding:\s*14px/);
    assert.match(tokensCss, /@media\s*\(min-width:\s*1200px\)[\s\S]*?--card-padding:\s*16px/);
    assert.match(tokensCss, /--card-gap:\s*14px/);
    assert.match(tokensCss, /--subcard-gap:\s*10px/);
    assert.match(tokensCss, /--card-heading-gap:\s*8px/);
    assert.match(tokensCss, /--card-border-width:\s*1px/);
    assert.match(tokensCss, /--card-transition-duration:\s*260ms/);

    const cardsCss = readProjectFile('src/styles/cards.css');
    assert.doesNotMatch(cardsCss, /--card-radius:\s*15px/);
    assert.doesNotMatch(
      cardsCss,
      /(?:\.page-main-card|\[data-main-card="true"\]):hover[\s\S]{0,400}?translateY\(/
    );

    const bentoCss = readProjectFile('src/styles/bento-design-system.css');
    assert.doesNotMatch(bentoCss, /--bento-radius-card:\s*15px/);
    assert.match(bentoCss, /\[data-card-level="1"\]/);
    assert.match(bentoCss, /\[data-card-level="2"\]/);
    assert.match(bentoCss, /\[data-card-level="3"\]/);
    assert.match(bentoCss, /\[data-card-level="4"\]/);
    assert.match(bentoCss, /\.global-card-grid/);

    const leatherCss = readProjectFile('src/styles/themes/cowhide-leather.css');
    assert.doesNotMatch(leatherCss, /--radius-main:\s*24px/);
    assert.doesNotMatch(leatherCss, /--radius-card:\s*22px/);
    assert.doesNotMatch(leatherCss, /--radius-subcard:\s*18px/);
  });

  it('syncs concentric corner radii in themeRuntime.ts', () => {
    const runtimeTs = readProjectFile('src/config/ui/themeRuntime.ts');
    assert.match(runtimeTs, /computeConcentricCardRadii/);
    assert.match(runtimeTs, /'--card-radius'/);
    assert.match(runtimeTs, /'--subcard-radius'/);
    assert.match(runtimeTs, /'--mini-card-radius'/);
  });
});

describe('Global Card Design System — Single Card Engine & All 18 Views Rollout', () => {
  it('enforces opt-in 3D tilt defaults and canonical metadata contract in BentoCard.tsx & CardGrid.tsx', () => {
    const bentoTsx = readProjectFile('src/components/ui/BentoCard.tsx');
    assert.match(bentoTsx, /fxMode = 'minimal'/);
    assert.match(bentoTsx, /disableTilt = true/);
    assert.match(bentoTsx, /enableTilt = false/);
    assert.match(bentoTsx, /data-card-type=/);
    assert.match(bentoTsx, /data-card-level=/);
    assert.match(bentoTsx, /data-card-surface=/);
    assert.match(bentoTsx, /data-card-elevation=/);
    assert.match(bentoTsx, /data-card-density=/);
    assert.match(bentoTsx, /data-card-interaction=/);
    assert.match(bentoTsx, /export const BentoCardHeader/);
    assert.match(bentoTsx, /export const BentoCardBody/);
    assert.match(bentoTsx, /export const BentoCardFooter/);
    assert.match(bentoTsx, /export const BentoCardSkeleton/);
    assert.match(bentoTsx, /export const BentoSubCard/);
    assert.match(bentoTsx, /export const BentoMiniCard/);

    const gridTsx = readProjectFile('src/components/ui/CardGrid.tsx');
    assert.match(gridTsx, /export const CardGrid/);
    assert.match(gridTsx, /export const CardGridItem/);
    assert.match(gridTsx, /global-card-grid/);
  });

  it('eliminates the parallel HoroscopeBentoCard engine by delegating to BentoCard', () => {
    const horoscopeTsx = readProjectFile('src/components/views/HoroscopeView.tsx');
    assert.match(horoscopeTsx, /import\s+\{\s*BentoCard\s*\}\s+from\s+'@\/components\/ui\/BentoCard'/);
    assert.doesNotMatch(horoscopeTsx, /horoscope-card-ripple/);
  });

  it('standardizes Header, Footer, and all 18 views with canonical data-card-level metadata and preserves Cowhide Leather themes', () => {
    assert.equal(VALID_CARD_STYLES.length, 2);

    const targets = [
      'src/components/layout/Header.tsx',
      'src/components/layout/Footer.tsx',
      'src/components/common/GlobalLoadingOverlay.tsx',
      'src/components/views/HomeView.tsx',
      'src/components/views/AboutView.tsx',
      'src/components/views/LetterView.tsx',
      'src/components/views/EducationView.tsx',
      'src/components/views/SkillsView.tsx',
      'src/components/views/ServicesView.tsx',
      'src/components/views/ExperienceView.tsx',
      'src/components/views/ProjectsView.tsx',
      'src/components/views/ProjectDetailView.tsx',
      'src/components/views/InterviewView.tsx',
      'src/components/views/HoroscopeView.tsx',
      'src/components/views/MemoriesView.tsx',
      'src/components/views/SystemsView.tsx',
      'src/components/views/InterfaceView.tsx',
      'src/components/views/ContactView.tsx',
      'src/components/views/AiAssistantView.tsx',
      'src/components/views/PdfView.tsx',
      'src/components/views/WallpaperView.tsx',
      'src/components/views/systems/SystemBentoCard.tsx',
      'src/components/views/interface/ThemePresetCard.tsx',
      'src/components/views/wallpaper/WallpaperGridCard.tsx',
    ];

    for (const relPath of targets) {
      const content = readProjectFile(relPath);
      assert.match(
        content,
        /data-card-level=/,
        `Expected ${relPath} to emit canonical data-card-level metadata`
      );
    }
  });
});
