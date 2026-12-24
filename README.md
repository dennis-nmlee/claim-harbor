# Claim Harbor | 理赔港湾

**[Play now · 立即游玩](https://dennis-nmlee.github.io/claim-harbor/)**　·　[Rules · 玩法](docs/mechanics.md)　·　[Design · 设计](docs/design.md)　·　[Tests · 测试](docs/testing.md)

A receipt for $90. Two nights in hospital. A policy that pays $60 a night. How much does Leo get?

Run a health insurance claims desk in a seaside town. Read the file, check the contract and make the call. A member can return with a corrected bill or an appeal days later. Keep the town's trust through eight shifts to win.

账单只有 90 美元，住院两晚，保单约定每晚给付 60 美元。里奥该拿到多少赔款？

在海港小镇经营健康险理赔台。读材料、核条款、做决定。几天后，同一位会员可能带着更正的账单或申诉证据回来。完成八个班次，守住信任即可通关。

## Before the last ferry · 末班船之前

Mia takes two ferries to ask about one bill. Your insurer gives you eight shifts to prove the island needs a local claims desk. While a storm closes in, June is chasing a missing referral and Sam is trying to prove that his visit was real.

- Choose how to prepare for tomorrow after each shift. The next day, find out who benefited. Check **Claims → My story** to follow the residents and see your choices.
- Discover **eight endings**. Your calls, member trust, evidence puzzles, team upgrades and seven staffing choices shape the final scene. **Badges → Endings** gives hints without revealing undiscovered stories.
- **Returning players** resume where they left off. **Settings → Return to title** keeps the current run. A confirmed restart starts the whole story from day one and keeps unlocked endings.

米娅为问一张账单坐了两趟船。公司给了你八个班次，证明岛上需要一个理赔服务台。风暴逼近，琼还在追查一份转诊单，山姆则要证明自己确实去过诊所。

- 每次换班为明天安排工作，第二天就能看到选择带来的变化。在**理赔台 → 我的故事**回顾居民的经历和你的决定。
- **八种结局**由理赔判断、居民信任、证据拼图、团队升级和七次工作安排共同决定。在**勋章 → 故事结局**查看解锁条件，未收集的故事会保密。
- 老玩家自动续玩。在**设置 → 回到标题画面**可保留当前进度。确认重新开始后，将从第一天重玩，已解锁的结局仍会保留。

<p align="center">
  <img src="docs/title.jpg" width="31%" alt="Story opening · 故事开场">
  <img src="docs/chapter.jpg" width="31%" alt="Storm preparations · 风暴前的决定">
  <img src="docs/finale.jpg" width="31%" alt="One possible ending · 一种结局">
</p>


![Story mode in a desktop browser · 电脑端故事模式](docs/desk.jpg)

## At the desk · 在理赔台

- **32 claims** cover reimbursement, fixed benefits, deductibles, pre-existing conditions, medical necessity, provider alerts, code mismatches, other insurance and appeals. A review team corrects every error before payment. Automatic denials never earn a bonus.
- **Seven evidence puzzles** ask you to pack exactly two documents. Choose a shift perk and spend coins on **12 team upgrades**. Try specializing in accuracy or building a high-scoring streak.
- **Daily challenge** draws eight cases using the UTC date. The daily and story modes have separate saves. Both allow unlimited retries.
- **32 宗案件**涵盖费用报销、定额给付、免赔额、既往症、医疗必要性、机构预警、编码差异、多份保险及申诉。所有错误均在赔付前由复核团队纠正。拒赔不会带来额外奖励。
- **七道证据拼图**要求从四份文件中挑出两份。换班时可选择加成，用金币购买 **12 项团队升级**，在稳妥通关和连对冲分之间取舍。
- **每日挑战**根据 UTC 日期抽取八宗案件，与故事模式独立存档，可反复挑战。

<p align="center">
  <img src="docs/mobile.jpg" width="31%" alt="Mobile claim · 手机核赔">
  <img src="docs/decision.jpg" width="31%" alt="Review explanation · 复核说明">
  <img src="docs/evidence.jpg" width="31%" alt="Evidence puzzle · 证据拼图">
</p>

Tap any decision or press **A / B / C**. **Enter** continues after review and **Esc** closes a panel. Use the header to change languages. Settings includes sound, reduced motion and a confirmed restart for the active run. Sound starts off. No login, timer, ads, analytics scripts, external fonts or paid services.

点选答案或按 **A / B / C**。复核后按回车键继续，按 **Esc** 关闭弹窗。顶部可切换中英文。设置中可以开启音效、减少动态效果或确认重开本局。音效默认关闭。无需登录、无倒计时、无广告、无分析脚本、无外部字体或付费服务。

## Continuing a run · 继续游戏

Progress stays in this browser. If two tabs play the same run, a stale tab asks you to load the latest save before it can make a decision. When the Daily changes at 08:00 in Shanghai, choose today's set or return to Story. **Crew builder** takes three upgrades in Daily or four in Story. The shop marks upgrades that have no remaining use.

进度保存在当前浏览器。若两个标签页同时游玩同一局，旧页面会提示载入最新进度。每日挑战在上海时间上午 8 点更新，可选择进入今日挑战或返回故事模式。**组建团队**勋章在每日挑战需购买三项升级，故事模式需四项。商店会标出本局已无法生效的升级。

## Development · 本地开发

Open `index.html` directly, or serve this folder using `python3 -m http.server 8080` and visit `http://localhost:8080/`. All game files ship in this repository. No build step. Node.js is only needed for development tests.

可直接打开 `index.html`，或在本目录运行 `python3 -m http.server 8080` 并访问 `http://localhost:8080/`。仓库包含所有游戏文件，无需构建。只有开发测试需要 Node.js。

```sh
node tests/simulation.cjs
node tests/engine-regression.cjs
npm install --no-save playwright
node tests/endings.cjs
npx playwright install chromium webkit
node tests/browser.cjs
node tests/evidence.cjs
node tests/interaction.cjs
node tests/resilience.cjs
node tests/controls.cjs
node tests/coverage.cjs
node tests/story-ui.cjs
node tests/screens.cjs
BROWSER=webkit node tests/story-ui.cjs
BROWSER=webkit node tests/screens.cjs
```

- `engine.js` contains the local game rules. `cases.js` and `extras.js` contain the bilingual puzzles. `game.js` handles interactions, rendering and saves. `story.js` and `story.css` contain the narrative, journal, endings gallery and their responsive layouts.
- `art.js`, `icons.js`, `style.css` and `assets/` contain illustrations, interface art, animation, type and sound.
- 规则位于 `engine.js`，双语题库位于 `cases.js` 和 `extras.js`，交互与存档位于 `game.js`。剧情、日志、结局收藏及其自适应布局位于 `story.js` 和 `story.css`。美术与音效均随游戏提供。

## Scope and credits · 范围与制作

This is a fictional game. People, providers, terms, codes, probabilities and amounts are illustrative. No real claims data is collected. Do not use the puzzles to make insurance, medical, financial or legal decisions. AI assistance and fraud alerts are simulated mechanics. There is no live inference service. The browser stores game progress locally and clearing site data removes it. Hosting availability varies by network.

本游戏纯属虚构，人物、机构、条款、代码、概率和金额均为示例。游戏不收集真实理赔资料，不可据此作出保险、医疗、财务或法律决定。智能核赔与异常预警均为游戏模拟，不调用在线模型。清除网站数据会删除本机进度。网络状况会影响访问。

Created with OpenAI Codex from a human-provided game brief. AI assisted with design, code, bilingual cases, documentation and automated testing. The harbor, chapter illustrations and portraits were generated for this game, and the optional stamp effect was generated with OpenAI Sound. DM Sans is bundled under the [SIL Open Font License](assets/OFL.txt). No professional validation or measured average human play time is claimed.

根据用户提出的游戏构想，使用 OpenAI Codex 协助设计、编程、撰写双语案例与文档，并进行自动化测试。港湾、章节插画和头像为本游戏生成，盖章音效由 OpenAI Sound 生成。DM Sans 字体遵循 [SIL 开放字体许可](assets/OFL.txt)。尚未经过专业核赔认证或真人平均游戏时长测试。
