# World Blocs 改善・機能拡充マスタードキュメント (Drops.md)

> 最終更新: 2026-12-12  
> 運用規約は [`GLOBAL_RULES.md`](file:///C:/Users/m03k0/.gemini/antigravity/rules/GLOBAL_RULES.md) 第3章7項、および [`Agent.md`](file:///d:/dev/World/Agent.md) に準拠します。  
> 未着手の将来構想テーマは **「Track（トラック）」** として管理し、着手・完了した個別施策単位にはその時点の最新連番を付与して **「Drop（ドロップ）」** としてアーカイブ化します。

---

## 1. 今後の改善・開発構想（Tracks ロードマップ）

| Track ID / Drop | 構想テーマ | 主な対象枠組み・機能 | 到達目標・期待価値 | ステータス |
|:---:|:---|:---|:---|:---:|
| **Track [Stats-AdvancedIndicators]** | **高次統計・安全保障・ガバナンス指標の拡充（HDI・軍事費・民主主義指数等）** | **統計指標マップの収録指標拡張**<br>- 人間開発指数（HDI / 国連開発計画 UNDP）<br>- 軍事費・防衛費（総額・対GDP比 / SIPRI基準）<br>- 民主主義指数（EIU）および報道の自由度指数（RSF）等のガバナンス指標 | 安全保障同盟（NATO等）の防衛費負担分析や、枠組み別の人間開発・ガバナンス水準の多角的比較 | **【構想】** |
| **Track [Security-ZapDastHardening]** | **OWASP ZAP DAST 検出アラート対応（CSP厳格化・ヘッダー・ルール整理）** | **2026-11-18 初回スキャン（High:0 / Medium:4 / Low:5）対応**<br>- `10055`: `index.html` CSP の `'unsafe-inline'` 削減・厳格化検討<br>- `10020` / `10021` / `10063` / `90004`: 静的ホスティング前提のヘッダー整理・CDN/プロキシ運用検討<br>- `.zap/rules.tsv`: `10055` 等のルール台帳明文化 | クライアント側 XSS 耐性強化および DAST 警告の適切なトリアージ管理 | **【計画策定済】** |

---

## 2. 各Trackの詳細

### 2-1. 【完了】Drop 40: Track [Stats-WorldBankIncomeLevels] - 世界銀行 所得水準別分類の統計マップ表示

#### 背景・課題
- 世界銀行（World Bank）の所得水準分類（Low, Lower-Middle, Upper-Middle, High Income）は、各国の経済発展段階や開発金融・援助の適用基準として世界で最も広く参照される指標である。
- 既存の連続グラデーション（人口、GDP、一人当たりGDP、GGGI）に加え、この所得水準4区分を世界地図上に明瞭なカラーで可視化し、各国際枠組み（G7, G20, ASEAN, BRICS, OECD等）における構成国がどの所得水準に属しているかをサマリー集計・比較できるようにする。

#### 実装スコープ
- **世界銀行所得水準4区分のマスタ配備**: 世界銀行公式API（FY2025/2024基準）に基づき、全205カ国・地域に `incomeLevel`（`LIC`, `LMIC`, `UMIC`, `HIC`）を付与。
- **所得グループ専用のカラーパレット**:
  - 高所得国 (High Income / HIC): ロイヤルブルー (`#2563eb`)
  - 高中所得国 (Upper Middle Income / UMIC): スカイブルー (`#0ea5e9`)
  - 低中所得国 (Lower Middle Income / LMIC): アンバー (`#f59e0b`)
  - 低所得国 (Low Income / LIC): コーラルレッド (`#ef4444`)
- **統計・指標マップ（StatsView）への統合**:
  - 指標切替タブに「所得水準（世界銀行）」を追加。
  - 所得水準選択時、4枚のサマリーカードを「HIC / UMIC / LMIC / LIC」の各国数および構成比（%）表示へ動的切替。
  - カラーバー凡例を4区分のカテゴリカル凡例チップへ切替。
  - ランキング一覧テーブルでの所得区分バッジ表示とソート・CSV出力対応。
- **国詳細モーダルへの所得区分バッジ表示**: 国プロファイルモーダルに所属所得グループを表示。

### 2-2. 【完了】Drop 39: Track [Stats-ChoroplethMap] - 統計・指標グラデーションマップの新規実装

#### 背景・課題
- 各国際枠組み（G7, G20, NATO, BRICS, EU, CPTPP等）の地政学的・経済的規模を定量的に把握するには、単なる加盟国数の比較だけでなく、人口、経済規模（名目GDP）、所得水準（一人当たりGDP）、社会指標（ジェンダーギャップ指数）を世界地図上のグラデーション（コロプレスマップ）として視覚化し、枠組み単位で抽出・集計できる仕組みが必要である。

#### 実装スコープ
- **基本4指標の収録**: 人口（国連/世界銀行）、名目GDP（IMF/世界銀行、百万USD）、一人当たり名目GDP（IMF/世界銀行、USD）、ジェンダーギャップ指数（世界経済フォーラム WEF Global Gender Gap Report、スコア 0.000〜1.000 および順位）。
- **グラデーション描画（Choropleth Map）**: 指標特性に応じたスケール変換（人口・GDP・一人当たりGDPは対数スケール、GGGIは線形スケール）により、極端な外れ値に引きずられず視認性の高いカラースケールで世界地図を塗色。
- **枠組み連動フィルタ & シェア集計**: 全世界表示に加え、任意の枠組み（34枠組み）を選択して加盟国（主権国家）のみをグラデーション抽出し、世界全体に占める人口シェア・GDPシェア、枠組み内平均、ランキング一覧・CSV出力を提供。
- **国別プロファイル統合**: 国詳細モーダル（`CountryProfileModal`）にも当該国の4指標サマリーを表示。

### 2-3. 【構想】Track [Stats-AdvancedIndicators] - 高次統計・安全保障・ガバナンス指標の拡充

#### 背景・課題
- 基本4指標に続き、安全保障同盟や地域統合体の性質をより多面的に分析するため、以下の高次指標を段階的に拡充する：
  1. **人間開発指数（HDI）**: 国連開発計画（UNDP）Human Development Report 基準（0.000〜1.000）。
  2. **軍事費・防衛費（Military Expenditure）**: SIPRI（ストックホルム国際平和研究所）基準の防衛費総額（USD）および対GDP比（%）。NATOの2%基準達成状況等の可視化に対応。
  3. **ガバナンス・民主主義指標**: 民主主義指数（EIU Democracy Index）や報道の自由度指数（RSF）など、価値観外交や体制比較に資する指標。

### 2-4. 【完了】Drop 45: Track [Eurasia-CentralAsia] - ユーラシア・中央アジア・旧ソ連圏 6枠組みの新規追加

#### 背景・課題
- 旧ソ連構成国、中央アジア、コーカサス、およびアジア地域における多国間安全保障・経済統合・信頼醸成の主要6枠組み（CIS, EAEU, CICA, GUAM, ECO, CAREC）を新規追加し、既存の CSTO・SCO とあわせてユーラシア地域の国際関係を網羅する。

#### Change Request (CR) 表
| CR ID | 枠組みID / 名称 | カテゴリ / 法的性質 | 創設・構成国・一次資料仕様 |
|:---:|:---|:---|:---|
| CR-EU-1 | `cis`<br>独立国家共同体 (CIS) | `regional` / `international_org` | 1991年12月創設、1993年1月憲章調印。本部：ミンスク。正式加盟9カ国（RUS, BLR, KAZ, KGZ, TJK, UZB, ARM, AZE, MDA）、準加盟1カ国（TKM）、脱退2カ国（GEO, UKR）。出典：cis.minsk.by、外務省 |
| CR-EU-2 | `eaeu`<br>ユーラシア経済同盟 (EAEU) | `economic` / `regional_integration` | 2014年5月29日調印、2015年1月1日発効。本部：モスクワ。正式加盟5カ国（RUS, BLR, KAZ, ARM, KGZ）、オブザーバー3カ国（MDA, UZB, CUB）。出典：eaeunion.org、外務省 |
| CR-EU-3 | `cica`<br>アジア信頼醸成措置会議 (CICA) | `security` / `political_dialogue` | 1992年提唱、1999年外相会合、2002年首脳会議。本部：アスタナ。正式加盟28カ国、オブザーバー国（JPN, USA等）。出典：s-cica.org、外務省 |
| CR-EU-4 | `guam`<br>民主主義と経済発展のための機構-GUAM | `regional` / `international_org` | 1997年10月設立、2001年ヤルタ憲章、2006年国際機関化。本部：キーウ。正式加盟4カ国（GEO, UKR, AZE, MDA）、脱退1カ国（UZB）。出典：guam-organization.org、外務省 |
| CR-EU-5 | `eco`<br>経済協力機構 (ECO) | `economic` / `international_org` | 1985年設立（原加盟：IRN, PAK, TUR）、1992年拡大。本部：テヘラン。正式加盟10カ国（IRN, PAK, TUR, AFG, AZE, KAZ, KGZ, TJK, TKM, UZB）。出典：eco.int、外務省 |
| CR-EU-6 | `carec`<br>中央アジア地域経済協力 (CAREC) | `economic` / `political_dialogue` | 1997年創設（ADB主導）。事務局：マニラ（ADB内）。参加11カ国（AFG, AZE, GEO, KAZ, KGZ, MNG, PAK, CHN, TJK, TKM, UZB）。出典：carecprogram.org、ADB |



### 2-4. 【計画策定済】Track [Security-ZapDastHardening] - OWASP ZAP DAST 検出アラート対応

#### 背景・課題
- 2026-11-18 に初回実施した `OWASP ZAP DAST Scan`（Run ID: `44312590906`, `baseline` モード）において、**High リスクは 0 件（PASS）** であった一方、**Medium 4件・Low 5件** のアラートが検出された。
- 静的サイト（GitHub Pages / ローカル `vite preview`）の制約に起因するレスポンスヘッダー系警告と、アプリケーション側で改善可能な CSP 設定を切り分けて計画的に対応・管理する。

#### 検出アラートと対応計画 (CR 表)
| CR ID | 対象 Plugin ID / リスク | 検出内容 | 対応方針 |
|:---:|:---|:---|:---|
| CR-SEC-1 | `10055` (Medium) | `CSP: script-src unsafe-inline` / `style-src unsafe-inline`（2件） | `index.html` の `<meta http-equiv="Content-Security-Policy">` について、インラインスクリプト／スタイルの排除またはハッシュ化による `'unsafe-inline'` 削減可否を検証・対応する。 |
| CR-SEC-2 | `10055` (Medium) | `CSP: Failure to Define Directive with No Fallback`（`frame-ancestors` 未定義, 2件） | `<meta>` タグによる CSP では仕様上 `frame-ancestors` を指定できないため、`.zap/rules.tsv` に `10055\tWARN` を明記し、将来的に HTTP レスポンスヘッダー制御可能なホスティングへ移行する際の対応項目とする。 |
| CR-SEC-3 | `10020` (Medium)<br>`10021`, `10063`, `90004` (Low) | `X-Frame-Options`, `X-Content-Type-Options`, `Permissions-Policy`, `CORP`/`COEP`/`COOP` 未設定 | ローカル `vite preview` および GitHub Pages 標準環境ではサーバーレスポンスヘッダーを変更できないため、`.zap/rules.tsv` で `WARN` 扱いを維持し、CDN/リバースプロキシ併用時に付与を検討する。 |
---

## 3. 実装済 Drop一覧（Drop 1 〜 Drop 51）

| Drop ID | 完了日 | 施策名 | 主な変更対象 | 到達成果・定量数値 |
|:---:|:---:|:---|:---|:---|
| **Drop 51** | 2026-12-12 | **Track [Infra-OrgTransfer]: リポジトリの Organization (`sibw-dev`) 移管 & GitHub Pages 廃止** | `README.md`, `.github/workflows/deploy.yml` (削除), GitHub リポジトリ設定 | `m03k0103/world-blocs` ➔ `sibw-dev/world-blocs` へ移管、`origin` 更新、README を Cloudflare Pages 手順へ更新、GitHub Pages 用ワークフロー `deploy.yml` 削除と GitHub Pages 無効化（Cloudflare Pages へ一本化）、Cloudflare Pages プロジェクトを `sibw-dev/world-blocs` 接続の新規 `world-blocs-org`（`world-blocs-org.pages.dev`）へ作り直し `blocs.sibw.dev` を付け替え・旧プロジェクト `world-blocs` を削除、制作者リンク（`m03k0103`）は個人ポートフォリオとして維持 |
| **Drop 50** | 2026-12-11 | **Track [Infra-CloudflarePagesMigration]: Cloudflare Pages (`blocs.sibw.dev`) 独自ドメイン公開 & ルートパス統一** | `vite.config.ts`, `index.html`, `src/App.tsx`, `public/_headers`, `public/404.html` (削除), `functions/_middleware.ts`, `scripts/generate-ogp.py`, `public/ogp.png`, `zap-dast.yml`, `run-zap-scan.*`, `routing.test.ts` | Vite `base: '/'` 統一＆`404.html` 撤去による SPA 自動フォールバック対応、`canonical`/`og:url`/`og:image`・静的OGP画像の `https://blocs.sibw.dev/` 更新、フッターへ `sibw.dev` ポータルリンク＆姉妹ツール（`giin.sibw.dev`, `pmhub.sibw.dev`）URL同期、`public/_headers`（`https://:project.pages.dev/*`）＋`functions/_middleware.ts` による `.pages.dev` 専用 `X-Robots-Tag: noindex, nofollow` 付与、全公開ファイル < 0.5 MiB（25 MiB上限クリア）、Vitest 9ファイル68件PASS・oxlint 0警告・ビルド成功 |
| **Drop 49** | 2026-12-06 | **Track [Growth-ShareAndOgp]: SNSシェア対応・URL直リンク共有・OGP設定・相互送客フッター実装** | `routing.ts`, `useAppRouter.ts`, `App.tsx`, `Navbar.tsx`, `FrameworkView.tsx`, `StatsView.tsx`, `CountryProfileModal.tsx`, `ShareUrlButton.tsx`, `translations.ts`, `index.html`, `scripts/generate-ogp.py`, `public/ogp.png`, `functions/_middleware.ts`, `functions/ogpMeta.ts`, `routing.test.ts` | 国モーダル（`?country=`）・統計指標/枠組み（`?indicator=&f=`）・タイムライン年/表示タブ（`?year=&tab=`）のURL同期＆初期復元、ワンクリックURLコピーボタン＆トースト通知、1200x630静的OGP画像（`public/ogp.png`）＆メタタグ設定、Cloudflare Pages Functions `HTMLRewriter`動的OGPミドルウェア（40枠組み/217エンティティ対応）、フッターへ制作者（`m03k0103`）＆姉妹ツール（`Giin`, `PMHub`）導線追加、Vitest 9ファイル68件PASS・oxlint 0警告・ビルド成功 |
| **Drop 48** | 2026-11-14 | **Design.md (Design Harness SSoT) & GLOBAL_RULES.md §6 準拠改修** | `src/index.css`, `src/App.css`, `src/main.tsx`, `index.html`, `src/utils/themeUtils.ts`, `src/components/Navbar.tsx`, `src/components/*View.tsx`, `src/components/stats/*`, `src/components/CountryProfileModal.tsx`, `src/components/framework/FrameworkHeader.tsx`, `src/utils/__tests__/designHarness.test.ts` | 第1〜4層統合準拠完了。`:root, [data-theme="light"]` (`#f8fafc`) / `[data-theme="dark"]` (`#0f172a`) 標準カラートークン・`@custom-variant dark`・Light/Dark 切替（`localStorage` 永続化・デフォルト `'light'`）実装、Vite 初期ボイラープレート撤去（`BAN-09`）、全数値/KPI/順位/日付/構成比列へ `tabular-nums` 徹底適用、重複ボトム件数バー整理、モーダル3経路閉鎖（`×` / 背景 / `Escape`）+ ARIA 属性強化、Design Quality Gate テスト（12件）追加、全9ファイル64件テストPASS・`lint` 警告0件・`build` エラー0件達成 |
| **Drop 47** | 2026-11-14 | **Track [CodeRefactor-Phase5]: 既存フック・ヘルパー統一 & ユニットテスト拡充** | `CompareView.tsx`, `TableView.tsx`, `CountryListView.tsx`, `routing.ts`, `src/utils/__tests__/routing.test.ts`, `entityUtils.test.ts` | `CompareView` へ `findFramework`・`getFrameworkFullMemberCodes` 適用、`TableView` へ `useTableFilterSort` 移行＆重複 `getEntityTypeBadge` 削除、`getLocalizedName` の全画面統一、`routing.ts`・`entityUtils.tsx` テスト10件追加（計52テスト100%合格）、oxlint 0警告、本番ビルド成功 |
| **Drop 46** | 2026-11-13 | **Track [CodeRefactor-Phase4]: 時系列ステータス遷移ロジック抽出 & countries.ts データ/ロジック分離** | `membershipUtils.ts`, `FrameworkHeader.tsx`, `FrameworkView.tsx`, `countriesData.ts`, `countryUtils.ts`, `countries.ts`, `src/utils/__tests__/*` | `FrameworkView`（503行➔321行）から時系列ステータス計算を純粋関数 `membershipUtils.ts` へ抽出しヘッダーを `FrameworkHeader.tsx` へ分離、`countries.ts`（1,966行）を純粋データ（`countriesData.ts`）とルックアップロジック（`countryUtils.ts`）へ分離（完全後方互換）、新規12テスト追加（計42テスト100%合格）、oxlint 0警告、本番ビルド成功 |
| **Drop 45** | 2026-11-08 | **Track [Eurasia-CentralAsia]: ユーラシア・中央アジア・旧ソ連圏 6枠組みの新規追加 & ファクトチェック精緻化（CIS, EAEU, CICA, GUAM, ECO, CAREC）** | `src/data/frameworksData.ts`, `src/components/CompareView.tsx`, `src/utils/__tests__/frameworkUtils.test.ts` | 旧ソ連・中央アジア・ユーラシア主要6枠組み追加（全34→40枠組み）、CICA正式29カ国（LAO昇格）/オブザーバー9カ国（SAU追加）、EAEUオブザーバー4カ国（IRN追加）、GUAMオブザーバー（TUR, LVA）/パートナー（JPN, USA）厳格分離、CISモルドバ脱退通告（2026年4月通告・2027年発効）およびウクライナ法的地位注記、ECO北キプロスおよびCARECアフガニスタン注記完備、Vitest 30件合格、oxlint 0警告、本番ビルド成功 |
| **Drop 44** | 2026-11-08 | **Track [DevOps-PortManagement]: ポート5173強制終了廃止・専用ポート(8006/8056)対応・二重起動再利用・自PID安全停止** | `start.bat`, `stop.bat`, `scripts/port_helper.cjs`, `.gitignore` | ポート5173無差別Kill完全廃止、Orchestration ports.json参照＆空きポート探索（8006➔8056➔8057-8099）、二重起動時の既存サーバー再利用（挙動1）、.server_port/.server_pidファイル管理、自身PIDのみの安全停止（他プロジェクトプロセス保護）、Vitest 30件合格、oxlint 0警告、本番ビルド成功 |
| **Drop 43** | 2026-11-07 | **Track [CodeRefactor-Phase3]: 状態管理・共通テーブルフック & ユニットテスト基盤(Vitest)導入** | `useAppRouter.ts`, `useTableFilterSort.ts`, `App.tsx`, `StatsTable.tsx`, `package.json`, `src/utils/__tests__/*` | useAppRouterによるApp.tsxのルーティング・URL同期カプセル化（179行➔117行）、ジェネリックなuseTableFilterSortフック新設、Vitestテスト基盤構築＆コアユーティリティ（csv, date, statsFormatters, frameworkUtils）の30テストケース100%合格、oxlint 0警告、本番ビルド成功 |
| **Drop 42** | 2026-11-07 | **Track [CodeRefactor-Phase2]: データ層・メタデータ・ロジックの3層分離 & 地図コンポーネント構造刷新** | `frameworksData.ts`, `frameworkLabels.ts`, `frameworkUtils.ts`, `statIndicators.ts`, `countryStatsData.ts`, `statsFormatters.ts`, `useSvgZoomPan.ts`, `MapTooltip.tsx`, `MapEntityBadges.tsx`, `WorldMap.tsx` | frameworksおよびcountryStatsの純粋データ・UIラベル定義・検索計算ロジックの3層分離（完全後方互換）、WorldMap（622行➔387行）のズームパンフック抽出（useSvgZoomPan）・any型排除・ツールチップ/バッジのサブコンポーネント化、oxlint 0警告、本番ビルド成功 |
| **Drop 41** | 2026-11-07 | **Track [CodeRefactor-Phase1]: UIクリーンアップ・責務分離（StatsView分割・CSV共通化・i18nヘルパー）** | `src/utils/csv.ts`, `src/utils/i18nUtils.ts`, `src/components/stats/*`, `src/components/StatsView.tsx`, `src/components/TableView.tsx` | CSV出力＆Formula Injectionサニタイズ処理の共通化、多言語引当ヘルパー導入、StatsView（1,051行➔185行、-82%）をカスタムフック（useStatsAggregation）および4つの単一責任サブコンポーネント（Tabs, SummaryCards, Legend, Table）に完全分離、oxlint 0警告、本番ビルド成功 |
| **Drop 40** | 2026-10-31 | **Track [Stats-WorldBankIncomeLevels]: 世界銀行 所得水準別分類（LIC / LMIC / UMIC / HIC）の統計マップ表示** | `countryStats.ts`, `StatsView.tsx`, `CountryProfileModal.tsx`, `types/index.ts`, `translations.ts` | 世界銀行公式API基準の4段階所得区分（高所得70、高中所得54、低中所得54、低所得27）マスタ配備、カテゴリカル配色（HIC:青, UMIC:水色, LMIC:黄, LIC:赤）、4区分動的サマリーカード（国数・構成比%）、カテゴリカル凡例チップ、テーブルバッジ表示・CSV出力、国プロファイルモーダル統合、oxlint 0警告、本番ビルド成功 |
| **Drop 39** | 2026-10-31 | **Track [Stats-ChoroplethMap]: 統計・指標グラデーションマップ（人口・GDP・一人当たりGDP・ジェンダーギャップ指数）の新規実装** | `countryStats.ts`, `StatsView.tsx`, `WorldMap.tsx`, `CountryProfileModal.tsx`, `Navbar.tsx`, `App.tsx`, `routing.ts` | 人口・名目GDP・一人当たりGDP・ジェンダーギャップ指数の世界約200カ国マスタ配備、対数/線形スケールによるコロプレスマップ描画、34枠組み抽出フィルタ & 人口/GDP世界シェア集計、国詳細モーダルへの統計カード統合、URL `/stats` ルーティング、oxlint 警告0件、本番ビルド成功 |
| **Drop 38** | 2026-10-25 | **Track [UI-StateVsNonStateParticipants]: 凡例ゼロ件非表示 & 国家・非国家参加者（State vs Non-State）の分離表示** | `frameworks.ts`, `types/index.ts`, `FrameworkView.tsx`, `TableView.tsx`, `CountryProfileModal.tsx`, `WorldMap.tsx` | 凡例の0件ステータス完全非表示、EU（EUR）・AU（AFU）等非国家参加者の参加国除外、ステータス型の細分化（non_state_member, non_state_party）によるデータモデル刷新 & モーダル・凡例・一覧・地図の全画面ステータス完全同期、oxlint 警告0件、本番ビルド成功 |
| **Drop 37** | 2026-10-18 | **Track [CodeQuality-Refinement]: Schema 2.0 連携バグ修正・静的解析警告解消・UI/バンドル最適化** | `TableView.tsx`, `CompareView.tsx`, `CountryListView.tsx`, `FrameworkView.tsx`, `CountryProfileModal.tsx`, `FrameworkCombobox.tsx`, `LanguageContext.tsx`, `routing.ts`, `vite.config.ts`, `package.json` | 歴史的主体（SUN, DDR, CSK）のテーブル一覧・比較画面正常表示、参加枠組み数厳格カウント、Escape/背景閉鎖対応、`oxlint` 警告ゼロ化（1,132件➔0件）、Vite チャンク分割によるバンドル最適化（単一633kB➔vendor 218kB, d3 21kB, app 393kB） |
| **Drop 36** | 2026-10-18 | **Track [UI-CategoryRedesign]: カテゴリ体系の再編・スリム化 & 所属枠組みの適正化** | `src/data/frameworks.ts`, `src/types/index.ts` | 5大カテゴリ表示名の簡潔化（安全保障、経済・通商、地域統合、首脳・戦略対話、国際法・条約）、Quad・Pax Silica・WAICO の「首脳・戦略対話」への再配置（各カテゴリ枠組み数：8, 10, 4, 7, 5） |

| **Drop 35** | 2026-10-17 | **Track [IR-RigorousDataModel] (Phase 4): 全34枠組みへの展開・データ整合性検証** | `src/data/frameworks.ts` | 全34枠組みへの `frameworkType` 設定完了（treaty:12, international_org:6, regional_integration:5, summit_forum:5, political_dialogue:6）。全1,090レコードの整合性検証（異常値 0 件） |
| **Drop 34** | 2026-10-17 | **Track [IR-RigorousDataModel] (Phase 3): 地図・テーブル・モーダルの Schema 2.0 対応** | `WorldMap.tsx`, `TableView.tsx`, `CountryProfileModal.tsx` | 歴史的主体（SUN, DDR, CSK, YUG）の後継国ポリゴン描画・ツールチップ表示、参加主体種別バッジ、`negotiationsApproved` 表示、国家継承解説ボックスの実装 |
| **Drop 33** | 2026-10-16 | **Track [IR-RigorousDataModel] (Phase 2): 代表的枠組みでの先行データモデル移行** | `src/data/frameworks.ts`, `src/utils/date.ts` | ワルシャワ条約機構の歴史的主体（SUN, DDR, CSK）移行、EU候補国の交渉合意・交渉開始の分離、G7/G20/パリ協定/Pax Silica の `EUR`・`AFU` 主体種別明示 |
| **Drop 32** | 2026-10-16 | **Track [IR-RigorousDataModel] (Phase 1): スキーマ拡張 & 歴史的主体マスタ新設** | `src/types/index.ts`, `src/data/historicalEntities.ts`, `src/data/countries.ts` | `EntityType`、`StateSuccession`、`HistoricalEntity`（ISO 3166-3 準拠）、`FrameworkType`、`negotiationsApproved`、`getEntity(code)` ヘルパーの新設 |
| **Drop 31** | 2026-10-16 | **Track [Perf-TopoJSON]: 世界地図 TopoJSON データのバンドル内包 & 一元化** | `WorldMap.tsx`, `src/data/countries-110m.json` | `public/data` と `docs/data` の重複 JSON を廃止し `src/data/` に集約。非同期 fetch を同期 import へ変更し初期描画の通信待機を解消 |
| **Drop 30** | 2026-10-15 | **Track [FactCheck-EuropeAmericas]: ファクトチェック第5弾（欧州・米州・通商 8枠組み）** | `src/data/frameworks.ts` | EU(27), EEA(30), OECD(38), USMCA(3), メルコスール(5), 太平洋同盟(4), AFTA(11), GAFTA(18), OSCE(57) の一次資料突合と `sources` 配備（全34枠組み配備完了） |
| **Drop 29** | 2026-10-15 | **Track [FactCheck-RegionalEurasia]: ファクトチェック第4弾（中東・ユーラシア 5枠組み）** | `src/data/frameworks.ts` | ワルシャワ条約機構(6), SCO(10), アラブ連盟(22), AZEC(11), 平和協議会(28) の一次資料突合と `sources` 配備 |
| **Drop 28** | 2026-10-15 | **Track [FactCheck-AsiaPacific]: ファクトチェック第3弾（アジア太平洋・先端外交 6枠組み）** | `src/data/frameworks.ts` | CPTPP(12), RCEP(15), APEC(21), ASEAN(11), Pax Silica(25), WAICO(37) の寄託政府・公式記録突合と `sources` 配備 |
| **Drop 27** | 2026-10-15 | **Track [FactCheck-Treaties]: ファクトチェック第2弾（国連条約・環境・軍縮・司法 6枠組み）** | `src/data/frameworks.ts` | パリ協定(194), NPT(192), TPNW(16), ICC(38), UNCLOS(40), P5(5) の国連条約局（UNTC）等公式記録突合と `sources` 配備 |
| **Drop 26** | 2026-10-15 | **Track [FactCheck-Summits]: ファクトチェック第1弾（主要首脳サミット 6枠組み）** | `src/data/frameworks.ts` | G7(8), G20(21), AUKUS(3), Quad(4), Five Eyes(5), BRICS(10) の各国政府公式記録突合と `sources` 配備 |
| **Drop 25** | 2026-10-14 | **Track [Security-CSTO]: CSTO アルメニア参加凍結注記 & 議会オブザーバー追加** | `src/data/frameworks.ts` | アルメニアの2024年2月活動停止注記追加、CSTO議会会議オブザーバー（AFG, SRB）の記録整備、外務省資料リンク追加 |
| **Drop 24** | 2026-10-14 | **Track [Data-Integrity]: 正式加盟・メンバー数の厳格カウントルール適用** | `FrameworkView.tsx`, `Agent.md` | ヘッダーの「参加国・地域」数から候補国・オブザーバー・脱退国等を除外し、現行の正式メンバー数のみを集計する仕様へ修正 |
| **Drop 23** | 2026-10-14 | **Track [Peace-Board]: 平和協議会（Board of Peace）の新規追加** | `src/data/frameworks.ts`, `src/data/countries.ts` | 第34番目の枠組みとして平和協議会（28カ国・地域）を追加、コソボ（`XKX`）マスタ追加 |
| **Drop 22** | 2026-10-13 | **Track [Security-Alliances]: NATO データ精度向上 & 一次資料リンク機能新設** | `src/data/frameworks.ts`, `src/types/index.ts`, `FrameworkView.tsx` | 候補国（GEO, BIH）日付補完、ギリシャ・スペイン注記補完、`sources` フィールドとリンク表示UIの新設 |
| **Drop 21** | 2026-10-13 | **Track [UI-Legend]: 凡例カテゴリ・ステータス視認性最適化** | `src/data/frameworks.ts`, `WorldMap.tsx`, `FrameworkView.tsx` | `member` (`#2563eb`)、`party` (`#4f46e5`)、`participating_state` (`#0284c7`) の配色分離と凡例からの互換エイリアス除外 |
| **Drop 20** | 2026-10-13 | **Track [Platform-UI]: トップヘッダー・フッターの表示スリム化** | `Navbar.tsx`, `src/i18n/translations.ts` | Navbar の不要バッジと重複検索欄を削除、フッター表記を `World Blocs 2026` に変更 |
| **Drop 19** | 2026-10-13 | **Track [Platform-UI]: 枠組み選択コンボボックス（検索＋選択UI）実装** | `FrameworkCombobox.tsx`, `FrameworkView.tsx`, `CompareView.tsx` | インクリメンタル検索とキーボード操作に対応したカスタムコンボボックスの実装 |
| **Drop 18** | 2026-10-12 | **Track [Treaty-Law]: 国際条約・国際法5枠組みのファクトチェック & 新スキーマ移行** | `src/data/frameworks.ts` | NPT, TPNW, ICC, UNCLOS, P5 の新日付スキーマ移行完了（全33枠組みから旧 `*Year` プロパティを排除） |
| **Drop 17** | 2026-10-12 | **Track [Trade-Econ]: 経済統合・地域協力15枠組みの再整理 & 新スキーマ移行** | `src/data/frameworks.ts` | CPTPP, RCEP, ASEAN, BRICS, SCO, APEC, アラブ連盟, OECD, USMCA, メルコスール等の新日付スキーマ移行と事実関係修正 |
| **Drop 16** | 2026-10-12 | **Track [Platform-UI]: 地図UI改善（地域組織・地図未表示国の左上集約）** | `WorldMap.tsx` | 地図下部にあった小島嶼国リストを左上の地域組織バナー下に統合し、リスト形式へ整理 |
| **Drop 15** | 2026-10-12 | **Track [Platform-UI]: リスト表示UI改善（動的ステータスフィルタ & 件数上部配置）** | `TableView.tsx`, `CountryListView.tsx` | 当該枠組みに存在するステータスのみを選択肢に表示し、表示件数バーをテーブル上部に配置 |
| **Drop 14** | 2026-10-12 | **Track [New-Blocs]: 新興協力枠組み（Pax Silica & WAICO）のデータ是正** | `src/data/frameworks.ts` | Pax Silica への `EUR` 追加、オランダ・台湾のステータス整理、WAICO の非条約 `ratified` 排除 |
| **Drop 13** | 2026-10-12 | **パリ協定（気候変動）の国連公式記録（UNTC）同期** | `src/data/frameworks.ts` | 国連条約局記録に基づき全198参加者（194締約当事者、未批准3、脱退1）の日付・ステータスを整備 |
| **Drop 12** | 2026-10-12 | **国際規格 ISO 3166-1 alpha-3 統一 & 地図脱落防止UI** | `src/data/countries.ts`, `WorldMap.tsx` | 非公式コード（C630等）を正式ISOコード（PRI等）に統一、地域統合体・微小国のフローティング表示実装 |
| **Drop 11** | 2026-10-12 | **安全保障・首脳外交 10枠組みの公式記録に基づく再整理** | `src/data/frameworks.ts` | NATO, OSCE, CSTO, ワルシャワ条約機構, EU, G7, G20, AUKUS, Quad, Five Eyes の寄託記録同期、G20 への `EUR`・`AFU` 追加 |
| **Drop 10** | 2026-10-12 | **プロジェクト共通修正ルールの策定 & `Agent.md` への反映** | `Agent.md` | 一次資料基準、締約国と適用領域の区別、脱退通告と発効の分離、推測日付排除等のデータ編集ルールを定義 |
| **Drop 9** | 2026-10-12 | **加盟国日付スキーマの Year サフィックス撤廃 & String型化** | `src/types/index.ts`, `src/utils/date.ts` | 数値型 `*Year` を廃止し `yyyy`/`yyyymm`/`yyyymmdd` 文字列型の日付フィールドと日付パース関数を新設 |
| **Drop 8** | 2026-10-11 | **先端枠組み比較（WAICO × Pax Silica）& ユニークURLルーティング実装** | `App.tsx`, `CompareView.tsx` | `/compare/:frameworkA/:frameworkB` のURL同期および比較プリセットの追加 |
| **Drop 7** | 2026-10-11 | **セキュリティ強化 & SPA ルーティング・ベースパス修正** | `index.html`, `TableView.tsx`, `vite.config.ts` | CSV Formula Injection 対策サニタイズ、CSPメタタグ設定、GitHub Pages 用 `base: '/world-blocs/'` 設定 |
| **Drop 6** | 2026-10-05 | **UI 日英バイリンガルローカライズ & 言語切替機能実装** | `LanguageContext.tsx`, `src/i18n/translations.ts` | 全UIコンポーネントの日英二言語切替機能実装（デフォルト言語：日本語） |
| **Drop 5** | 2026-10-05 | **タイムライン表示・ステータス優先順位の適正化** | `FrameworkView.tsx`, `TimelineSlider.tsx` | 候補国・オブザーバーが申請年以前に表示される不具合を修正し、ステータス優先順位を定義 |
| **Drop 4** | 2026-10-04 | **経済協力・地域貿易枠組み拡充 & 比較プリセット整備** | `src/data/frameworks.ts`, `CompareView.tsx` | OECD, USMCA, メルコスール, 太平洋同盟, AFTA, EEA, GAFTA の追加と比較プリセット整備 |
| **Drop 3** | 2026-10-04 | **国際枠組み拡充 & 直接URLルーティング（404 Redirect）実装** | `src/data/frameworks.ts`, `public/404.html` | ICC, APEC, アラブ連盟, UNCLOS, P5 の追加、GitHub Pages SPA 用 404 リダイレクト実装 |
| **Drop 2** | 2026-10-03 | **GitHub Pages 公開設定 & ローカル実行環境整備** | `vite.config.ts`, `start.bat`, `stop.bat` | `outDir: 'docs'` ビルド設定、起動・停止用バッチファイル整備 |
| **Drop 1** | 2026-10-03 | **プロジェクト初期化 & 国際関係データベース構築** | `src/` 全般 | Vite + React 19 + TypeScript + Tailwind CSS による SPA 構築、初期8枠組みの実装 |

---

## 4. アーカイブ：実装済み一覧（詳細）

| Track ID | 構想テーマ | 技術仕様・変更詳細 | 到達成果 | 対応 Drop |
|:---:|:---|:---|:---|:---:|
| **Track [Infra-OrgTransfer]** | **リポジトリの Organization (`sibw-dev`) 移管 & GitHub Pages 廃止** | - **移管**: `m03k0103/world-blocs` を Organization `sibw-dev` へ移管し、ローカル `origin` を `https://github.com/sibw-dev/world-blocs.git` に更新。<br>- **README 更新**: 「GitHub Pages での公開手順」を「Cloudflare Pages での公開手順」へ置換し、リモート URL を更新。<br>- **GitHub Pages 廃止**: Drop 50 で `base: '/'` 化したため `/world-blocs/` 配下では表示できなくなった GitHub Pages 配信と、`main` プッシュごとに起動していた `.github/workflows/deploy.yml` を削除し、Cloudflare Pages（`blocs.sibw.dev`）へ一本化。<br>- **Cloudflare Pages プロジェクトの再作成**: Pages は接続先リポジトリを付け替えられず、移管後は旧プロジェクト（`m03k0103/world-blocs` 接続）が新規コミットを受け取れなかったため、`sibw-dev/world-blocs` 接続の新規プロジェクト `world-blocs-org` を作成（Build command `npm run build` / 出力 `docs`）。初回デプロイ成功後に `blocs.sibw.dev` を新プロジェクトへ付け替え（CNAME は `world-blocs-org.pages.dev`）、旧プロジェクト `world-blocs` を削除。`blocs.sibw.dev` の 200 OK・`noindex`（`.pages.dev` のみ）・動的 OGP を再実測。<br>- **維持した参照**: フッターの制作者リンク `m03k0103`（個人ポートフォリオ）と `Drops.md` 履歴内の記述。 | 運用リポジトリの Organization 一元化、デプロイ経路の一本化（Cloudflare Pages のみ） | **Drop 51** |
| **Track [Infra-CloudflarePagesMigration]** | **Cloudflare Pages (`blocs.sibw.dev`) 独自ドメイン公開 & ルートパス統一** | - **ルートパス `/` 統一**: `vite.config.ts` の `base` を `'/'` に変更し、Cloudflare Pages の自動 SPA フォールバックを有効化するため `public/404.html` を削除。ZAP DAST 対象URLも `http://127.0.0.1:8006/` に更新。<br>- **OGP / canonical / 画像更新**: `index.html` と `scripts/generate-ogp.py` を `https://blocs.sibw.dev/` 基準へ更新し、`public/ogp.png`（1200x630px）を再生成。<br>- **ポータル・姉妹ツール導線**: `src/App.tsx` フッターへ `sibw.dev` リンクを追加し、姉妹ツールリンクを `https://giin.sibw.dev/` / `https://pmhub.sibw.dev/` へ更新。<br>- **`.pages.dev` インデックス防止**: `public/_headers`（`https://:project.pages.dev/*`）および `functions/_middleware.ts` 全返却経路にて `.pages.dev` のみ `X-Robots-Tag: noindex, nofollow` を付与（`blocs.sibw.dev` には非付与）。 | Cloudflare Pages 本番運用・独自ドメイン `blocs.sibw.dev` 最適化、`*.pages.dev` 重複インデックス防止、動的OGP連携 | **Drop 50** |
| **Track [Growth-ShareAndOgp]** | **SNSシェア対応・URL直リンク共有・OGP設定・相互送客フッター実装** | - **URL直リンク共有 & 状態同期**: `routing.ts` と `useAppRouter.ts` を拡張し、全モードの国モーダル（`?country=`）、統計マップの指標/対象枠組み（`?indicator=&f=`）、枠組みビューの表示年/地図・リスト切替（`?year=&tab=`）をリアルタイム同期・`popstate`復元・初期表示復元、および動的 `document.title` 更新を実装。<br>- **ワンクリックURL共有UI**: `ShareUrlButton.tsx`（クリップボードAPI＋フォールバック）を `Navbar.tsx`・`CountryProfileModal.tsx` に配置し、`App.tsx` でトースト通知を表示。<br>- **静的OGP画像 & メタタグ**: `scripts/generate-ogp.py`（TopoJSONシルエット＋Pillow 2xスーパーサンプリング）で `public/ogp.png`（1200x630px）を生成し、`index.html` へ OGP / `twitter:card`（`summary_large_image`）を設定。<br>- **動的OGPミドルウェア**: `functions/_middleware.ts` および `functions/ogpMeta.ts` で Cloudflare Pages Functions の `HTMLRewriter` を使い、クローラアクセス時に対象枠組み・比較・統計・国名へ `og:title` / `og:description` 等を動的書換。<br>- **相互送客フッター**: `App.tsx` フッターへ制作者ポートフォリオ（`m03k0103`）および姉妹ツール（`Giin`, `PMHub`）導線を追加。 | 特定切り口のSNS直リンク共有、X/note等でのリッチカード表示、姉妹ツール間の相互送客導線確立（68テストPASS） | **Drop 49** |
| **Track [Design-HarnessSSoT]** | **Design.md (Design Harness SSoT) & GLOBAL_RULES.md §6 準拠改修** | - **第1層 標準カラートークン & テーマ切替**: `src/index.css` に `:root, [data-theme="light"]` (`#f8fafc`) / `[data-theme="dark"]` (`#0f172a`)・`@custom-variant dark`・`.tabular-nums` を配備し、`src/utils/themeUtils.ts` および `Navbar.tsx` で Light/Dark 切替（`localStorage` 永続化・デフォルト `'light'`）を実装。<br>- **Vite ボイラープレート撤去 (`BAN-09`)**: `src/App.css` の未使用初期スタイルを削除し、`src/main.tsx` で読み込みを整備。<br>- **数値等幅化 & UI/アクセシビリティ強化**: 全数値・KPI・順位・日付・構成比列へ `tabular-nums` を適用、重複ボトム件数バーを整理、`CountryProfileModal.tsx` に `role="dialog"` / `aria-modal="true"` / `aria-label` を付与。<br>- **品質ゲートテスト追加**: `src/utils/__tests__/designHarness.test.ts`（12件）を新設。 | Light/Dark テーマ統一、表・KPI 数値の視認性・アクセシビリティ基準準拠、品質ゲート自動化（計64テスト合格） | **Drop 48** |
| **Track [CodeRefactor-Phase5]** | **既存フック・ヘルパー統一 & ユニットテスト拡充** | - **CompareView の統一**: `FRAMEWORKS.find` / 自前構成員抽出を `findFramework` / `getFrameworkFullMemberCodes` へ置換し、多言語名取得を `getLocalizedName` に統一。<br>- **TableView の統一**: ローカル重複の `getEntityTypeBadge` を削除して `entityUtils.tsx` へ統一し、検索・ソート状態管理を `useTableFilterSort` フックへ移行。<br>- **CountryListView の統一**: 多言語名表示を `getLocalizedName` へ統一。<br>- **テスト容易性向上 & テスト拡充**: `routing.ts` の `parseRouteFromUrl` をオプショナル引数対応とし、`routing.test.ts`（7件）・`entityUtils.test.ts`（3件）を追加（総テスト数42➔52件）。 | 共通フック・ユーティリティのコンポーネント横断統一、重複ロジック削減、ルーティング・主体種別判定の回帰テスト網羅 | **Drop 47** |
| **Track [CodeRefactor-Phase4]** | **時系列ステータス遷移ロジック抽出 & countries.ts データ/ロジック分離** | - **時系列ステータス遷移の純粋関数化**: `FrameworkView.tsx` 内の `computedMembership`（約90行）を `src/utils/membershipUtils.ts`（`computeMembershipStatusAtYear`, `computeFrameworkMembersAtYear`）へ抽出。<br>- **ヘッダーサブコンポーネント化**: `src/components/framework/FrameworkHeader.tsx` を新設し、`FrameworkView.tsx` を 503行 ➔ 321行へスリム化。<br>- **countries.ts のデータ・ロジック分離**: 1,966行の `countries.ts` を純粋データ `countriesData.ts` と検索/互換マップ `countryUtils.ts` に分離し、`countries.ts` は完全後方互換の re-export ハブへ整理。<br>- **ユニットテスト拡充**: `membershipUtils.test.ts`（7件）および `countryUtils.test.ts`（5件）を新設し、計42テスト合格。 | 中核ドメインロジックのテスト可能化、全主要データマスタの3層分離統一、コード保守性向上 | **Drop 46** |
| **Track [Eurasia-CentralAsia]** | **ユーラシア・中央アジア・旧ソ連圏 6枠組みの新規追加 & ファクトチェック精緻化（CIS, EAEU, CICA, GUAM, ECO, CAREC）** | - **6枠組みの新規追加（全34→40枠組み）**:<br>  1. **CIS（独立国家共同体）**: 正式加盟9カ国（RUS, BLR, KAZ, KGZ, TJK, UZB, ARM, AZE, MDA）、準加盟1カ国（TKM）、脱退2カ国（GEO, UKR）。モルドバの2026年4月8日脱退通告（2027年4月8日発効予定）およびウクライナの「1993年憲章未批准の創設参加国からの事実上離脱（2018年）」を厳格注記。<br>  2. **EAEU（ユーラシア経済同盟）**: 正式加盟5カ国（RUS, BLR, KAZ, ARM, KGZ）、オブザーバー4カ国（MDA, UZB, CUB、および2024年12月26日資格取得の**IRN［イラン］**）。<br>  3. **CICA（アジア信頼醸成措置会議）**: 正式加盟29カ国（2026年にオブザーバーから昇格した**LAO［ラオス］**を含む）、オブザーバー9カ国（2024年加盟の**SAU［サウジアラビア］**、JPN, USA, IDN, MYS, PHL, UKR, TKM, BLR）。<br>  4. **GUAM（民主主義と経済発展のための機構-GUAM）**: 正式加盟4カ国（GEO, UKR, AZE, MDA）、脱退1カ国（UZB）、公式オブザーバー2カ国（**TUR, LVA**）、対話パートナー2カ国（**JPN, USA**）へ法的に正確な区分整理を実施。<br>  5. **ECO（経済協力機構）**: 正式加盟10カ国（IRN, PAK, TUR, AFG, AZE, KAZ, KGZ, TJK, TKM, UZB）。北キプロス（「キプロス・トルコ国家」名義）やOTSのオブザーバー参加を補足。<br>  6. **CAREC（中央アジア地域経済協力）**: 参加11カ国（AFG, AZE, GEO, KAZ, KGZ, MNG, PAK, CHN, TJK, TKM, UZB）。アフガニスタン（AFG）の2021年タリバン復権に伴う実質参加凍結を注記補足。<br>- **Schema 2.0 & 一次資料準拠**: `frameworkType`、`sources`、文字列型日付（`yyyy`/`yyyymm`/`yyyymmdd`）、厳格メンバー集計ルールを適用。<br>- **比較画面（CompareView）プリセット追加**: 「CIS × GUAM」および「CIS × EAEU」をクイック比較プリセットに新設。 | 旧ソ連・中央アジア・ユーラシアの地政学・経済統合構造の完全可視化、データ品質・型安全性・テストの100%整合性担保 | **Drop 45** |
| **Track [DevOps-PortManagement]** | **ポート5173強制終了廃止・専用ポート(8006/8056)対応・二重起動再利用・自PID安全停止** | - **ポート5173無差別Kill完全削除**: `start.bat` および `stop.bat` からポート5173の無条件 `taskkill /F` を廃止。<br>- **専用ポート & Orchestration台帳参照**: デフォルトポート8006、フォールバック8056を設定し、`D:\\dev\\Orchestration\\ports.json` の World 設定を自動参照（8006➔8056➔8057〜8099空きポート探索）。<br>- **Vite起動コマンド厳格化**: `npm run dev -- --port <検出ポート> --strictPort` に変更。<br>- **二重起動時の既存サーバー再利用（挙動1）**: `.server_port` で既にサーバーが応答している場合はサーバーを落とさずブラウザで `http://localhost:<port>/` を開いて即終了（HMR自動反映）。<br>- **状態ファイルと自身のPIDのみ安全停止**: 起動時に `.server_port` と `.server_pid` を記録し、`stop.bat` は自プロセスツリー（cmd/npm/node）のみを停止し他プロジェクトプロセスを完全保護。 | 複数プロジェクト併行開発時のポート競合・プロセス強制終了リスク完全解消、高速な既存サーバー再利用 | **Drop 44** |
| **Track [Stats-WorldBankIncomeLevels]** | **世界銀行 所得水準別分類（LIC / LMIC / UMIC / HIC）の統計マップ表示** | - **世界銀行公式API連携 & 4区分マスタ配備**: 世界銀行 Country and Lending Groups（FY2025基準）に基づき、全205カ国・地域に `incomeLevel`（`LIC`, `LMIC`, `UMIC`, `HIC`）を配備（`src/data/countryStats.ts`）。<br>- **カテゴリカル配色（Categorical Palette）**: 高所得国（#2563eb）、高中所得国（#0ea5e9）、低中所得国（#f59e0b）、低所得国（#ef4444）の明瞭な4色で世界地図を塗色。<br>- **枠組み連動 動的サマリーカード（4枚）**: `income_level` 選択時、4枚のサマリーカードが「HIC / UMIC / LMIC / LIC」の各国数および構成比（%）へ動的切替。各枠組み（G7, G20, ASEAN, NATO等）における所得階層の構成比を可視化。<br>- **カテゴリカル凡例チップ**: GNI per capita基準（$14,006以上、$4,516〜$14,005、$1,146〜$4,515、$1,145以下）を明記した4色凡例チップを表示。<br>- **一覧テーブル & 国詳細モーダル統合**: テーブル指標列でのカラーバッジ表示、ソート、CSV出力、および国プロファイルモーダルヘッダーへの世銀所得区分バッジ表示。 | 各国の経済発展段階・援助対象基準の直感的可視化と、各国際枠組みにおける所得グループ構成の定量的比較 | **Drop 40** |
| **Track [UI-StateVsNonStateParticipants]** | **凡例ゼロ件非表示 & 国家・非国家参加者（State vs Non-State）の分離表示** | - **凡例改善**: 選択年に対象主体が存在しないステータス（count === 0）を凡例から完全除外。<br>- **集計適正化**: EU（EUR）・AU（AFU）等の非国家参加者を「参加国」カウントから除外し、主権国家（State Participants）と非国家参加者（Non-State Participants）を厳格に分離集計。<br>- **データモデル刷新（案C：ステータス型の細分化）**: `MembershipStatus` に `non_state_member`（非国家構成員）と `non_state_party`（非国家条約締約組織）を新設。G7/G20/Pax Silica/パリ協定の EU・AU レコード（計5件）を新ステータスへ移行。<br>- **全画面ステータス完全同期**: コンポーネント側の個別判定を廃止し、データ駆動（Single Source of Truth）で国プロファイルモーダル、一覧テーブル、凡例、地図パネルの全画面においてパープルの「非国家参加者」バッジを完全同期。<br>- **タイムライン計算および構成員判定の再発防止ガード・横展開**: `FrameworkView.tsx` のタイムライン計算（`computedMembership`）の分岐条件、`CompareView.tsx` の構成員判定、および `CountryListView.tsx` の参加枠組み数集計をすべて共通ヘルパー `isFullMemberStatus` に集約・統一し、新ステータス追加時にもメンバー除外や集計欠落が発生しない構造を確立。<br>- **共通化**: `src/utils/entityUtils.tsx` を新設し主体種別判定および専用カラー定義を統一。 | 凡例のノイズ解消、国際法・国際関係実務に即した正確な参加主体内訳の可視化 | **Drop 38** |
| **Track [CodeQuality-Refinement]** | **Schema 2.0 連携バグ修正・静的解析警告解消・UI/バンドル最適化** | - **バグ修正**: `TableView.tsx` の地域抽出・フィルタ・ソート、および `CompareView.tsx` の主体取得に `getEntity(code)` を適用し、歴史的主体（SUN, DDR, CSK）の欠落を是正。<br>- **集計適正化**: `CompareView.tsx` の比較対象および `CountryListView.tsx` の参加枠組み数集計を `member`, `party`, `participating_state` のみに厳格化（`Agent.md` 第9項準拠）。<br>- **UI改善**: `FrameworkView.tsx` のタイムライン計算に `negotiationsApproved` を反映しヘッダーに `frameworkType` バッジを表示。`CountryProfileModal.tsx` に背景クリックおよび `Escape` キー閉鎖を追加。<br>- **静的解析・バンドル最適化**: `package.json` を `"lint": "oxlint src"` に変更しルーティング関数を `routing.ts` に分離（警告 1,132件 ➔ 0件）。`vite.config.ts` で `vendor` (218kB) / `d3` (21kB) / `app` (393kB) に分割（500kB警告解消）。 | コンポーネント間データ整合性確保、静的解析警告ゼロ化、初期ロード効率化 | **Drop 37** |
| **Track [UI-CategoryRedesign]** | **カテゴリ体系の再編・スリム化 & 所属枠組みの適正化** | - `src/data/frameworks.ts` の `CATEGORY_LABELS` を簡潔な5分類（安全保障 / 経済・通商 / 地域統合 / 首脳・戦略対話 / 国際法・条約）へ更新。<br>- `quad`, `pax_silica`, `waico` のカテゴリを `security` から `summit`（首脳・戦略対話）へ再配置。<br>- `src/types/index.ts` の `FrameworkCategory` コメント注記を同期。 | カテゴリフィルターボタンの視認性向上、各カテゴリの枠組み数適正化（8, 10, 4, 7, 5） | **Drop 36** |
| **Track [IR-RigorousDataModel]** | **国際法・条約実務・国家継承基準のデータモデル刷新 (Schema 2.0)** | - **Phase 1 (Drop 32)**: `EntityType`（主権国家、超国家機関、地域機関、特別実体、歴史的国家）、`HistoricalEntity`（ソ連 `SUN`, 東独 `DDR`, チェコ `CSK`, ユーゴ `YUG`）、`StateSuccession`、`FrameworkType`、`negotiationsApproved`、`getEntity(code)` を新設。<br>- **Phase 2 (Drop 33)**: ワルシャワ条約機構の歴史的主体移行、EU候補国の多段階マイルストーン分離、G7/G20/パリ協定/Pax Silica の非国家主体種別明示。<br>- **Phase 3 (Drop 34)**: `WorldMap.tsx` での後継国ポリゴン動的フォールバック描画と歴史注記ツールチップ、`TableView.tsx` の主体種別バッジ・交渉合意日表示、`CountryProfileModal.tsx` の国家継承ボックス実装。<br>- **Phase 4 (Drop 35)**: 全34枠組みへの `frameworkType` 設定、冗長フィールド削除、全1,090レコードの自動検証（異常値 0 件）。 | 国際法・国家継承関係を構造化データとして保持・可視化する Schema 2.0 への移行完了 | **Drop 32, 33, 34, 35** |
| **Track [Perf-TopoJSON]** | **世界地図 TopoJSON データのバンドル内包 & アセット一元化** | - `public/data` および `docs/data` の重複 JSON を廃止し、`src/data/countries-110m.json` に集約。<br>- `WorldMap.tsx` の非同期 fetch を廃止し、モジュールロード時の同期 TopoJSON 変換へ変更。 | アセット重複の解消および地図初期表示時の通信待機時間ゼロ化 | **Drop 31** |
| **Track [FactCheck-All34]** | **全34枠組みの一次資料・寄託者記録に基づくファクトチェック & 公式ソース配備** | - **第1弾 Summits (Drop 26)**: G7, G20, AUKUS, Quad, Five Eyes, BRICS。<br>- **第2弾 Treaties (Drop 27)**: パリ協定, NPT, TPNW, ICC, UNCLOS, P5。<br>- **第3弾 AsiaPacific (Drop 28)**: CPTPP, RCEP, APEC, ASEAN, Pax Silica, WAICO。<br>- **第4弾 RegionalEurasia (Drop 29)**: ワルシャワ条約機構, SCO, アラブ連盟, AZEC, 平和協議会。<br>- **第5弾 EuropeAmericas (Drop 30)**: EU, EEA, OECD, USMCA, メルコスール, 太平洋同盟, AFTA, GAFTA, OSCE。 | 全34枠組みの加盟国数・除外ルールの公式記録突合完了、および全34枠組みへの一次資料リンク（`sources`）配備 | **Drop 26, 27, 28, 29, 30** |
| **Track [Security-CSTO / Alliances]** | **安全保障枠組みのデータ精緻化 & 一次資料リンク基盤実装** | - NATO の候補国日付・歴史注記補完および `sources` リンクUI実装（Drop 22）。<br>- CSTO のアルメニア活動凍結注記および議会オブザーバー（AFG, SRB）追加（Drop 25）。 | 条約寄託記録・外務省資料との整合性確保 | **Drop 22, 25** |
| **Track [Data-Integrity]** | **正式加盟・メンバー数の厳格カウントルール適用** | - `FrameworkView.tsx` のヘッダー集計から候補国・オブザーバー・脱退国等を除外し、現行の正式メンバーのみを集計。<br>- `Agent.md` にカウント基準を明文化。 | 公式発表の加盟国数との数値一致（NATO:32, EU:27, BRICS:10, パリ協定:194等） | **Drop 24** |
| **Track [Peace-Board]** | **平和協議会（Board of Peace）の新規追加** | - 平和協議会（28カ国・地域）のデータ追加、コソボ（`XKX`）国マスタ新設、国連安保理決議2803号リンク配備。 | 収録枠組み数を33から34へ拡充 | **Drop 23** |
| **Track [Platform-UI / UI-Legend]** | **UI表現・一覧・地図レンダリング・凡例視認性の改善** | - 非国家主体（EUR, AFU）および微小国のフローティング表示（Drop 12）、動的ステータスフィルタ・上部件数表示（Drop 15）、地図左上へのリスト集約（Drop 16）、検索コンボボックス実装（Drop 19）、Navbar・フッターの整理（Drop 20）、凡例カラーの分離（Drop 21）。 | 画面ノイズの削減、ステータス識別性の向上、枠組み検索の操作性改善 | **Drop 12, 15, 16, 19, 20, 21** |
| **Track [Trade-Econ / Treaty-Law / New-Blocs]** | **既存枠組みの新日付スキーマ移行 & 事実関係修正** | - Pax Silica・WAICO の参加国・ステータス是正（Drop 14）。<br>- 経済・地域協力15枠組みの新日付スキーマ移行（Drop 17）。<br>- 国際条約5枠組みの寄託記録突合・従属地域整理・新日付スキーマ移行（Drop 18）。 | 全枠組みにおける数値型 `*Year` プロパティの廃止と文字列型日付スキーマへの統一 | **Drop 14, 17, 18** |
