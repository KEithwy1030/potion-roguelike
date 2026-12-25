# 《爆单魔药 Potion Panic》开发日志

## 2026-12-25 首版完整可玩（主开发一轮）

规格：SPEC.md（Roguelike 构筑卡牌，Balatro 骨架去赌博化）。纯 DOM/CSS/JS 单文件，不用 Phaser。

### 落地内容
- 8 轮订单，每轮 4 出牌 / 3 弃牌，手牌 8，5 花色（火/水/草/星/骨）×13 点材料牌（65 张）。
- 9 配方（单味/双生/双对/三连味/顺流/同源/满釜/四重奏/秘传同源顺）基础分×倍率，选中实时预览配方+公式+总分。
- 商店三选一（每轮选 1 件）：31 遗物（改规则为主：环绕顺子、触发两次、弃牌永久加倍率、配方升级、最后一手×3…）、4 材料升级（镀金/金箔/万能/水晶）、8 一次性药剂（栏位 3）。
- 4 起始牌组解锁链（学徒→烈焰[到第5轮]→丰饶[到第8轮]→星尘[通关]），32 成就，3 难度（简单/普通/困难，困难通关普通解锁）。
- 广告位三处无 SDK 兜底真闭环：爆单分享复活（+2 出牌，限 1 次/局）、商店分享免费重抽、分享双倍金币；分享走 navigator.share / 复制战绩，成功才发奖，分享卡为截图级大数字卡。
- 首屏即牌桌（手牌+订单目标），文字克制图标+数字；首局教学一次一个动作（高亮三张同点→熬制→商店选遗物）；闲置 8 秒提示最优组合。
- 翻盘三段：①第 1 轮保底手牌（三张 7+一对 J）一手三连味 153 过单，大字结算+粒子；②首商店专属遗物池（火心/双生符/精准天平/王印/火山/偶数像/星图/配方书），同配方 3–5 倍（实测：双生符对子 4.0x、火心火对 5.0x、王印 J 对 5.0x、精准天平三连 3.0x）；③中后期遗物叠乘，单手几百→几万，分级特效 5 档（粒子 22/45/75/120/175、震屏、WebAudio 合成音调爬坡，零外部文件）。
- 中英双语：`?lang=zh` 默认中文，切换保留存档；`crazygames-single/index.html` 强制英文且隐藏语言切换（build.py 生成）。
- 存档 localStorage：解锁/成就/最佳/语言/音效/震屏，刷新保留，重置真归零（验收实测）。
- 埋点 lab-logs Supabase site='potion-roguelike'：session_start/return_visit/run_start/round_reached/hand_played/round_cleared/relic_pick/shop_buy/shop_skip/bust/revive_click/revive_done/ad_offer/ad_complete/share/potion_used/achievement/lang_switch/save_reset/run_end；内部测试 internal=1（?internal=1、localhost、file:// 自动标注）；test_ping 已 POST 并读回确认。

### 平衡（sim.js 三打法，普通难度各 200 局）
- 目标分 [120,300,550,900,1450,2200,3400,5200]。
- 随机胜率 0.0%（平均到达 1.50 轮）、贪心 13.0%（5.48 轮）、认真 42.5%（6.97 轮，达标 40–60%）。
- 简单认真 79%（100 局），困难认真 16%（100 局）。
- 调参记录：初版认真 14.5% → 后段目标砍三成 28.5% → 再砍+回收炉封顶 +20 → 42.5%；配方书倍率加成封顶 +6 后随机奇迹通关归零。

### 结构
- `src/core.js` 纯逻辑（浏览器与 Node sim 共用同一份）、`src/ui.js`、`src/template.html`，`build.py` 组装单文件 `index.html`（约 78KB）+ CrazyGames 英文版。
- `sim.js` 平衡机器人；`verify.js` CDP 真点验收（全按钮/全弹窗/手机 390x844/截图 shots/）；`deploy.py` 推 GitHub Pages；`covers.py` 三尺寸封面；`submit-crazygames.md` 英文提交文案。

### 未覆盖 / 下一步
- 美术为 CSS/emoji 统一占位（深色魔药摊、暖金+紫），等生图路替换材料牌面/遗物图标。
- CrazyGames SDK 未接（Basic 期分享兜底），Full Launch 时接激励广告三处。
- 真人盲测未做（首局理解/翻盘时刻指认），上线后看 500 局数据判生死（SPEC 线）。
