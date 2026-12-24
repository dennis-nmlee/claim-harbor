# Release checks · 发布前测试

## Illustrated claims desk · 理赔窗口故事版

Game rules, UI, scripted campaign tests and screenshot review are separate checks. Browser runs use local files and Playwright. Full campaigns exercise the player controls. Large branch sweeps also start from checkpoints produced by legal game actions. They do not enumerate every possible combination of choices, optional documents and purchases.

规则、界面、自动化战役和截图分开检查。浏览器测试使用本地文件与 Playwright。完整流程通过控件操作，大规模分支测试也从合法操作生成的存档开始。未穷举所有答题、文件、购买的交叉组合。

### New coverage · 新增验证

| Area · 范围 | Result · 结果 |
| --- | --- |
| Opening · 开局 | All 16 correct/incorrect patterns reached shift planning. The first four Story hints preserve full points. A miss costs 7 trust until file 5. 首班 16 种对错组合均进入换班，提示不扣分，第五案起恢复常规扣分。 |
| Progression · 解锁 | Scan at 3. Shop with 4, 6, 10 and 12 visible offers at files 4, 5, 9 and 13. Daily and optional early tools checked separately. 第三案开启扫描，第四、五、九、十三案商店分别显示 4、6、10、12 项。另测每日模式及提前显示工具。 |
| Decisions · 判断 | Three possible selections for every file, both locales. The closing panel and Casebook select the original outcome or the corrected version. 逐案测试三个选项、中英文以及结果画面与回看时的不同配文。 |
| Images · 插图 | `tests/counter.cjs` decodes nine sheets, checks the 128 story panels, opening and eight ending positions, and distinguishes 137 pixel crops. Captions verified in both languages. 解码九张图集，核验分镜、开场和结局在图集中的位置及 137 幅图像的差异，并核对两种语言配文。 |
| Paper matching · 核对材料 | `tests/receipts.cjs` checks all 288 pairs across 28 files, in both selection orders on four seeds. 2,304 submissions. Verified skipped, pending, correct and incorrect states, repeated attempts and the 0/1/2 trust cap. 28 宗案件共 288 种组合，核对两个点选顺序与四个种子，共提交 2,304 次，检查跳过、暂存、对错、重复提交与信任上限。 |
| Touch · 触屏 | `tests/counter.cjs` exercises Take the file, focus after reload, scans, mark and undo, resume, verify, prior file, replay, Quick desk and early tools. 212 taps and 2,240 individual paper layouts across both engines and locales. 验证接过材料、重载焦点、扫描、标记撤销、续玩、核对、旧案、回看、快速模式和提前开启工具。双引擎双语言共 212 次触屏操作及 2,240 次材料布局检查。 |
| Staffing · 排班 | `tests/endings.cjs` checks every sequence of seven choices (3⁷ = 2,187), repeated for three puzzle or purchase strategies, 6,561 completed paths. All full campaigns settle $3,221 in fictional reviewed payments. 七次班后选择的所有顺序，配合三种拼图及购买策略，共 6,561 条通关路径。复核后总赔付均为 3,221 游戏货币单位。 |

### Campaign and layout · 流程与布局

| Check · 检查 | Result · 结果 |
| --- | --- |
| `tests/endings.cjs` | Reached all eight endings through engine actions with four starting seeds. Tested precedence, near misses, trust loss on either side of file 16 and older saves with incomplete choice history. 四个初始种子均可通过正常操作触发八种结局，另测判定优先级、临界条件、第 16 案前后的信任归零与旧版存档。 |
| `tests/story-ui.cjs` | On Chromium 143 and WebKit 26.5 in both languages, played from valid checkpoints through all 21 shift choices and their distinct follow-ups, seven pairs of review outcomes, all eight endings, gallery, mode switches, reloads and restart. Verified the journal matches the next shift. 双引擎、双语言，使用正常操作生成的存档验证 21 个选择及后续、七组复核分支、八个结局、收藏、模式切换、重载及重开，并核对日志与下一班的情节。 |
| `tests/screens.cjs` | 13 sizes × 2 languages × 77 views = 2,002 checks per browser. Both engines passed checks for horizontal clipping, button overlap, tap size and access to the start button. 每个浏览器检查 2,002 个画面，覆盖横向裁切、按钮重叠、触控尺寸及开场按钮可见性。 |
| `tests/coverage.cjs` | Chromium entered 205 of 205 measured function bodies. This includes callbacks and synthetic failures. It does not establish branch coverage. Chromium 执行了全部 205 个受测函数，含回调与模拟故障，不代表覆盖全部分支。 |

Portrait sizes range from 320 × 568 to 430 × 932. The suite also checks four landscape phone sizes, tablet portrait and landscape, and 1440 × 900 desktop. Use `BROWSER=webkit node tests/screens.cjs` or `BROWSER=webkit node tests/story-ui.cjs` for the second engine. Long paragraphs, case lists and some endings scroll vertically by design. Device emulation does not reproduce every keyboard, notch, font or browser toolbar.

手机竖屏从 320 × 568 至 430 × 932，另含四种手机横屏、平板横竖屏和 1440 × 900 桌面。长段落、案件列表及部分结局可上下滚动。模拟设备无法覆盖全部键盘、屏幕缺口、字体及浏览器工具栏。


The control sweep completed 1,709 clicks or taps plus 18 gallery disclosures in each engine. The 122 action IDs cover normal play. Startup, storage failure and recovery have separate tests. A click-timing rerun checks the interval between events so two clicks outside the 320 ms guard cannot count as a successful rapid-tap test.

两种引擎分别完成 1,709 次点击或触屏操作和 18 次结局卡片展开操作。122 个操作标识覆盖常规游玩，另测启动、储存故障和恢复。连点测试复测时检查实际事件间隔，防止把超过 320 毫秒保护窗口的两次点击算作成功的连点测试。

## Regression checks · 回归验证

Use the commands in the [README](../README.md). To repeat the WebKit checks, install Playwright WebKit and set `BROWSER=webkit` when running interaction, resilience or controls. Use the same Node environment for every script. The resilience suite serves the release on a temporary loopback address and works with synthetic local saves.

按 [README](../README.md) 的命令运行。若要复测 WebKit，可安装 Playwright WebKit，并在运行交互、恢复或控件测试时设置 `BROWSER=webkit`。恢复测试采用临时本机服务器和模拟存档。

| Check · 检查 | What it exercises · 验证内容 |
| --- | --- |
| `tests/interaction.cjs` | 24 rapid-tap layouts per engine, deliberate follow-up answers, visible Hint and Scan focus, settings and purchase focus, accessible names and live feedback in two languages. 每个引擎 24 组连点场景、主动答题、键盘焦点及双语辅助信息。 |
| `tests/resilience.cjs` | Competing writes, stale restart, daily rollover across three phases, date-specific records, backup recovery and 27 missing resources. 多页写入、过期重开、三种阶段跨日、每日纪录、备份恢复及27 种资源加载失败。 |
| `tests/engine-regression.cjs` | A legal three-purchase badge route for each of 3,653 Daily seeds, Story protection timing, invalid save rejection and referral and renewal wording. 验证 3,653 个日期的每日勋章路径、故事模式保护时机、异常存档和案例条件。 |
| `tests/controls.cjs` | Uses play-generated checkpoints to repeat all 96 answers and 42 document pairs in both languages. Exercises the 122 standard action IDs. Recovery actions are separate. 用游玩生成的存档检查两种语言下所有 96 个选项、42 组文件及 122 个常规操作标识，恢复操作另测。 |
| `tests/coverage.cjs` | Records V8 function entry in external game scripts, including callbacks and simulated fallback conditions. This does not measure branch coverage. 记录外部游戏脚本函数执行情况，包含回调及模拟故障，未测量分支覆盖率。 |

## Chromium 143.0.7499.0

| Suite · 测试 | Result · 结果 |
| --- | --- |
| `tests/browser.cjs` | Passed 154 clicks, 171 taps and 269 layout checks, covering 25 action types and all 12 upgrades. 154 次点击、171 次触屏操作、269 次布局检查，覆盖 25 类操作及全部 12 项升级。 |
| Story · 故事 | English 7,140 points and Chinese 4,650 points with different purchase and hint strategies. Both completed 32 cases with $3,221 in reviewed payments. 不同购买与提示策略，中英文均完成 32 案，复核后赔付合计 3,221 游戏货币单位。 |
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
| 50%, save coins · 五成正确，攒币 | 2.6% | 21.5% |
| 75%, save coins · 七成半正确，攒币 | 84.1% | 73.9% |
| 75%, prioritize trust · 优先保信任 | 96.4% | 81.6% |
| 75%, prioritize score · 优先冲分 | 57.9% | 67.0% |
| 100%, all strategies · 全对，所有策略 | 100% | 100% |

At 75% accuracy the trust strategy earned a mean 2,864 story points, while the score strategy earned 3,260 and lost more often. Starting daily trust was reduced from 45 to 32 after an earlier random baseline completed 8.7% of daily rounds. All tested runs terminated. This does not prove that the optimal strategy has been found.

在 75% 正确率下，保信任策略的故事模式平均得分为 2,864，冲分策略为 3,260，但更容易失败。早期模拟中，每日挑战的随机基线通关率为 8.7%，因此将初始信任从 45 调至 32。所有模拟均正常结束，尚未证明最优策略。

## Review and fixes · 复盘与修正

- Removed a redundant opening menu button. The day label still opens the queue. On narrow screens the story sits above the file and the jump button moves directly to the claim. 删去开场重复的菜单按钮，仍可点日期查看队列。窄屏上下排布，按钮可直接跳至当前案件。
- Restored keyboard focus on Take the file after reload and added an assertion. The earlier version scrolled but left the focus behind. 修正重载后接过材料时只滚动不移动键盘焦点的问题，并添加回归检查。
- Added the day-two reminder about hints and a different reaction on corrected files. Reloading does not erase the result. 第二班提示积分规则变化，纠错案件显示对应的居民反应，重载后继续保留。
- Two Chromium targets exited during a concurrent batch. The affected full touch campaign and layout sweep were repeated separately. For reproducible runs use one suite at a time. 并行批次中有两个 Chromium 页面退出，随后分别重测完整触屏流程与布局。建议逐套运行测试。

## Limits · 局限

Automated playthroughs and visual review only. No human retention study, measured average session time, physical iPhone test, full screen-reader audit or independent insurance sign-off. Browser emulation cannot establish availability on a specific carrier or device.

以上为自动化试玩及画面检查。未开展真人留存研究、验证平均游戏时长、进行 iPhone 真机或完整读屏测试，也未经过独立保险专业审定。模拟浏览器不能证明特定设备或运营商的可达性。
