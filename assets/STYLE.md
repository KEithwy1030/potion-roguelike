# 《爆单魔药 Potion Panic》美术风格圣经

## 世界观一句话
深夜集市的魔药小摊：深紫夜色打底，摊上暖金灯火，药水咕嘟冒泡。热闹、贪财、好笑，不阴森、不赌场。

## 画风（所有资产统一）
- 扁平手绘（flat hand-drawn game art），色块平涂 + 极少量手绘排线阴影，禁止写实、禁止 3D 渲染、禁止像素风。
- 统一描边：深紫色粗描边 `#2A1538`，约占图标宽度 2–3%，圆角线头；所有图标、立绘、背景共用同一描边色与粗细感。
- 造型：圆润夸张、剪影优先，缩小到 48px 仍能一眼认出；一个图标只讲一个主体，不堆细节。
- 光感：暖金光源（油灯/药水辉光）打在主体上，阴影偏深紫，不用纯黑、不用灰。
- 禁忌：扑克牌面、花色符号（♠♥♦♣）、老虎机、筹码、骰子、赌场霓虹；文字不进图（标题由代码排版）。

## 配色
| 用途 | 色值 |
|---|---|
| 夜底深紫 | `#241038` |
| 描边深紫 | `#2A1538` |
| 暖金（主光/金币/高亮） | `#F2B33D` |
| 羊皮纸奶油（牌面/抠图底） | `#F7E8C9` |
| 药水青绿（点缀） | `#3ECF8E` |
| 火 | `#FF6B35` |
| 水 | `#3FA7D6` |
| 草 | `#5FBF4D` |
| 星 | `#FFD23F`（金黄，与暖金区分靠星形剪影） |
| 骨 | `#EFE6D8`（骨白，紫描边压住） |

花色靠「剪影 + 主色」双编码：火=火焰形、水=水滴形、草=叶片形、星=四角星、骨=骨头形。色盲玩家靠形状也能分。

## 资产清单与规格
- 材料牌花色图标 ×5：`suit-fire / suit-water / suit-herb / suit-star / suit-bone`，单主体居中，纯色底抠图后透明 PNG。
- 遗物图标 ×12（代表款，余 18 个后续同规格补）：`relic-ember-core` 火焰核心、`relic-tide-flask` 潮汐瓶、`relic-herb-wreath` 草药环、`relic-star-chart` 星图卷轴、`relic-bone-flute` 骨笛、`relic-golden-scale` 金秤、`relic-cat-charm` 黑猫护符、`relic-cauldron` 坩埚、`relic-hourglass` 沙漏、`relic-jester-mask` 小丑面具、`relic-lens` 放大镜、`relic-wax-seal` 蜡封印章。
- 通用遗物框 ×1：`relic-frame`，深紫底+暖金描边圆角方框，中心留空，图标叠放用；同批附带 `icon-coin` 金币、`icon-potion` 药水瓶、`icon-key` 钥匙。
- 摊主立绘 ×1：`keeper`，半身、纯色底抠图。设定：圆脸大胡子中年摊主，紫色尖帽+围裙，一手举药水瓶一手招揽，贪财又亲切的笑。
- 背景 ×1：`bg-stall`，深夜魔药摊全景（摊棚、油灯、药瓶架、远处集市灯火），中下部留暗、留空给牌桌 UI，不放人物、不放文字。
- 封面主视觉 ×1：`cover`，16:9，摊主举着爆炸发光的药水瓶，材料图标与金币飞溅，订单纸条满天飞，顶部留空给标题（代码叠字）。

## 生图与抠图约定
- 图标类一律出「网格图集 + 纯色羊皮纸底 `#F7E8C9`」，等分切格后按底色抠透明；主体不许跨格、不许带格线、不许带文字水印。
- 原始图集存 `assets-raw/`，切好抠好的成品存 `assets/`。
- 续补遗物时复用同一提示词骨架：`flat hand-drawn game icon, thick dark purple outline (#2A1538), warm gold and deep purple palette, single centered subject, solid flat cream background #F7E8C9, no text`，只换主体描述。
