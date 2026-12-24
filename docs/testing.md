# Release checks · 发布前测试

## Illustrated claims desk · 理赔窗口故事版

[Findings and fixes · 问题与修复](#findings-and-fixes--问题与修复)

Game rules, UI, scripted campaign tests and screenshot review are separate checks. Browser runs use local files and Playwright. Full campaigns exercise the player controls. Large branch sweeps also start from checkpoints produced by legal game actions. They do not enumerate every possible combination of choices, optional documents and purchases.

规则、界面、自动化战役和截图分开检查。浏览器测试使用本地文件与 Playwright。完整流程通过控件操作，大规模分支测试也从合法操作生成的存档开始。未穷举所有答题、文件、购买的交叉组合。

### 25 December 2026 · 2026 年 12 月 25 日

We found and addressed **five P1 and six P2 issue groups**. The most visible defect could skip a resident’s reaction after a double tap, hiding a consequence of the player’s decision. The most consequential save defect let impossible balances survive a reload. The table below links 24 areas of review to repeatable checks. The six-act [story map](design.md) shows which cases introduce each new skill.

共处理 **5 组 P1 和 6 组 P2 问题**。连点会跳过居民反馈，玩家因此看不到判案的后果。异常存档曾允许不可能的余额在重载后继续使用。下表列出 24 项检查及其复测脚本。六幕[剧情设计](design.md)说明每一阶段如何引入新的玩法。

| Areas · 测试项 | What to verify · 验收重点 | Checks in `tests/` · 测试脚本 |
| --- | --- | --- |
| 01–03 | First file, first four mistakes, tool unlocks · 首案、首班全错、工具解锁 | `engine-regression`, `counter` |
| 04–06 | Payment math, pending vs declined, repeat visits · 赔款计算、待处理与拒赔、再次到访 | `claims-audit`, `controls` |
| 07–09 | Paper matching, evidence packets, reward caps · 材料配对、证据拼图、奖励上限 | `receipts`, `evidence`, `desk-safety` |
| 10–12 | Shift consequences, journal timing, ending eligibility · 换班后果、日志时机、结局条件 | `story-ui`, `endings` |
| 13–15 | Upgrade value, score and trust, defeat and restart · 升级价值、得分与信任、失败与重开 | `claims-audit`, `simulation`, `browser` |
| 16–18 | Touch accuracy, narrow layouts, keyboard access · 触控准确性、窄屏布局、键盘操作 | `mobile`, `screens`, `interaction`, `desk-safety` |
| 19–21 | Bilingual consistency, illustration decoding, gallery persistence · 双语一致性、插图解码、结局收藏 | `counter`, `controls`, `story-ui` |
| 22–24 | Interrupted saves, competing tabs, daily rollover · 存档中断、多标签冲突、每日跨日 | `desk-safety`, `resilience` |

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
| `tests/coverage.cjs` | Chromium entered 207 of 207 measured function bodies. This includes callbacks and synthetic failures. It does not establish branch coverage. Chromium 执行了全部 207 个受测函数，含回调与模拟故障，不代表覆盖全部分支。 |

Portrait sizes range from 320 × 568 to 430 × 932. The suite also checks four landscape phone sizes, tablet portrait and landscape, and 1440 × 900 desktop. Use `BROWSER=webkit node tests/screens.cjs` or `BROWSER=webkit node tests/story-ui.cjs` for the second engine. Long paragraphs, case lists and some endings scroll vertically by design. Device emulation does not reproduce every keyboard, notch, font or browser toolbar.

手机竖屏从 320 × 568 至 430 × 932，另含四种手机横屏、平板横竖屏和 1440 × 900 桌面。长段落、案件列表及部分结局可上下滚动。模拟设备无法覆盖全部键盘、屏幕缺口、字体及浏览器工具栏。


The control sweep completed 1,709 clicks or taps plus 18 gallery disclosures in each engine. The 122 action IDs cover normal play. Startup, storage failure and recovery have separate tests. Timing tests measure the actual event interval. A pair more than 320 ms apart cannot count as a successful rapid-tap test. When the control sweep restores an independent checkpoint, it clears the preceding branch’s transient pointer state, just like a reload. Live journeys keep input protection enabled.

两种引擎分别完成 1,709 次点击或触屏操作和 18 次结局卡片展开操作。122 个操作标识覆盖常规游玩，另测启动、储存故障和恢复。连点测试测量实际事件间隔，不将超过 320 毫秒的两次点击算作有效连点。切换独立测试存档时会像重新加载页面一样清空上一路径的临时点按状态，连续游玩全程保留防连点机制。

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

## Findings and fixes · 问题与修复

**Baseline** · The published version at [f6c0b26](https://github.com/dennis-nmlee/claim-harbor/commit/f6c0b2681b757593d61b60196c364f27a6374708) already had six acts. Fresh, signed-out Chromium sessions reached the community ending in Chinese on a 390 × 844 viewport and the academy ending in English at 1440 × 900. The follow-up review checked the story and insurance logic as well as the controls. **P1** affects a decision, a saved run or the ability to see its outcome. **P2** affects clarity, continuity or layout.

**基线** · 上个公开版本已包含六幕剧情。未登录的 Chromium 在中文手机视口和英文桌面视口各完成一轮故事，抵达码头服务台及培训结局。复查范围包括剧情、理赔逻辑和实际操作。P1 影响判断、存档或结果查看，P2 影响理解、剧情连贯性或布局。

| Priority · 级别 | Observed problem · 现象 | Correction and verification · 修复与检查 |
| --- | --- | --- |
| P1 | A repeated tap on an answer could skip a reaction or open the Casebook. In both engines this reproduced at 390 × 844 in Story, 320 × 568 in Quick desk and 1440 × 900 on desktop. 连点选项会跳过结果，平板上还可能误开卷宗。 | Protect the position of the tap for 320 ms across the repaint. Check the actual event targets, timing, visible response and a later deliberate tap in `desk-safety` and `mobile`. 记录连点位置、时间和实际目标，验证保护窗口后再次点击仍可操作。 |
| P1 | A damaged checkpoint could pass validation when the coin and earned totals changed together, or with impossible trust, healing or point totals. 部分损坏的金币、信任、恢复量或得分曾通过校验。 | Check the ledger against past decisions and perks. Fall back to the prior valid checkpoint when available and show a recovery notice. Test a new decision, another save and a reload. 复算收支与判案记录，恢复有效备份时明确提示，复测后续操作与存档。 |
| P1 | Peer coaching could sell an extra scan even when existing scans covered every remaining file. 扫描次数已足够处理全部剩余案件时仍能买到额外扫描。 | Check remaining eligible scans, including specialist coverage and already scanned files. `claims-audit` checks 480 offers. 排除已扫描及免费扫描的案件，核对 480 种购买情形。 |
| P1 | The exception in Dev’s earlier claim and the ferry closure rule could be read as contradictory. Mia’s final bill did not name both $50 adjustments in the calculation. 前后保障例外和最后两笔同额扣减容易混淆。 | Explain ordinary access, the closure exception and the difference between a guest fee and deductible. Validate the source papers and unchanged payments. 明确正常交通、停航特例、陪护费和免赔额，复核原始凭证及赔款。 |
| P1 | The journal could show a staffing consequence before the next file was decided. 日志提前透露次日结果。 | Show the chosen assignment immediately. Reveal its effect only after review. Assert before and after all 21 choices in two languages. 换班时只记录选择，次日首案复核后显示后果，逐个测试 21 项选择。 |
| P2 | The date of the ferry closure and June’s location changed between scenes. Some endings left the bid unresolved. 停航时间、琼所在地点和合同结局前后不一。 | Align the hearing, the noon closure and the claim at 3 pm. Resolve the bid in the successful epilogues. Include the distinct final-file takeover when trust reaches zero. 统一听证、正午停航与下午三点就诊的时间，补全合同下落及末案信任归零时的交接。 |
| P2 | The eight slips, the clocks, the missing mail and the clinic’s print error were not consistently distinguished. 八份收据、时钟偏差、邮件失踪和打印故障之间的关系不清。 | Match one repeated ID and time to the sync fault. Preserve the independent evidence of withheld mail. Clarify the requested review in Kai’s return and the cabin type in the ship puzzle. 解释同步故障造成重号重时，另列扣信证据，明确周凯的复核事项和船舱题的舱位。 |
| P2 | Every zero-dollar result looked alike. 不同原因的零赔付显示相同。 | Label eight pending files separately from the single declined file with appeal rights. Check labels and amounts following every answer. 分开标注八宗待处理和一宗可申诉的拒赔，核对全部选项及金额。 |
| P2 | A player could learn a hint’s price only after selecting it. At full trust a successful inspection showed +0. 提示代价显示过晚，满信任核对成功只显示加零。 | Show Free or −30 pts on the control. Explain the full meter and name the reward icons for assistive technology. 提前标示积分影响，说明信任已满，给奖励图标添加无障碍名称。 |
| P2 | Some unaffordable offers gave no visible shortfall on touchscreens. A finished run asked the player to resume to buy. 部分升级只在悬停时提示差额，通关后仍建议继续购买。 | Show the shortfall and explain the closed shop after completion. Check both in English and Chinese. 展示缺少的金币，明确本局结束后不可升级，双语复测。 |
| P2 | At 280 px the header overflowed. On 320 × 480 the start button was partly below the fold. 极窄屏顶部溢出，矮屏开场按钮显示不全。 | Compact only the tight layouts. Exercise the title, case, result, dialogs and ending with narrow widths and simulated safe areas. 只在空间不足时压缩布局，核对窄屏、横竖屏和模拟安全区域。 |

### Reproduction · 复测方式

- `node tests/claims-audit.cjs` validates the current release. The compatibility run used three earlier local engines as optional arguments and accepted 128,725 checkpoints across four versions, including 36,704 for this release. Older saves missing historic staffing choices cannot support an exact reconstruction of every trust change. 当前版及三个旧版合计检验 128,725 个存档节点，其中当前版 36,704 个。缺少排班历史的旧存档无法准确复算每次信任变化。
- Run `tests/mobile.cjs` and `tests/desk-safety.cjs` in each browser. Mobile adds 306 views per engine across two languages, nine sizes and 17 UI states including reduced motion and simulated insets. 两种浏览器分别补测 306 个画面，覆盖 9 种尺寸、17 种状态、两种语言、减少动态效果和模拟安全区域。
- `node tests/published.cjs` checks the actual deployment. It runs a complete campaign in each language and tests the decisive input for all eight endings from legal checkpoints in disposable profiles. Files fetched by the game are compared with the local build. It requires the checkout to match the published revision. 公网验证使用独立临时浏览器，分别完成两轮故事，再从正常操作生成的存档验证八种结局的最后选择，核对实际加载文件和本地版本。


## Limits · 局限

Automated playthroughs and visual review only. No human retention study, measured average session time, physical iPhone test, full screen-reader audit or independent insurance sign-off. Browser emulation cannot establish availability on a specific carrier or device.

以上为自动化试玩及画面检查。未开展真人留存研究、验证平均游戏时长、进行 iPhone 真机或完整读屏测试，也未经过独立保险专业审定。模拟浏览器不能证明特定设备或运营商的可达性。
