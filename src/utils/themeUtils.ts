export type ThemeMode = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'world-blocs-theme';

/**
 * 保存されたテーマ設定を取得する（未設定または不正値の場合は Light テーマをデフォルトとする）
 */
export function getInitialTheme(storage?: Pick<Storage, 'getItem'> | null): ThemeMode {
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    const saved = store?.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') {
      return saved;
    }
  } catch {
    // ストレージアクセス不可環境ではデフォルトにフォールバック
  }
  return 'light';
}

/**
 * DOM要素と localStorage へテーマを適用・永続化する
 */
export function applyTheme(
  theme: ThemeMode,
  doc?: Document | null,
  storage?: Pick<Storage, 'setItem'> | null
): void {
  const targetDoc = doc ?? (typeof document !== 'undefined' ? document : null);
  if (targetDoc?.documentElement) {
    targetDoc.documentElement.setAttribute('data-theme', theme);
    targetDoc.documentElement.classList.toggle('dark', theme === 'dark');
  }
  try {
    const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
    store?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ストレージ書き込み不可時は無視
  }
}

/**
 * テーマを切り替える
 */
export function toggleThemeMode(current: ThemeMode): ThemeMode {
  return current === 'light' ? 'dark' : 'light';
}
