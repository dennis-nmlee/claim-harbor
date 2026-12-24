# Release checks · 发布前测试

## Chromium 143.0.7499.0

| Suite · 测试 | Result · 结果 |
| --- | --- |
| `tests/browser.cjs` | Passed 144 clicks, 158 taps and 255 layout checks, covering 22 action types and all 12 upgrades. 144 次点击、158 次触屏操作、255 次布局检查，覆盖 22 类操作及全部 12 项升级。 |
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
