# Content to-do — facts and photos

Everything in `[square brackets]` in `messages/ja.json` is a placeholder for a real fact. Fill the **Japanese** first, then the matching key in `en.json`. The same fact often appears on several pages — fill it everywhere (search the JSON for the bracket text).

> Rule for Claude Code: never replace a placeholder with an invented value. Only use values written into this file or given by the owner.

## 1. Key facts (fill these first — they cover most placeholders)

| Fact | Placeholder | Notes | Your answer |
|---|---|---|---|
| 対応エリア (service area) | [大阪府○○市・○○市] |  | |
| 電話番号 / 受付時間 | [06-XXXX-XXXX] / 平日 [9:00〜17:00] |  | |
| 返信までの日数 | [2]営業日以内 |  | |
| 体験レッスンの長さ | [30]分（0〜2歳児 [15]分） |  | |
| 最短開始 | 最短[2]週間 |  | |
| 週あたりの回数 | 週[1]回〜 |  | |
| 1クラスの上限人数 | [○]名 |  | |
| 代講体制 | [星田インターの講師○名] |  | |
| 振替・返金のルール | [振替レッスン] / 警報・学級閉鎖時 |  | |
| 長期休暇の扱い | [実施・お休みを選べる / 料金は実施回数に応じて] |  | |
| 契約期間・解約予告 | [最低○か月] / [○か月前] |  | |
| 契約形態 | [業務委託] or 労働者派遣＋許可番号 | Check with whoever handles contracts | |
| 教材費・交通費 | [込み]? |  | |
| 保護者の追加負担 | [なし]? |  | |
| 身元確認の内容 | [無犯罪証明（性犯罪歴）・在留資格・職歴] | Only list checks you actually do | |
| 研修 | [救命講習など] |  | |
| 講師の派遣前経験 | [母体校で○か月以上] |  | |
| 講師の時間確保 | [○曜日の午前を派遣専用に] | Only keep this FAQ if it is how it works | |
| 日本語でのやりとり | [日常会話レベル以上] |  | |
| レッスン中の日本語 | [日本語でも声をかけ] |  | |
| 講師数・平均指導歴 | [○]名・平均[○]年 |  | |
| 保険 | [保険会社名]の賠償責任保険 |  | |
| 母体校の設立年 | [○○○○年] |  | |
| 運営会社名・所在地 | [運営会社名] / [大阪府○○市○○ 0-0-0] |  | |
| 個人情報の窓口 | [メールアドレス] |  | |
| 月1回の報告・おたより | [月1回] / [おたより] | Keep only if you will really do it | |
| 年間計画の事前提出 | [初回の前に、1年間のレッスン計画をお渡しします] |  | |
| Ninpo School | 週[1]回 | Plus permission to name them and a short quote | |
| 講師プロフィール ×3 | [講師名] / [出身国] / [日本語レベル] / [○]年 / [資格] / [ひとこと] | Real names and photos | |

## 2. Every placeholder, by page

Key paths are inside `messages/ja.json` (same path in `en.json`).

### トップ (/) — `home`

- [ ] `home.heroNote` — 体験レッスンは1回[30]分・無料です。[2]営業日以内にご連絡いたします。
- [ ] `home.facts[0].v` — [大阪府○○市・○○市]
- [ ] `home.facts[1].v` — 1回10〜30分（年齢別）・週[1]回〜
- [ ] `home.facts[2].v` — [0]〜5歳
- [ ] `home.features[2].d` — 同じ講師が継続して担当。欠勤時も[星田インターの講師]が代講いたします。
- [ ] `home.clientDesc` — 週[1]回、星田ディスパッチの講師がレッスンを行っています。
- [ ] `home.bandLead` — 1回[30]分・無料。先生方のご準備は不要です。

### 講師と安心 (/teachers) — `teachers`

- [ ] `teachers.who2` — 日本の園で働いているため、園の1日の流れや行事、先生方との連携にも慣れています。園の先生方とのやりとりは[日本語（日常会話レベル以上）]で行います。
- [ ] `teachers.trust[0].v` — 星田インターナショナルスクール（設立[○○○○年]）
- [ ] `teachers.trust[1].v` — [○]名在籍・幼児指導歴 平均[○]年
- [ ] `teachers.trust[2].v` — [星田インターの講師○名]がバックアップ
- [ ] `teachers.trust[3].v` — [保険会社名]の賠償責任保険に加入
- [ ] `teachers.teachers[0].name` — [講師名A]
- [ ] `teachers.teachers[0].from` — 出身：[出身国]
- [ ] `teachers.teachers[0].jp` — 日本語：[日常会話レベル]
- [ ] `teachers.teachers[0].exp` — 幼児指導歴：[○]年
- [ ] `teachers.teachers[0].qual` — 資格：[TESOLなど]
- [ ] `teachers.teachers[0].msg` — 「[日本語でのひとことメッセージ]」
- [ ] `teachers.teachers[1].name` — [講師名B]
- [ ] `teachers.teachers[1].from` — 出身：[出身国]
- [ ] `teachers.teachers[1].jp` — 日本語：[ビジネスレベル]
- [ ] `teachers.teachers[1].exp` — 幼児指導歴：[○]年
- [ ] `teachers.teachers[1].qual` — 資格：[幼稚園教諭など]
- [ ] `teachers.teachers[1].msg` — 「[日本語でのひとことメッセージ]」
- [ ] `teachers.teachers[2].name` — [講師名C]
- [ ] `teachers.teachers[2].from` — 出身：[出身国]
- [ ] `teachers.teachers[2].jp` — 日本語：[日常会話レベル]
- [ ] `teachers.teachers[2].exp` — 幼児指導歴：[○]年
- [ ] `teachers.teachers[2].qual` — 資格：[TESOLなど]
- [ ] `teachers.teachers[2].msg` — 「[日本語でのひとことメッセージ]」
- [ ] `teachers.hire[1].d` — [星田インターの担当者の前で、対象年齢を想定した模擬レッスンを行います。]
- [ ] `teachers.hire[2].d` — [無犯罪証明（性犯罪歴）・在留資格・職歴]を確認します。
- [ ] `teachers.hire[3].d` — 幼児指導と安全管理、[救命講習]の研修を受講します。
- [ ] `teachers.hire[4].d` — [母体校で○か月以上の指導経験を積んだ講師が担当します。]
- [ ] `teachers.safety[1].d` — 1つの園には同じ講師が継続して伺います。担当講師が欠勤する場合も[星田インターの講師]が代講いたします。代講ができない場合は[振替レッスン]で対応し、その回の料金はいただきません。
- [ ] `teachers.safety[4].d` — [保険会社名]の賠償責任保険に加入しています。万一の際も、園にご負担をおかけしません。

### カリキュラム (/curriculum) — `curriculum`

- [ ] `curriculum.approachNote` — レッスンは英語で進めるのが基本です。必要なときは[日本語でも声をかけ]、子どもたちが安心して参加できるようにしています。
- [ ] `curriculum.parentItems[0].d` — 今月の歌・ことば・おうちでできる声かけをまとめたおたよりを、[毎月]お渡しします。園だよりに添えてお使いいただけます。
- [ ] `curriculum.parentItems[1].d` — 発表会や参観日で、英語の歌や簡単な劇を披露することもできます（[要相談]）。
- [ ] `curriculum.news[1].v` — [曲名]
- [ ] `curriculum.bandLead` — 1回[30]分・無料。いつものお部屋で、いつものクラスで行います。

### 導入の流れ・料金 (/how-it-works) — `how`

- [ ] `how.stepsLead` — お問い合わせから最短[2]週間で、レッスンを始められます。
- [ ] `how.steps[0].d` — フォームまたはお電話でお申し込みください。[2]営業日以内に担当者よりご連絡し、日程をご相談します。
- [ ] `how.steps[1].d` — 講師が貴園に伺い、いつものお部屋で1クラス[30]分のレッスンを行います。その後、園長先生・担任の先生とお話しし、ご要望を伺います。
- [ ] `how.steps[2].d` — ご要望に合わせて、プランとお見積もりをご提案します。ご契約後、最短[2]週間でレッスンを始められます。
- [ ] `how.steps[2].points[1]` — [初回の前に、1年間のレッスン計画をお渡しします]
- [ ] `how.trial[0].v` — 1クラス[30]分（0〜2歳児は[15]分）
- [ ] `how.trial[4].v` — レッスン → 担任の先生へのフィードバック → 園長先生とのお話（[30]分ほど）
- [ ] `how.teacherDoes[3]` — [月1回]のレッスン報告
- [ ] `how.teacherDoes[4]` — 保護者向け「今月の英語」[おたより]
- [ ] `how.priceList[0]` — 教材・指導案・製作の材料費 [込み]
- [ ] `how.priceList[1]` — 講師の交通費 [込み]
- [ ] `how.priceList[2]` — 欠勤時の代講 [あり]
- [ ] `how.priceList[3]` — 保護者向け「今月の英語」おたより [込み]
- [ ] `how.contract[0].v` — [最低○か月]から
- [ ] `how.contract[1].v` — [業務委託契約]（[労働者派遣の場合は許可番号を記載]）
- [ ] `how.contract[2].v` — [夏休み・冬休み・春休みは、実施・お休みを選べます。料金は実施回数に応じて計算します。]
- [ ] `how.contract[3].v` — [警報や学級閉鎖でお休みになった回は、振替または返金で対応します。]
- [ ] `how.contract[4].v` — [○か月前]までにお知らせください
- [ ] `how.bandLead` — 1回[30]分・無料。先生方のご準備は不要です。

### よくある質問 (/faq) — `faq`

- [ ] `faq.phone` — 電話：[06-XXXX-XXXX]
- [ ] `faq.phoneTel` — [06XXXXXXXX]
- [ ] `faq.cats[0].items[1].a` — 英語で進めるのが基本です。必要なときは[日本語でも声をかけ]、子どもたちが安心して参加できるようにしています。
- [ ] `faq.cats[0].items[3].a` — 1クラス[○]名程度まで対応します。人数が多い場合はグループに分けて実施します。
- [ ] `faq.cats[0].items[6].a` — 発表会や季節の会への参加も承ります（[要相談]）。
- [ ] `faq.cats[1].items[0].a` — [星田インターの講師]が代講します。代講が難しい場合は[振替レッスン]で対応し、実施しなかった回の料金はいただきません。
- [ ] `faq.cats[1].items[1].a` — [派遣を担当する講師は、○曜日の午前を派遣専用の時間としています。母体校の授業とは別に確保しているため、母体校の都合で貴園のレッスンが中止になることはありません。]
- [ ] `faq.cats[1].items[3].a` — 採用時に面接・身元確認・[無犯罪証明（性犯罪歴）の確認]を行っています。詳しくは「講師と安心」のページをご覧ください。
- [ ] `faq.cats[2].items[1].a` — [料金に含まれています]。製作の材料も講師が用意します。
- [ ] `faq.cats[2].items[2].a` — 長期休暇中のレッスンは[園のご希望に合わせて実施・お休みを選べます]。料金は[実施回数に応じて計算]します。
- [ ] `faq.cats[2].items[3].a` — [振替レッスン、または返金で対応します。]
- [ ] `faq.cats[2].items[4].a` — [最低○か月]からご契約いただけます。解約は[○か月前]までにお知らせください。
- [ ] `faq.cats[2].items[5].a` — [業務委託契約]です。[※労働者派遣の場合は許可番号を記載]
- [ ] `faq.cats[2].items[6].a` — [園とのご契約のため、保護者の方の追加負担はありません]。
- [ ] `faq.cats[3].items[0].a` — ご希望の日時に講師が伺い、1クラスで[30]分のレッスンを行います。その後、園長先生・担任の先生とお話しします。費用はかかりません。
- [ ] `faq.cats[3].items[2].a` — [大阪府○○市・○○市]を中心に伺っています。エリア外の場合もご相談ください。

### お問い合わせ (/contact) — `contact`

- [ ] `contact.lead` — 無料体験レッスンのお申し込み、料金のご相談、資料請求など、お気軽にお問い合わせください。[2]営業日以内に担当者よりご連絡いたします。
- [ ] `contact.thanksBodies[0]` — [2]営業日以内に、体験レッスンの日程をご相談するご連絡をいたします。
- [ ] `contact.thanksBodies[1]` — [2]営業日以内に、お見積もりについてご連絡いたします。
- [ ] `contact.thanksBodies[3]` — [2]営業日以内に担当者よりご連絡いたします。
- [ ] `contact.phone` — [06-XXXX-XXXX]
- [ ] `contact.phoneTel` — [06XXXXXXXX]
- [ ] `contact.phoneHours` — 平日 [9:00〜17:00]
- [ ] `contact.next[0]` — 担当者より、[2]営業日以内にご連絡します
- [ ] `contact.policy[5].v` — [運営会社名] 個人情報担当 [メールアドレス]

### 共通フッター — `footer`

- [ ] `footer.phoneTel` — [06XXXXXXXX]
- [ ] `footer.company[0].v` — [運営会社名]（星田インターナショナルスクール）
- [ ] `footer.company[1].v` — [大阪府○○市○○ 0-0-0]
- [ ] `footer.company[2].v` — [06-XXXX-XXXX]（平日 [9:00〜17:00]）
- [ ] `footer.company[3].v` — [○○○○年]
- [ ] `footer.company[4].v` — [業務委託]（[労働者派遣の場合：許可番号]）

## 3. Photo shot list

Each caption is what the photo should show. Use only photos with written parental consent (and the client school's permission for photos taken there). Landscape, ≥ 1600px wide; export WebP/AVIF ≤ 300 KB. Name files after the key, e.g. `public/images/home/features-1.webp`.

### トップ (/)

- [ ] 英語の歌に合わせて踊る子どもたちと先生  ·  `home.photoHero`
- [ ] フラッシュカードに手をあげる子  ·  `home.photoHero2`
- [ ] 保育室で英語の時間を楽しむ子どもたちと講師  ·  `home.introPhoto`
- [ ] いつもの保育室での英語の時間  ·  `home.features[0].p`
- [ ] 子どもの目線でやさしく話しかける先生  ·  `home.features[1].p`
- [ ] 先生とハイタッチする子ども  ·  `home.features[2].p`
- [ ] 七夕かざりを作る子どもたち  ·  `home.features[3].p`
- [ ] Ninpo Schoolでのレッスン風景（掲載許可済み）  ·  `home.clientPhoto`
- [ ] 講師の笑顔  ·  `home.pageCards[0].p`
- [ ] 絵本の読み聞かせ  ·  `home.pageCards[1].p`
- [ ] 体験レッスンの様子  ·  `home.pageCards[2].p`
- [ ] 講師と園の先生の打ち合わせ  ·  `home.pageCards[3].p`

### 講師と安心 (/teachers)

- [ ] 子どもたちと笑顔で話す講師  ·  `teachers.heroPhoto`
- [ ] 講師のプロフィール写真（笑顔）  ·  `teachers.teacherPhoto`
- [ ] お迎えの時間の親子  ·  `teachers.voices[0].p`
- [ ] 子どもたちと保育士  ·  `teachers.voices[1].p`

### カリキュラム (/curriculum)

- [ ] 輪になって英語の歌を歌う子どもたち  ·  `curriculum.heroPhoto`
- [ ] 手をたたいて歌う子どもたち  ·  `curriculum.pillars[0].p`
- [ ] 英語の指示でジャンプ  ·  `curriculum.pillars[1].p`
- [ ] 絵本に見入る子どもたち  ·  `curriculum.pillars[2].p`
- [ ] こいのぼりに色をぬる子  ·  `curriculum.pillars[3].p`
- [ ] 手あそびをする0〜2歳児クラス  ·  `curriculum.ages[0].themes[0].p`
- [ ] 水あそびで"Splash!"  ·  `curriculum.ages[0].themes[1].p`
- [ ] 先生と"Peekaboo"  ·  `curriculum.ages[0].themes[2].p`
- [ ] 歌に合わせて手をひらひら  ·  `curriculum.ages[0].themes[3].p`
- [ ] あいさつの歌を歌う子どもたち  ·  `curriculum.ages[1].themes[0].p`
- [ ] 色のカードを指さす子  ·  `curriculum.ages[1].themes[1].p`
- [ ] 動物のまねっこ  ·  `curriculum.ages[1].themes[2].p`
- [ ] 雪だるまの製作  ·  `curriculum.ages[1].themes[3].p`
- [ ] 気持ちカードで表現する子  ·  `curriculum.ages[2].themes[0].p`
- [ ] おままごとでお買いもの  ·  `curriculum.ages[2].themes[1].p`
- [ ] 天気の絵カード  ·  `curriculum.ages[2].themes[2].p`
- [ ] 歌に合わせて体を動かす  ·  `curriculum.ages[2].themes[3].p`
- [ ] フォニックスカードで発音  ·  `curriculum.ages[3].themes[0].p`
- [ ] まちの地図ゲーム  ·  `curriculum.ages[3].themes[1].p`
- [ ] 手づくりおめんでパレード  ·  `curriculum.ages[3].themes[2].p`
- [ ] みんなの前で発表する子  ·  `curriculum.ages[3].themes[3].p`
- [ ] 先生と子どもたちが手をつないで輪になる  ·  `curriculum.months[0].evp`
- [ ] こいのぼりの下で遊ぶ子どもたち  ·  `curriculum.months[1].evp`
- [ ] カードに絵をかく子どもたち  ·  `curriculum.months[2].evp`
- [ ] 笹かざりの前の子どもたち  ·  `curriculum.months[3].evp`
- [ ] 夏まつりのゲームで遊ぶ子どもたち  ·  `curriculum.months[4].evp`
- [ ] お月見だんごを並べる子どもたち  ·  `curriculum.months[5].evp`
- [ ] おめんをつけてパレードする子どもたち  ·  `curriculum.months[6].evp`
- [ ] どんぐりを拾う子どもたち  ·  `curriculum.months[7].evp`
- [ ] 発表会で歌う子どもたち  ·  `curriculum.months[8].evp`
- [ ] たこあげをする子どもたち  ·  `curriculum.months[9].evp`
- [ ] 節分の会の子どもたち  ·  `curriculum.months[10].evp`
- [ ] 発表会で笑顔の子どもたち  ·  `curriculum.months[11].evp`

### 導入の流れ・料金 (/how-it-works)

- [ ] 体験レッスンで講師と遊ぶ子どもたち  ·  `how.heroPhoto`
- [ ] 体験レッスンで手をあげる子どもたち  ·  `how.trialPhoto`

### お問い合わせ (/contact)

- [ ] 講師と子どもたちの集合写真  ·  `contact.sidePhoto`

## 4. Other assets

- [ ] Brochure PDF (資料) — JA, optionally EN
- [ ] Logo as SVG (if there is an official one; the design uses a star mark)
- [ ] OG / social share image (Phase 6 can generate one)
- [ ] Ninpo School quote (園長 or teacher), with name/role as they want it shown
