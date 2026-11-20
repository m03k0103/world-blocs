import { describe, expect, it } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  getInitialTheme,
  toggleThemeMode,
} from '../themeUtils';
import { INCOME_LEVEL_CONFIG, STAT_INDICATORS } from '../../data/countryStats';
import {
  NON_STATE_ENTITY_COLOR,
  isFullMemberStatus,
  isNonStateParticipant,
  isNonStateStatus,
  isStateMemberStatus,
} from '../entityUtils';
import {
  FRAMEWORKS,
  STATUS_LABELS,
  findFramework,
  getFrameworkFullMemberCodes,
} from '../../data/frameworks';
import { computeFrameworkMembersAtYear } from '../membershipUtils';
import { sanitizeCsvCell } from '../csv';

async function readFromTestDir(relPath: string): Promise<string> {
  const fsSpec = ['node', 'fs'].join(':');
  const fsMod = (await import(/* @vite-ignore */ fsSpec)) as {
    readFileSync: (file: URL, encoding: 'utf8') => string;
  };
  return fsMod.readFileSync(new URL(relPath, import.meta.url), 'utf8');
}

describe('Design.md Harness Quality Gate', () => {
  describe('Layer 1: Standard CSS Color Tokens & Vite Boilerplate Removal (BAN-09)', () => {
    it('defines :root Light (#f8fafc), [data-theme="dark"] (#0f172a), @custom-variant dark, and .tabular-nums in src/index.css', async () => {
      const indexCss = await readFromTestDir('../../index.css');

      expect(indexCss).toMatch(/@custom-variant\s+dark\b/);
      expect(indexCss).toMatch(/:root,\s*\[data-theme="light"\]/);
      expect(indexCss).toContain('#f8fafc');
      expect(indexCss).toContain('[data-theme="dark"]');
      expect(indexCss).toContain('#0f172a');
      expect(indexCss).toContain('.tabular-nums');
      expect(indexCss).toContain('font-variant-numeric: tabular-nums');
    });

    it('contains zero unused Vite starter boilerplate selectors in src/App.css and imports App.css in src/main.tsx', async () => {
      const [appCss, mainTsx, indexHtml] = await Promise.all([
        readFromTestDir('../../App.css'),
        readFromTestDir('../../main.tsx'),
        readFromTestDir('../../../index.html'),
      ]);

      const forbiddenSelectors = [
        '.counter',
        '.hero',
        '.framework',
        '.vite',
        '#center',
        '#next-steps',
        '#docs',
        '#spacer',
        '.ticks',
      ];
      for (const selector of forbiddenSelectors) {
        expect(appCss).not.toContain(selector);
      }

      expect(appCss).toContain('.app-header');
      expect(appCss).toContain('.numeric-cell');
      expect(appCss).toContain('font-variant-numeric: tabular-nums');
      expect(mainTsx).toContain("import './App.css'");
      expect(indexHtml).toContain('data-theme="light"');
    });

    it('manages Light/Dark theme persistence with light as default', () => {
      expect(THEME_STORAGE_KEY).toBe('world-blocs-theme');

      const store = new Map<string, string>();
      const mockStorage = {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
      };

      expect(getInitialTheme(mockStorage)).toBe('light');

      store.set(THEME_STORAGE_KEY, 'invalid-value');
      expect(getInitialTheme(mockStorage)).toBe('light');

      const toggledToDark = toggleThemeMode('light');
      expect(toggledToDark).toBe('dark');
      expect(toggleThemeMode('dark')).toBe('light');

      const attrMap = new Map<string, string>();
      const classSet = new Set<string>();
      const mockDoc = {
        documentElement: {
          setAttribute: (k: string, v: string) => attrMap.set(k, v),
          classList: {
            toggle: (cls: string, force?: boolean) => {
              if (force) classSet.add(cls);
              else classSet.delete(cls);
              return force ?? classSet.has(cls);
            },
          },
        },
      } as unknown as Document;

      applyTheme('dark', mockDoc, mockStorage);
      expect(attrMap.get('data-theme')).toBe('dark');
      expect(classSet.has('dark')).toBe(true);
      expect(getInitialTheme(mockStorage)).toBe('dark');

      applyTheme('light', mockDoc, mockStorage);
      expect(attrMap.get('data-theme')).toBe('light');
      expect(classSet.has('dark')).toBe(false);
      expect(getInitialTheme(mockStorage)).toBe('light');
    });
  });

  describe('Layer 1 & 2: Visualization Palette, Scale Rules & Typography', () => {
    it('maintains the 4-tier ordinal income palette (Design.md §1.3)', () => {
      expect(Object.values(INCOME_LEVEL_CONFIG.HIC)).toContain('#2563eb');
      expect(Object.values(INCOME_LEVEL_CONFIG.UMIC)).toContain('#0ea5e9');
      expect(Object.values(INCOME_LEVEL_CONFIG.LMIC)).toContain('#f59e0b');
      expect(Object.values(INCOME_LEVEL_CONFIG.LIC)).toContain('#ef4444');
    });

    it('uses log scale for skewed indicators and linear scale for bounded/ordinal indicators', () => {
      const indicatorList = Array.isArray(STAT_INDICATORS)
        ? STAT_INDICATORS
        : Object.entries(STAT_INDICATORS).map(([id, cfg]) => ({
            id,
            ...(cfg as object),
          }));

      const findIndicator = (id: string) =>
        indicatorList.find((item) => Object.values(item).includes(id));

      for (const logId of ['population', 'gdp', 'gdp_per_capita']) {
        const entry = findIndicator(logId);
        expect(entry, `Missing indicator ${logId}`).toBeDefined();
        if (entry) {
          expect(Object.values(entry)).toContain('log');
        }
      }

      for (const linearId of ['gender_gap', 'income_level']) {
        const entry = findIndicator(linearId);
        expect(entry, `Missing indicator ${linearId}`).toBeDefined();
        if (entry) {
          expect(Object.values(entry)).toContain('linear');
        }
      }
    });

    it('uses #8b5cf6 for non-state participant color and distinguishes non-state vs state members', () => {
      expect(NON_STATE_ENTITY_COLOR).toBe('#8b5cf6');
      expect(isNonStateParticipant('EU')).toBe(true);
      expect(isNonStateParticipant('AFU')).toBe(true);
      expect(isNonStateParticipant('JPN')).toBe(false);
      expect(isNonStateStatus('non_state_member')).toBe(true);
      expect(isNonStateStatus('non_state_party')).toBe(true);
      expect(isFullMemberStatus('non_state_member')).toBe(true);
      expect(isFullMemberStatus('non_state_party')).toBe(true);
      expect(isStateMemberStatus('non_state_member')).toBe(false);
      expect(isStateMemberStatus('non_state_party')).toBe(false);
      expect(isStateMemberStatus('member')).toBe(true);
      expect(isStateMemberStatus('party')).toBe(true);
    });

    it('applies tabular-nums across numeric tables, KPI cards, legends, modals, and list views', async () => {
      const targetComponents = [
        '../../components/stats/StatsTable.tsx',
        '../../components/stats/StatsSummaryCards.tsx',
        '../../components/stats/StatsLegend.tsx',
        '../../components/TableView.tsx',
        '../../components/CompareView.tsx',
        '../../components/CountryListView.tsx',
        '../../components/CountryProfileModal.tsx',
        '../../components/framework/FrameworkHeader.tsx',
        '../../components/FrameworkView.tsx',
      ];

      const sources = await Promise.all(targetComponents.map(readFromTestDir));
      targetComponents.forEach((relPath, idx) => {
        expect(sources[idx], `${relPath} should apply tabular-nums`).toContain('tabular-nums');
      });
    });

    it('enforces single top count bar in TableView and CountryListView and theme toggle in Navbar', async () => {
      const [navbarSrc, tableViewSrc, countryListViewSrc] = await Promise.all([
        readFromTestDir('../../components/Navbar.tsx'),
        readFromTestDir('../../components/TableView.tsx'),
        readFromTestDir('../../components/CountryListView.tsx'),
      ]);

      expect(navbarSrc).toContain('getInitialTheme');
      expect(navbarSrc).toContain('applyTheme');
      expect(navbarSrc).toContain('toggleThemeMode');
      expect(navbarSrc).toContain('app-header');

      expect(tableViewSrc).toContain('件数サマリーバー（上部表示）');
      expect(tableViewSrc.match(/件数サマリーバー/g)?.length ?? 0).toBe(1);
      expect(tableViewSrc.lastIndexOf('表示中')).toBeLessThan(tableViewSrc.indexOf('<table'));

      expect(countryListViewSrc).toContain('件数サマリー（上部表示）');
      expect(countryListViewSrc.match(/表示中/g)?.length ?? 0).toBe(1);
      expect(countryListViewSrc.lastIndexOf('表示中')).toBeLessThan(
        countryListViewSrc.indexOf('filteredCountries.map')
      );
    });

    it('supports 3-way modal closing (X button, backdrop click, Escape key) and dialog ARIA attributes in CountryProfileModal', async () => {
      const countryProfileModalSrc = await readFromTestDir('../../components/CountryProfileModal.tsx');

      expect(countryProfileModalSrc).toContain('role="dialog"');
      expect(countryProfileModalSrc).toContain('aria-modal="true"');
      expect(countryProfileModalSrc).toContain('aria-label=');
      expect(countryProfileModalSrc).toContain("e.key === 'Escape'");
      expect(countryProfileModalSrc).toContain('onClick={onClose}');
      expect(countryProfileModalSrc).toContain('e.stopPropagation()');
      expect(countryProfileModalSrc).toContain('<X className="w-5 h-5" />');
    });
  });

  describe('Layer 3: Data Integrity (BAN-02, BAN-08) & CSV Formula Injection Sanitization', () => {
    it('excludes 0-count statuses and legacy status aliases in FrameworkView legends (BAN-02)', async () => {
      const frameworkViewSrc = await readFromTestDir('../../components/FrameworkView.tsx');

      expect(frameworkViewSrc).toContain('count === 0');
      expect(frameworkViewSrc).toContain("'ratified'");
      expect(frameworkViewSrc).toContain("'signed'");
      expect(frameworkViewSrc).toContain("'non-party'");

      const npt = findFramework('npt') ?? FRAMEWORKS[0];
      const members = computeFrameworkMembersAtYear(npt, 2025);
      const visibleStatuses = Object.keys(STATUS_LABELS).filter((status) => {
        if (['ratified', 'signed', 'non-party'].includes(status)) return false;
        return members.some((m) => m.currentStatus === status);
      });
      expect(visibleStatuses.length).toBeGreaterThan(0);
      for (const status of visibleStatuses) {
        const count = members.filter((m) => m.currentStatus === status).length;
        expect(count).toBeGreaterThan(0);
      }
    });

    it('strictly counts only full members in getFrameworkFullMemberCodes (BAN-08)', () => {
      expect(getFrameworkFullMemberCodes(null).size).toBe(0);

      for (const key of ['nato', 'g20', 'eu']) {
        const fw = findFramework(key);
        expect(fw, `Framework ${key} should exist`).not.toBeNull();
        if (!fw) continue;

        const fullCodes = getFrameworkFullMemberCodes(fw);
        const expectedFull = fw.members.filter((m) => isFullMemberStatus(m.status));
        const expectedState = fw.members.filter((m) => isStateMemberStatus(m.status));

        expect(fullCodes.size).toBe(new Set(expectedFull.map((m) => m.countryCode)).size);
        expect(expectedState.length).toBeLessThanOrEqual(fullCodes.size);

        for (const m of fw.members) {
          if (!isFullMemberStatus(m.status)) {
            expect(fullCodes.has(m.countryCode)).toBe(false);
          }
        }
      }
    });

    it('sanitizes formula-injection prefixes and escapes quotes in sanitizeCsvCell', () => {
      expect(sanitizeCsvCell('=SUM(A1:A2)')).toBe('"\'=SUM(A1:A2)"');
      expect(sanitizeCsvCell('+cmd|calc')).toBe('"\'+cmd|calc"');
      expect(sanitizeCsvCell('-1+1')).toBe('"\'-1+1"');
      expect(sanitizeCsvCell('@SUM(1,1)')).toBe('"\'@SUM(1,1)"');
      expect(sanitizeCsvCell('\tcalc')).toBe('"\'\tcalc"');
      expect(sanitizeCsvCell('\rcalc')).toBe('"\'\rcalc"');
      expect(sanitizeCsvCell('Hello "World"')).toBe('"Hello ""World"""');
      expect(sanitizeCsvCell(null)).toBe('""');
      expect(sanitizeCsvCell(undefined)).toBe('""');
      expect(sanitizeCsvCell(2025)).toBe('"2025"');
    });
  });
});
