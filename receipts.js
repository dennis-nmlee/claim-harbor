'use strict'

// Claim-specific paper exhibits, indexed by CASES. The first two records
// answer the precise question. The desk deals the papers in shuffled order.
const Receipts=[
  null,null,null,null,
  // Claim 005
  {
    ask:["Which papers show Zoe’s eligible charges and her remaining deductible?","哪两份材料能确认佐伊符合保障的费用和剩余免赔额？"],
    docs:[
      [["Itemized bill","费用明细"],["All $320 in services eligible.","$320 服务费全部符合条件。"]],
      [["Deductible ledger","免赔额台账"],["Current balance · $20","当前余额 · $20"]],
      [["Card slip","刷卡凭条"],["Clinic debit · $320. No breakdown.","诊所扣款 $320，未列明细。"]],
      [["Upload notice","上传通知"],["Attachment received. Contents unchecked.","附件已收，内容待核。"]]
    ],
    why:["The breakdown confirms what qualifies. The current ledger shows how much of the deductible is still unused.","费用明细确认了符合保障的项目，当前台账列明还剩多少免赔额。"]
  },
  // Claim 006
  {
    ask:["What establishes the clinic’s network status on the day and whether Dev’s visit was an emergency?","哪两份记录能确认就诊当天诊所是否在网，以及德夫是否急诊？"],
    docs:[
      [["Network roster","网络名册"],["Hill branch · outside on visit date","山坡分院 · 就诊当日未入网"]],
      [["Visit record","就诊记录"],["Hill branch · routine visit","山坡分院 · 常规就诊"]],
      [["Payment receipt","付款收据"],["$150 collected in full.","已收足 $150。"]],
      [["Clinic letterhead","诊所信笺"],["Group logo only. No branch shown.","仅有集团标志，未标分院。"]]
    ],
    why:["The dated roster locates the branch. The visit record gives the actual type of care. A price or a logo cannot establish either.","当日名册能确认分院的在网状态，就诊记录能确认就诊类型。单看价格或标志无法判断。"]
  },
  // Claim 007
  {
    ask:["Which two records show why June’s file mentions a referral but still lacks the required copy?","哪两份记录能解释为什么琼的卷宗虽提到转诊，却仍缺所需副本？"],
    docs:[
      [["Specialist note","专科记录"],["J7 · planned visit. Referral mentioned.","J7 · 预约就诊，提及转诊。"]],
      [["Attachment list","附件清单"],["J7 · dated referral not attached","J7 · 未附注明日期的转诊单"]],
      [["Clinic receipt","诊所收据"],["J7 · specialist fee $140","J7 · 专科费 $140"]],
      [["Envelope","信封"],["Blue paper. No list of contents.","蓝色信封，未列内件。"]]
    ],
    why:["The specialist mentions a referral. The attachment list confirms there is no dated copy on file yet.","专科记录提及转诊，附件清单则证实卷宗尚无带日期的副本。"]
  },
  // Claim 008
  {
    ask:["Which two originals disagree about the service code on Lily’s visit L8?","关于莉莉的 L8 就诊，哪两份原始单据记载的服务代码不一致？"],
    docs:[
      [["Clinic invoice","诊所发票"],["L8 · P8 billed at $220","L8 · P8 收费 $220"]],
      [["Signed visit note","签字就诊记录"],["L8 · service P3 recorded","L8 · 记录服务 P3"]],
      [["Fee schedule","收费目录"],["P3 · $120. P8 · $220.","P3 收费 $120，P8 收费 $220。"]],
      [["Booking slip","预约单"],["L8 · service to be confirmed","L8 · 服务项目待定"]]
    ],
    why:["The invoice and signed visit note refer to L8 but carry different codes. A fee schedule cannot resolve the conflict.","发票和签字就诊记录都对应 L8，却写着不同代码。价格表无法消除这一矛盾。"]
  },
  // Claim 009
  {
    ask:["Which two records place Mia’s actual visit against the first covered day?","要比较米娅实际就诊日与保障起始日，应核对哪两份记录？"],
    docs:[
      [["Attendance register","到诊登记"],["Routine visit · policy day 30","常规就诊 · 保单第 30 天"]],
      [["Waiting clause","等待期条款"],["Routine cover starts on day 31.","常规就诊保障从第 31 天开始。"]],
      [["Intake stamp","收件登记戳"],["Logged on policy day 35.","保单第 35 天登记收件。"]],
      [["Desk calendar","理赔台日历"],["Day 31 · office opens at nine","第 31 天 · 九点开门"]]
    ],
    why:["The attendance entry dates the service. The waiting clause sets the first covered day. Later paperwork cannot move the visit.","到诊登记确定服务日期，等待期条款确定起保日。之后办理手续不会改变就诊日。"]
  },
  // Claim 010
  {
    ask:["Which papers identify the condition Kai had before joining and assess its link to this visit?","哪两份材料能确认周凯投保前已有的疾病，以及它与本次就诊的关联？"],
    docs:[
      [["Enrollment declaration","投保申报"],["Kora present before enrollment.","投保前已有柯拉症。"]],
      [["Independent opinion","独立复核意见"],["This $95 visit unrelated to Kora.","本次 $95 就诊与柯拉症无关。"]],
      [["Clinic receipt","诊所收据"],["Current visit · $95","本次就诊 · $95"]],
      [["Archive tab","档案标签"],["History folder. No condition listed.","病史档案，未列疾病名称。"]]
    ],
    why:["The intake declaration identifies Kora. The independent opinion addresses this visit specifically. A history label cannot establish a link by itself.","投保申报列明柯拉症，独立意见专门评估了本次就诊。仅凭病史标签不能确定关联。"]
  },
  // Claim 011
  {
    ask:["Which two records give Theo’s date of service and the available balance for that year?","哪两份记录能确认西奥就诊的日期和该年度的可用余额？"],
    docs:[
      [["Service invoice","服务发票"],["T11 · Dec 29 visit · $180","T11 · 12 月 29 日就诊 · $180"]],
      [["Closing ledger","年末台账"],["December balance · $65","十二月余额 · $65"]],
      [["Filing stamp","申请戳"],["T11 · received in January","T11 · 一月收件"]],
      [["Opening ledger","年初台账"],["January balance · $500","一月余额 · $500"]]
    ],
    why:["Use the service date to pick the ledger. The January filing stamp does not move a December visit into the new year.","按就诊日选择额度台账。一月的申请戳不会把十二月的就诊转入新年度。"]
  },
  // Claim 012
  {
    ask:["Which two papers prove the original L8 bill was withdrawn and identify its signed replacement?","哪两份材料能证明 L8 原账单已撤销，并确认签字替换单？"],
    docs:[
      [["Void register","作废登记"],["L8 · $220 P8 invoice voided","L8 · $220 的 P8 发票作废"]],
      [["Signed correction","签字更正单"],["L8 · P3 replacement · $120","L8 · P3 替换账单 · $120"]],
      [["Original invoice","原发票"],["L8 · P8 · $220 as first billed","L8 · 初次开票 P8 · $220"]],
      [["Unsent draft","未发草稿"],["L8 · proposed P3. Unsigned.","L8 · 拟改为 P3，未签字。"]]
    ],
    why:["The void entry closes the P8 invoice. The signed P3 replacement matches the recorded service. A draft or a price list has no such effect.","作废记录撤回了 P8 发票，签字更正的 P3 账单与就诊记录相符。草稿和价目表都不能完成更正。"]
  },
  // Claim 013
  {
    ask:["Which records document the extra night’s actual cost and the missing evidence for Noor’s review?","哪两份记录能确认努尔延住一晚的实际费用和复核所缺的材料？"],
    docs:[
      [["Hospital receipt","医院收据"],["N13 · extra night · $250","N13 · 延住一晚 · $250"]],
      [["Review checklist","复核清单"],["N13 · extension note missing","N13 · 尚缺延住说明"]],
      [["Admission note","入院说明"],["N13 · initial admission only","N13 · 仅解释初次入院"]],
      [["Room rate card","病房价目表"],["Nightly quote · $250","每晚报价 · $250"]],
      [["Ward calendar","病区日历"],["Visiting hours extended.","探视时间延长。"]]
    ],
    why:["The receipt records the extra charge. The file checklist shows why the reviewer cannot yet assess the extension. The original admission note covers a different decision.","收据列明延住费用。卷宗清单显示复核员还缺少判断延住理由的记录。最初的入院说明只涉及入院决定。"]
  },
  // Claim 014
  {
    ask:["Which two binding records show whether Anna had a day without cover at renewal?","哪两份生效文件能确认刘安娜续保时保障是否中断过一天？"],
    docs:[
      [["Expiring certificate","旧保单凭证"],["Covered through June 30 inclusive.","保障截至 6 月 30 日当日。"]],
      [["Renewal endorsement","续保批单"],["Renewal effective July 1.","续保于 7 月 1 日生效。"]],
      [["Card printer","制卡记录"],["Replacement card printed July 1.","新卡于 7 月 1 日印制。"]],
      [["Mailroom stamp","收发室戳"],["Renewal pack posted June 30.","续保资料于 6 月 30 日寄出。"]],
      [["Visit receipt","就诊收据"],["July 1 · $160","7 月 1 日 · $160"]]
    ],
    why:["Compare the last covered day with the first day of renewal. The date a card was printed or mailed cannot establish either boundary.","比较旧保单保障的最后一天与续保生效首日。制卡或寄送日期都不能确定保障起止日。"]
  },
  // Claim 015
  {
    ask:["Which two records show why Sam’s file S15 needed an extra check and how it ended?","哪两份记录能说明山姆的 S15 案件为何需要额外核验，以及核验结果？"],
    docs:[
      [["Provider alert","机构预警"],["S15 · listed clinic. Second check required.","S15 · 机构在关注名单，需二次核验。"]],
      [["Signed second check","二次核验签单"],["S15 · visit, code and $70 receipt match.","S15 · 就诊、代码与 $70 收据相符。"]],
      [["Work queue","工作队列"],["S15 · second check assigned","S15 · 二次核验已派单"]],
      [["Clinic receipt","诊所收据"],["S15 · $70 collected","S15 · 已收 $70"]],
      [["Review archive","复核档案"],["S51 · second check pending","S51 · 二次核验待处理"]]
    ],
    why:["The provider alert triggered the check. Only the completed review for S15 resolves it. A similar file number or a pending task cannot substitute for the finding.","机构预警触发了核验。必须查看 S15 已完成的复核意见，不能拿相似案号或待办任务替代。"]
  },
  // Claim 016
  {
    ask:["Which two posted charges let you apply Leo’s room limit night by night?","要逐晚应用里奥的房费限额，应选哪两笔已入账的实际房费？"],
    docs:[
      [["Ward ledger 1","病房账页一"],["R16 · first night posted · $160","R16 · 首晚入账 · $160"]],
      [["Ward ledger 2","病房账页二"],["R16 · second night posted · $60","R16 · 次晚入账 · $60"]],
      [["Room summary","房费合计单"],["R16 · two nights combined · $220","R16 · 两晚合计 · $220"]],
      [["Nightly limit","每晚限额"],["Room plan · $100 per night","病房计划 · 每晚 $100"]],
      [["Cash certificate","津贴保单"],["Separate hospital cash · $60 nightly","独立住院津贴 · 每晚 $60"]]
    ],
    why:["The ward posted a separate amount for each night. A combined total loses that split. The cash certificate belongs to a separate benefit.","病区将两晚房费分别入账。合计数看不出每晚的差异。住院津贴凭证对应另一项保障。"]
  },
  // Claim 017
  {
    ask:["Which two records establish Dev’s full eligible bill and what the first insurer actually paid?","哪两份记录能确认德夫符合条件的账单总额，以及第一家保险公司实际已赔的金额？"],
    docs:[
      [["Final invoice","最终发票"],["D17 · eligible total $600","D17 · 符合条件合计 $600"]],
      [["First payer transfer","首家赔付回执"],["D17 · $450 settled","D17 · 已赔付 $450"]],
      [["Our estimate","本保单估算"],["D17 · $300 if sole payer","D17 · 若单独承保为 $300"]],
      [["Benefit quotation","保障报价"],["D17 · $450 proposed, not issued","D17 · 初估 $450，尚未支付"]],
      [["Payment trace","赔款查询单"],["D17 · transfer date only. Amount blank.","D17 · 仅列转账日期，金额空白。"]]
    ],
    why:["Match the final bill to the completed first payment. A quotation or our own standalone estimate does not show how much was already reimbursed.","将最终账单与第一家保险公司的已完成赔付对应。报价和本保单单独承保时的估算不能证明此前实际已赔多少。"]
  },
  // Claim 018
  {
    ask:["Which papers establish what Wei applied for and how many nights the ward verified?","哪两份文件能确认林伟申请的保障类型和病区已核实的住院晚数？"],
    docs:[
      [["Signed application","签字申请表"],["W18 · hospital cash selected","W18 · 已选住院津贴"]],
      [["Ward certificate","病区证明"],["W18 · three nights verified","W18 · 核实住院三晚"]],
      [["Expense settlement","费用结算单"],["W18 · other insurer paid $500","W18 · 其他保险公司已报销 $500"]],
      [["Benefit maximum","给付上限"],["Cash · no more than two nights","津贴 · 最多两晚"]],
      [["Admission plan","入院计划"],["W18 · planned stay, unconfirmed","W18 · 预计住院，尚未核实"]]
    ],
    why:["The signed application selects the benefit. The ward verifies the length of stay. The plan’s maximum and the other insurer’s transfer answer different questions.","签字申请表确定保障项目，病区确认实际住院晚数。保单上限与其他保险公司的转账分别回答的是其他问题。"]
  },
  // Claim 019
  {
    ask:["Which records confirm the outcome of Noor’s necessity review and identify a guest cost on that same stay?","哪两份记录能确认努尔延住必要性的复核结果，并指出该次住院的陪护费？"],
    docs:[
      [["Final review","最终复核"],["N13 · extra night necessary","N13 · 确认有必要延住一晚"]],
      [["Itemized receipt","明细收据"],["N13 · $250 includes $30 guest fee","N13 · $250 含 $30 陪护费"]],
      [["Initial checklist","最初清单"],["N13 · note missing at intake","N13 · 收件时缺延住说明"]],
      [["Card record","刷卡记录"],["N13 · $250 total charged","N13 · 合计扣款 $250"]],
      [["Guest tariff","陪护价目表"],["Guest rate · $30 if booked","如预约陪护 · 收费 $30"]]
    ],
    why:["Match the final opinion to the N13 itemization. The original checklist predates the decision. The guest line still needs separate treatment.","将最终复核意见与 N13 的明细匹配。最初的清单早于复核结论。陪护项目仍须单独处理。"]
  },
  // Claim 020
  {
    ask:["Which two records identify the exact line on Theo’s new invoice that was paid earlier?","哪两份记录能查出西奥新发票中具体哪一项已赔过？"],
    docs:[
      [["Current itemization","本次明细"],["Exam E9 · $90. Fee F4 · $40.","检查 E9 · $90。费用 F4 · $40。"]],
      [["Settlement register","结算登记"],["Earlier invoice · F4 paid $40","前一张发票 · F4 已赔 $40"]],
      [["Invoice cover","发票封页"],["Current total · $130. No lines.","本次合计 $130，未列项目。"]],
      [["Draft claim","申请草稿"],["F4 · $40 requested","F4 · 申请 $40"]],
      [["Other fee record","其他费用记录"],["F7 · same $40 rate, no payment entry","F7 · 同价 $40，未列赔款"]]
    ],
    why:["Line F4 appears on the new bill and a settled entry. An equal fee under a different line code is no match. The separate exam retains its own status.","F4 同时出现在新账单和已结算记录上。同额但不同编号的费用无法证明重复。检查费要另行核对。"]
  },
  // Claim 021
  {
    ask:["Which records establish the repeated number and time across members, and the result of the first check?","哪两份记录能确认多位会员的编号和时间相同，以及初核的结果？"],
    docs:[
      [["Batch comparison","批次比对表"],["8 members · same clinic, ID B8 and time","8 名会员 · 同诊所、同编号 B8、同时间"]],
      [["Initial review","初核意见"],["B8 group · cause unexplained","B8 批次 · 原因未明"]],
      [["Single receipt","单张收据"],["B8 · one visit shown","B8 · 只列一次就诊"]],
      [["Provider archive","机构档案"],["S15 · earlier individual check passed","S15 · 此前单案核验通过"]],
      [["Upload counter","上传计数器"],["8 files received. No member detail.","收到 8 个文件，未列会员信息。"]]
    ],
    why:["The comparison sheet spans eight members at one clinic. The first check left the cause open. One receipt or an earlier provider check cannot resolve the group pattern.","比对表涵盖同一诊所的八名会员。初核尚未查清原因。单张收据或此前的机构核验无法解释整批异常。"]
  },
  // Claim 022
  {
    ask:["Which two entries prove how far apart Mia’s E6 visits were and whether the deductible was already used?","哪两项记录能确认米娅 E6 的两次就诊相隔多久，以及此前是否已扣免赔额？"],
    docs:[
      [["Episode log","就诊事件记录"],["E6 · return six days after first visit","E6 · 距初诊六天复诊"]],
      [["Applied deductible","免赔额扣减记录"],["E6 · full $50 used at first visit","E6 · 初诊已扣足 $50"]],
      [["Benefit schedule","保障表"],["Per episode · $50 deductible","每次事件 · 免赔额 $50"]],
      [["Claim receipt","理赔收件单"],["E6 · $180 filed. No visit dates.","E6 · 申请 $180，未列就诊日。"]],
      [["Prior episode","旧事件记录"],["E5 · $50 already used","E5 · 已扣 $50"]]
    ],
    why:["Use the same episode code on both records. The visit dates establish the gap. A benefit schedule sets a deductible but cannot show that it was met.","核对两份记录上的同一事件编号。就诊日决定间隔。保障表只能说明免赔额标准，不能证明此前已扣。"]
  },
  // Claim 023
  {
    ask:["Which two current records show the amount Anna actually owes after the waiver and her remaining deductible?","哪两份当前记录能确认刘安娜减免后实际应付的金额和剩余免赔额？"],
    docs:[
      [["Signed final bill","签字终账"],["A23 · $500 less $100 waived · due $400","A23 · $500 减免 $100，应付 $400"]],
      [["Current ledger","当期台账"],["A23 · $40 deductible remaining","A23 · 剩余免赔额 $40"]],
      [["Original estimate","最初估价"],["A23 · $500 before discounts","A23 · 折扣前 $500"]],
      [["Clinic memo","诊所便笺"],["A23 · waiver requested. Amount blank.","A23 · 申请减免，金额空白。"]],
      [["Plan leaflet","计划简介"],["Visit payment capped at $320.","每次就诊赔付上限 $320。"]]
    ],
    why:["The signed final bill reflects the waiver. Use the current deductible balance separately. An advertised limit cannot show either amount.","签字终账已计入减免，还需另查当前免赔额余额。宣传的赔付上限无法证明这两项金额。"]
  },
  // Claim 024
  {
    ask:["Which papers place Kai’s $210 file in the year currently recorded and show why the Kora link is uncertain?","哪两份材料能确认周凯 $210 案件目前登记的保单年度，以及与柯拉症关联不明的原因？"],
    docs:[
      [["Claim register","理赔登记簿"],["K24 · $210 · year one on record","K24 · $210 · 现登记为首年"]],
      [["Clinic bill","诊所账单"],["K24 · prior Kora. Visit reason blank.","K24 · 既往柯拉症，就诊原因空白。"]],
      [["Earlier review","以往复核"],["$95 visit · unrelated to Kora","$95 的就诊 · 与柯拉症无关"]],
      [["Contract excerpt","合同摘录"],["First-year exclusion for linked visits.","首年除外相关就诊。"]],
      [["Archive index","档案索引"],["Kora history folder · no visit ID","柯拉症病史夹 · 无就诊编号"]]
    ],
    why:["Read the year currently on K24 and the blank visit reason together. The old opinion concerned a different visit. A history entry alone cannot answer the link question.","要把 K24 目前登记的年度和空白的就诊原因一起看。旧复核意见对应另一次就诊，病史条目也不能单独证明本次关联。"]
  },
  // Claim 025
  {
    ask:["Which two records establish whether June’s referral was issued before the specialist visit in file J7?","核对哪两份记录能判断琼的 J7 转诊单是否在专科就诊前签发？"],
    docs:[
      [["Verified referral","核实的转诊单"],["J7 · signed and issued May 16","J7 · 5 月 16 日签发"]],
      [["Specialist register","专科登记"],["J7 · seen May 18 · $140","J7 · 5 月 18 日就诊 · $140"]],
      [["Copy stamp","复印戳"],["J7 · copied after the visit","J7 · 就诊后复印"]],
      [["Appeal stamp","申诉戳"],["J7 · appeal received after copy deadline","J7 · 补件期限过后才收到申诉"]],
      [["Previous denial","原拒赔通知"],["J7 · deadline passed without copy","J7 · 截止时未收到副本"]],
      [["Appointment book","预约簿"],["J7 · requested May 16. Date unconfirmed.","J7 · 5 月 16 日申请预约，日期待定。"]]
    ],
    why:["The signed referral gives the issue date. The specialist register gives the visit date. Copying, filing and appeal dates cannot replace those two dates.","签字转诊单确定签发日，专科登记确定就诊日。复印、提交和申诉日期都不能代替这两个日期。"]
  },
  // Claim 026
  {
    ask:["Which two signed entries show Wei had separate visits that day and which one was already settled?","哪两条签字记录能证实林伟当天确实就诊两次，并查明哪次已赔？"],
    docs:[
      [["Morning register","上午登记"],["Signed · V1 at 09:00 · $60 paid","已签字 · 09:00 就诊 V1 · 已赔 $60"]],
      [["Afternoon register","下午登记"],["Signed · V2 at 15:00 · $75 on hold","已签字 · 15:00 就诊 V2 · $75 暂缓"]],
      [["Duplicate alert","重复预警"],["V2 flagged by date alone.","V2 仅因日期相同触发预警。"]],
      [["Upload archive","上传档案"],["Earlier case · two copies, one visit","旧案 · 上传两份，实际就诊一次"]],
      [["Unsigned draft","未签字草稿"],["V2 · $75 proposed","V2 · 拟赔 $75"]],
      [["Daily total","当天合计"],["Charges · $135. Status omitted.","收费 $135，未列状态。"]]
    ],
    why:["The signed morning and afternoon entries have different visit IDs and payment states. The portal retry, a draft or a combined total cannot establish that distinction.","上午和下午的签字记录分别对应不同的就诊编号和赔付状态。上传重试、草稿或合计金额都无法证明这一点。"]
  },
  // Claim 027
  {
    ask:["Which records show the earlier payment for Theo’s T11 visit and the amount newly restored for its service year?","哪两份记录能确认西奥 T11 就诊此前的实赔和该就诊年度新恢复的额度？"],
    docs:[
      [["Payment register","赔付登记簿"],["T11 · Dec 29 bill $180 · paid $65","T11 · 12 月 29 日账单 $180 · 已赔 $65"]],
      [["Posted adjustment","入账调整"],["T11 service year · $90 restored","T11 就诊年度 · 恢复额度 $90"]],
      [["Old balance","原额度记录"],["Before T11 · $65 available","T11 之前 · 可用 $65"]],
      [["Renewal statement","续年对账单"],["January · $500 available","一月 · 可用 $500"]],
      [["Audit draft","审计草稿"],["T11 · adjustment awaiting approval","T11 · 调整待批"]],
      [["Clinic invoice","诊所发票"],["T11 · $180 billed, no payment record","T11 · 收费 $180，未列赔款"]]
    ],
    why:["The old settlement stays in place. Only the posted audit adjustment adds capacity to that year. The January balance belongs to another year.","旧赔款继续有效。只有已入账的审计调整能增加该年的可用额度。一月余额属于另一年度。"]
  },
  // Claim 028
  {
    ask:["Which new records settle both the corrected service year and the Kora link for Kai’s K24 appeal?","周凯的 K24 申诉中，哪两份新记录能分别确定更正后的就诊年度和与柯拉症的关联？"],
    docs:[
      [["Appeal correction","申诉更正单"],["K24 · verified visit on day 1 of year 2","K24 · 核实为第 2 年第 1 天就诊"]],
      [["Review finding","复核结论"],["K24 · $210 visit linked to Kora","K24 · $210 就诊与柯拉症相关"]],
      [["Original index","原始索引"],["K24 · year one, since superseded","K24 · 原登记首年，现已被更正"]],
      [["Old opinion","旧复核意见"],["$95 visit · no Kora link","$95 就诊 · 与柯拉症无关"]],
      [["Original bill","原账单"],["K24 · Kora history, reason missing","K24 · 柯拉症病史，未列就诊原因"]],
      [["Filing log","收件记录"],["Appeal filed in year two.","申诉在第二年提交。"]]
    ],
    why:["The verified correction moves this visit to the first day of year two. The independent finding addresses K24, unlike the earlier opinion on a different visit.","经核实的更正将本次就诊改到第二年的第一天。独立复核针对 K24，此前的意见则对应另一次就诊。"]
  },
  // Claim 029
  {
    ask:["Which two time records show whether Dev’s outside visit fell within a verified loss of all network access?","哪两份时间记录能确认德夫去网外就诊时，是否确实无法到达任何在网诊所？"],
    docs:[
      [["Ferry log","渡轮日志"],["Verified · all network clinics cut off from 12:00","已核实 · 12:00 起所有在网诊所无法到达"]],
      [["Outside clinic entry","网外诊所登记"],["D29 · seen 15:00 · $200","D29 · 15:00 就诊 · $200"]],
      [["Storm forecast","风暴预报"],["09:00 · possible disruption at noon","09:00 预报 · 中午可能停航"]],
      [["Booking record","预约记录"],["D29 · appointment requested at 10:00","D29 · 10:00 提出预约"]],
      [["Earlier receipt","旧收据"],["Previous routine visit · $150","此前常规就诊 · $150"]],
      [["Card terminal","刷卡终端"],["D29 · processed 15:30 · $200","D29 · 15:30 扣款 · $200"]]
    ],
    why:["The ferry log dates the actual closure of every network route. The outside clinic records the visit itself. A forecast, booking or payment time would compare the wrong events.","渡轮日志记录全部在网路线实际停航的时刻，网外诊所记录实际就诊时刻。预报、预约或付款时间都不能代替这些时间。"]
  },
  // Claim 030
  {
    ask:["Which two records establish the emergency status of Noor’s N30 stay and whether necessity review is complete?","哪两份材料能确认努尔的 N30 住院是否属于急诊，以及医疗必要性复核是否完成？"],
    docs:[
      [["Admission certificate","入院证明"],["N30 · emergency admission verified","N30 · 已核实急诊入院"]],
      [["Necessity register","必要性复核登记"],["N30 · assessment pending","N30 · 等待评估"]],
      [["Outage report","通信故障报告"],["Advance approval line unavailable.","预先授权线路中断。"]],
      [["Earlier clearance","以往核准单"],["N13 · extra night necessary","N13 · 确认延住一晚有必要"]],
      [["Hospital invoice","医院发票"],["N30 · $300 billed","N30 · 收费 $300"]],
      [["Call record","通话记录"],["N30 · reviewer contacted, no findings listed","N30 · 已联系复核员，未列结论"]]
    ],
    why:["The hospital confirms an emergency. The necessity register still has an open task for N30. A phone outage proves neither point. The prior clearance was for N13.","医院确认属于急诊。N30 的必要性复核在登记簿上仍未完成。断线本身无法证明这两点，之前核准的是 N13。"]
  },
  // Claim 031
  {
    ask:["Which two audit papers identify the verified visit in batch B8 and the status of the seven other files?","B8 批次中，哪两份审计记录能确认已核实的就诊，以及其余七份文件的状态？"],
    docs:[
      [["Auditor match","审计比对单"],["B8 · Sam’s $110 bill matched to a unique visit","B8 · 山姆的 $110 账单对应独立就诊"]],
      [["Audit queue","审计队列"],["B8 · seven other files awaiting checks","B8 · 其余七份待核实"]],
      [["System finding","系统调查结论"],["B8 · sync fault copied one ID and time onto eight bills","B8 · 同步故障使八张账单显示同一编号和时间"]],
      [["Initial worksheet","初核工作表"],["B8 · eight matching times, cause then unknown","B8 · 八份时间相同，当时原因不明"]],
      [["Clinic invoice","诊所发票"],["B8 · $110 billed. Visit match not shown.","B8 · 收费 $110，未列就诊比对结果。"]],
      [["Prior provider check","旧机构核验单"],["S15 · $70 visit cleared","S15 · $70 就诊通过核验"]]
    ],
    why:["The individual match ties Sam’s bill to a distinct visit. The queue accounts for the seven still open. A synchronization fault explains the repeated number without confirming any individual visit.","单案比对将山姆的账单对应到独立就诊，队列说明其余七份仍待核实。同步故障能解释重号，却不能代替逐案核验。"]
  },
  // Claim 032
  {
    ask:["For Mia’s M32 bill, which two records prove what must come off before applying our deductible?","米娅的 M32 账单中，哪两份记录能证明扣本保单免赔额之前必须先剔除的项目？"],
    docs:[
      [["Signed itemization","签字费用明细"],["M32 · $600 includes $50 guest fee","M32 · $600 含陪护费 $50"]],
      [["Other plan settlement","他保结算单"],["M32 · $100 paid toward care","M32 · 医疗费已赔 $100"]],
      [["Our deductible","本保单免赔额"],["M32 · $50 remaining","M32 · 尚余 $50"]],
      [["Annual statement","年度额度记录"],["M32 · $340 balance available","M32 · 可用余额 $340"]],
      [["Other plan estimate","他保估算"],["M32 · $100 proposal only","M32 · 仅拟赔 $100"]],
      [["Guest reservation","陪护预约单"],["M32 · guest bed requested. No price.","M32 · 预约陪护床，未列费用。"]]
    ],
    why:["The signed bill identifies the guest charge. The other plan confirms an actual payment toward care. Our deductible and annual balance affect later steps.","签字明细列出陪护费，另一份保单确认已实际赔付医疗费。本保单的免赔额与年度余额用于后续步骤。"]
  },
]
if(typeof module!=='undefined')module.exports=Receipts
