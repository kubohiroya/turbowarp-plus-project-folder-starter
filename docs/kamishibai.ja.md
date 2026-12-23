# 紙芝居 DSL 4.0 の作品フォルダを検証する

対象はテンプレートを準備する教員・制作者です。学習者には準備済みの複製元を配布します。公式作品や学習者の作業中のフォルダを上書きしません。

## 再現方法

Node.js 24、Git とこのリポジトリのチェックアウトを用意します。次の例では公開中の [My-Urashima](https://github.com/kubohiroya/turbowarp-kamishibai-samples-my-urashima) を一時フォルダに取得します。版が変わるとハッシュも変わるため、同じ入力かを先に確認します。

```sh
npm ci
npm test
work=$(mktemp -d)
url=https://kubohiroya.github.io/turbowarp-kamishibai-samples-my-urashima/latest
for name in my-urashima-4.0 my-urashima-blocks-4.0; do
  curl -fLSs "$url/$name.sb3" -o "$work/$name.sb3" || exit 1
  node scripts/check-kamishibai.mjs "$work/$name.sb3" || exit 1
done
```

### 実測値

2026-12-23、Node.js 24.24.0、sb3-toolchain 0.35.3。この修正を含む Starter の `initProject` で展開し、検査後に SB3 を再構築し、別フォルダで再展開しました。

| 公開ファイル | SHA-256 | ZIP 項目数（入力 → 再構築） | 組込台本の UTF-8 バイト数 |
| --- | --- | --- | --- |
| my-urashima-4.0.sb3 | `470acb67ca8f3dd968951e5f497fe5252484afe459f20e215285d422de8fd98b` | 49 → 49 | 123 |
| my-urashima-blocks-4.0.sb3 | `3f8909b2999a816761fc0af7b756d92e9953fa7246d7400d6fa762ebe56e93eb` | 48 → 48 | 15,142 |
| 実習用の生成例（玉手箱の約束） | `33cfb7ee313622ca97d12ea5716bec4050bb85af2ccb54e2e9e2e6f600fd7ed1` | 48 → 48 | 1,424 |

3件とも `project.json` は拡張宣言・台本・ブロックを含め JSON として同値で、ほかの全項目はバイト一致しました。ZIP の圧縮結果は比較しません。修正前の Starter 0.4.10 では上段の作品が 49 → 48 項目となり、パレットを含む画面設定が欠落しました。修正版は `.tw-plus/workspace.json` を追跡し、同じディレクトリ内の他のファイルには触れません。

## 編集箇所と生成物

| パス | 扱い |
| --- | --- |
| `project.source.json` | ブロック・拡張情報・組込台本を含む作品データ。App が生成する項目を手で書き換えない |
| `assets/` | 衣装・背景・音声の実体。参照元と一緒に検査する |
| `sb3-source.json`、`embedded-extensions.json`、`extensions/` | 展開時の構成情報と、存在する場合の同梱拡張。履歴に含める |
| `.tw-plus/workspace.json` | SB3 内の `tw-plus/workspace.json` に対応する画面設定 |
| `dist/`、`*.sb3` | 再生成する配布物。`.gitignore` の除外を維持する |

台本は `project.source.json` の `extensionStorage.kubohiroyakamishibai4.components.kubohiroyakamishibairuntime4.source.text` にあります。`displayName` は表示名です。3件とも独立した YAML ファイルは展開されません。検証スクリプトは再構築後の一時コピーで台本文字列だけにコメントを加え、`git diff --numstat` が3件とも `1 1 project.source.json` になることを確かめます。改行がエスケープされた文字列全体の置換です。これは差分表示の試験で、整合性情報を更新していない試験データを配布・実行しません。

通常版はメニュー用の `wait: 0` だけで、乙姫のセリフは含まれません。ブロック版には台本とブロックが両方あります。行単位のレビューを行う教材では、[教材用の短い台本](https://github.com/kubohiroya/turbowarp-kamishibai-samples-my-urashima/issues/30) を独立 YAML として管理し、版を固定した紙芝居 App で台本・素材から SB3 を生成し、この検証を通してから初回展開します。Starter だけでは YAML の追加・変更を SB3 に反映できません。外部 YAML が正本の間は組込台本や生成済みブロックを並行編集せず、再生成は別の一時フォルダで行い、既存作品との差分を確認します。

## 授業用の初期設定

1. 検査済みの SB3 を `node dist/cli.js init "$work/my-urashima-4.0.sb3" --dir "$work/practice"` のように空の場所へ展開します。この例はメニュー版の確認用です。授業用は短い台本を組み込んだファイルに差し替えます。
2. 作成した複製元で `git rm .github/workflows/scratch-import.yml` を行い、README の Scratch 取込案内も外します。`scratch-project.json` の `projectDirectory` は `.`、`scratch` は `null` のままです。講座では取込による改作の置換を避けます。
3. `.github/ISSUE_TEMPLATE/` と `.github/pull_request_template.md` を使い、対象場面・変更意図・素材の出典・上演結果を記入します。`check.yml` は PR 検査と試用 SB3、`release.yml` は Release 公開時の添付に利用します。外部 YAML 方式では双方の build 前に App の生成と整合性検査が必要です。Pages 公開の設定は[配布側の課題](https://github.com/kubohiroya/turbowarp-plus-packages/issues/297)です。
4. `git status` と差分を確認して準備の変更をコミットします。公式作品への push は不要です。

## 実習で使う入力と互換性

3件目は公開版とは別に、[My-Urashima #30](https://github.com/kubohiroya/turbowarp-kamishibai-samples-my-urashima/issues/30) の短い台本を紙芝居 App 4.0.124 の `build-dsl4` で `--runtime-binding remote-cacheable --runtime-version 4.0.124` と指定して生成した例です。生成後に `node scripts/check-kamishibai.mjs /path/to/lesson.sb3` で確認します。作品には `kamishibaiRuntime` があり、`turboWarpPlus` 宣言はありません。CLI の往復に加え、`prepareProjectFolder` と `unpackSb3` の出力がともに `validateSourceFiles` を通り、作品データと画面設定が保持されることを確認しました。授業用テンプレートはこの生成方式を候補にします。

公開2件の `turboWarpPlus` 宣言に対し、Starter の `prepareProjectFolder` と sb3-toolchain/browser の `unpackSb3` はともに `Plus extension manifests are not supported in project folders.` を返しました。宣言を削除すると拡張の読込条件が変わるため、保持します。CLI での往復は、公開版 Editor でのフォルダ読込・編集・再保存・上演を保証しません。[Editor #1122](https://github.com/kubohiroya/turbowarp-plus-editor/issues/1122) で実際に使う経路を確認します。

### 版を固定した拡張参照の追加検証

[ブラウザー検査の変更](https://github.com/kubohiroya/sb3-toolchain/pull/149)をローカルビルドし、Starter の `prepareProjectFolder` からも同じ `validateSourceFiles` に通しました。上記の公開2件と、`turboWarpPlus` 宣言を持つ実習用の最小作品（SHA-256 `46093cc4ad1851508b652bb6ff52b48709acfa69cba8da0d3cddb9deedc11d6e`、画像5点、音声2点、全9項目）で、いずれも宣言を維持したまま両経路が成功しました。3件目は上表の試作版と異なる入力です。

Starter 0.5.0 は sb3-toolchain 0.39.0 を使用し、版と SHA-256 を固定した jsDelivr npm 参照を保持します。参照先の拡張コードの取得時にはハッシュを検証し、実行可否を別に判断します。
