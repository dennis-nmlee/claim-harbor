# Release checks · 发布前测试

## Story edition · 故事版

| Check · 检查 | Result · 结果 |
| --- | --- |
| `tests/endings.cjs` | Reached all eight endings through engine actions with four starting seeds. Tested precedence, near misses, trust loss on either side of file 16 and older saves with incomplete choice history. 四个初始种子均可通过正常操作触发八种结局，另测判定优先级、临界条件、第 16 案前后的信任归零与旧版存档。 |
| `tests/story-ui.cjs` | On Chromium 143 and WebKit 26.5 in both languages, played from valid checkpoints through all 21 shift choices and their distinct follow-ups, seven pairs of review outcomes, all eight endings, gallery, mode switches, reloads and restart. Verified the journal matches the next shift. 双引擎、双语言，使用正常操作生成的存档验证 21 个选择及后续、七组复核分支、八个结局、收藏、模式切换、重载及重开，并核对日志与下一班的情节。 |
| `tests/screens.cjs` | 13 sizes × 2 languages × 16 views = 416 checks per browser. Both engines passed checks for horizontal clipping, button overlap, tap size and access to the start button. 每个浏览器检查 416 个画面，覆盖横向裁切、按钮重叠、触控尺寸及开场按钮可见性。 |
| `tests/coverage.cjs` | Chromium entered 175 of 175 measured function bodies. This includes callbacks and synthetic failures. It does not establish branch coverage. Chromium 执行了全部 175 个受测函数，含回调与模拟故障，不代表覆盖全部分支。 |

Portrait sizes range from 320 × 568 to 430 × 932. The suite also checks four landscape phone sizes, tablet portrait and landscape, and 1440 × 900 desktop. Use `BROWSER=webkit node tests/screens.cjs` or `BROWSER=webkit node tests/story-ui.cjs` for the second engine. Long paragraphs, case lists and some endings scroll vertically by design. Device emulation does not reproduce every keyboard, notch, font or browser toolbar.

手机竖屏从 320 × 568 至 430 × 932，另含四种手机横屏、平板横竖屏和 1440 × 900 桌面。长段落、案件列表及部分结局可上下滚动。模拟设备无法覆盖全部键盘、屏幕缺口、字体及浏览器工具栏。


The control sweep completed 1,504 clicks or taps plus 18 gallery disclosures in each engine. The 79 action IDs cover normal play. Startup, storage failure and recovery have separate tests. A click-timing rerun checks the interval between events so two clicks outside the 320 ms guard cannot count as a successful rapid-tap test.

两种引擎分别完成 1,504 次点击或触屏操作和 18 次结局卡片展开操作。79 个操作标识覆盖常规游玩，另测启动、储存故障和恢复。连点测试复测时检查实际事件间隔，防止把超过 320 毫秒保护窗口的两次点击算作成功的连点测试。

## Regression checks · 回归验证

Use the commands in the [README](../README.md). To repeat the WebKit checks, install Playwright WebKit and set `BROWSER=webkit` when running interaction, resilience or controls. Use the same Node environment for every script. The resilience suite serves the release on a temporary loopback address and works with synthetic local saves.

按 [README](../README.md) 的命令运行。若要复测 WebKit，可安装 Playwright WebKit，并在运行交互、恢复或控件测试时设置 `BROWSER=webkit`。恢复测试采用临时本机服务器和模拟存档。

| Check · 检查 | What it exercises · 验证内容 |
| --- | --- |
| `tests/interaction.cjs` | 24 rapid-tap layouts per engine, deliberate follow-up answers, visible Hint and Scan focus, settings and purchase focus, accessible names and live feedback in two languages. 每个引擎 24 组连点场景、主动答题、键盘焦点及双语辅助信息。 |
| `tests/resilience.cjs` | Competing writes, stale restart, daily rollover across three phases, date-specific records, backup recovery and thirteen missing resources. 多页写入、过期重开、三种阶段跨日、每日纪录、备份恢复及十三种资源加载失败。 |
| `tests/engine-regression.cjs` | A legal three-purchase badge route for each of 3,653 Daily seeds, Story protection timing, invalid save rejection and referral and renewal wording. 验证 3,653 个日期的每日勋章路径、故事模式保护时机、异常存档和案例条件。 |
| `tests/controls.cjs` | Uses play-generated checkpoints to repeat all 96 answers and 42 document pairs in both languages. Exercises the 79 standard action IDs. Recovery actions are separate. 用游玩生成的存档检查两种语言下所有 96 个选项、42 组文件及 79 个常规操作标识，恢复操作另测。 |
| `tests/coverage.cjs` | Records V8 function entry in external game scripts, including callbacks and simulated fallback conditions. This does not measure branch coverage. 记录外部游戏脚本函数执行情况，包含回调及模拟故障，未测量分支覆盖率。 |

## Chromium 143.0.7499.0

| Suite · 测试 | Result · 结果 |
| --- | --- |
| `tests/browser.cjs` | Passed 147 clicks, 162 taps and 261 layout checks, covering 24 action types and all 12 upgrades. 147 次点击、162 次触屏操作、261 次布局检查，覆盖 24 类操作及全部 12 项升级。 |
| Story · 故事 | English 7,110 points and Chinese 4,620 points with different purchase and hint strategies. Both completed 32 cases with $3,221 in reviewed payments. 不同购买与提示策略，中英文均完成 32 案，复核后赔付合计 3,221 游戏货币单位。 |
| Daily and loss · 每日挑战与失败 | Completed daily runs, exhausted trust, restarted, switched modes and recovered from an expired daily save. 验证每日通关、信任耗尽、重开、模式切换及过期存档。 |
| Browser state · 浏览器状态 | Passed reloads, malformed and inaccessible storage, in-memory switching, repeated language changes, keyboard input, reduced motion and sound controls. 验证重载、存档损坏或禁用、内存切换、语言切换、键盘、减少动态效果与音效按钮。 |
| `tests/evidence.cjs` | Checked all 42 document pairs and a complete Chinese touch playthrough including seven optional puzzles. Verified a reload before and after submission, with no second payout. 42 组文件组合、七道换班题与中文触屏通关。提交前后重载均保留状态，无法重复领奖。 |

Layouts included a 1440 × 900 desktop, a 390 × 844 touch viewport, smaller sizes down to 320 × 568, and tablet breakpoints. The checks led to more room for claim numbers, a different tablet header breakpoint and an in-memory fallback when browser storage is blocked. Short screens can scroll. The screenshots in this repository come from Chromium. To regenerate them on a POSIX shell, run `SHOTS=1 node tests/evidence.cjs`.

测试包含 1440 × 900 桌面、390 × 844 触屏、小至 320 × 568 的手机视口和平板断点。根据结果调整了案件编号留白、平板顶部布局，并在储存被禁用时保留当前页面内的进度。较矮屏幕可滚动。仓库截图来自 Chromium。

## Simulation · 模拟

`node tests/simulation.cjs` exercises both modes, replays saved states, checks stage transitions, recomputes 32 payments and checks the coin ledger and upgrade effects. Balance runs combine 1,000 seeds, five target accuracies, five spending strategies and two modes. Each bot has a fixed chance of answering correctly, skips optional evidence puzzles and uses no hints or scans. These tests isolate the rules. They do not model players learning or reading.

测试覆盖两种模式、存档恢复、状态切换、32 案赔款复算、金币收支与升级效果。模拟组合为 1,000 个种子 × 5 种正确率 × 5 种消费策略 × 2 种模式，共 50,000 局。模拟者按固定概率答题，跳过换班题，不使用提示或扫描。

| Model · 模型 | Story completion · 故事通关率 | Daily completion · 每日通关率 |
| --- | ---: | ---: |
| 1 in 3, save coins · 随机猜测，攒币 | 0.0% | 4.5% |
| 50%, save coins · 五成正确，攒币 | 1.0% | 21.5% |
| 75%, save coins · 七成半正确，攒币 | 78.2% | 73.9% |
| 75%, prioritize trust · 优先保信任 | 92.3% | 81.6% |
| 75%, prioritize score · 优先冲分 | 50.0% | 67.0% |
| 100%, all strategies · 全对，所有策略 | 100% | 100% |

At 75% accuracy the trust strategy earned a mean 2,788 story points, while the score strategy earned 3,021 and lost more often. Starting daily trust was reduced from 45 to 32 after an earlier random baseline completed 8.7% of daily rounds. All tested runs terminated. This does not prove that the optimal strategy has been found.

在 75% 正确率下，保信任策略的故事模式平均得分为 2,788，冲分策略为 3,021，但更容易失败。早期模拟中，每日挑战的随机基线通关率为 8.7%，因此将初始信任从 45 调至 32。所有模拟均正常结束，尚未证明最优策略。

## Limits · 局限

Automated playthroughs and visual review only. No human retention study, ten-minute average, physical iPhone test, full screen-reader audit or independent insurance sign-off. Browser emulation cannot establish availability on a specific carrier or device.

以上为自动化试玩及画面检查。未开展真人留存研究、验证十分钟平均时长、进行 iPhone 真机或完整读屏测试，也未经过独立保险专业审定。模拟浏览器不能证明特定设备或运营商的可达性。
