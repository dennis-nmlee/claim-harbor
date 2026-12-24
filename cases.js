'use strict'

// Each pair is [English, 简体中文]. The engine shuffles the three options
// before display. Index 0 is the supported decision in this source.
// All prices, contracts, codes and evidence belong to this fictional port.
const CASES = [
  // 1 · First arrivals
  {
    avatar: 0, cat: 'pay',
    title: ['Outpatient visit', '门诊就诊'],
    facts: ['A clinic visit cost $80. The signed receipt is here and the visit is covered.', '门诊费用为 $80。已收到签字收据，本次就诊属于保障范围。'],
    rule: ['Pay the full cost of a covered visit, up to $100.', '按实际费用全额报销，每次最高 $100。'],
    choices: [['Pay $80', '赔付 $80'], ['Pay $100', '赔付 $100'], ['Ask for the receipt', '索取收据']],
    hint: ['Compare the receipt with the limit. Which is smaller?', '比较收据金额和赔付上限，哪一个较低？'],
    why: ['The $100 limit is a ceiling. The member spent $80, so the plan pays $80.', '$100 是上限。本次实际花费 $80，因此赔付 $80。'],
    paid: 80
  },
  {
    avatar: 1, cat: 'terms',
    title: ['Two nights in port', '住院两晚'],
    facts: ['The hospital confirms two covered nights. The final bill was $90.', '医院确认住院两晚，均在保障范围内。最终账单为 $90。'],
    rule: ['Hospital cash pays a fixed $60 for each covered night, regardless of the bill.', '住院津贴每晚定额给付 $60，与账单金额无关。'],
    choices: [['Pay $120', '给付 $120'], ['Pay $90', '给付 $90'], ['Pay $60', '给付 $60']],
    hint: ['This is a fixed cash benefit. Count nights, not receipts.', '这是定额津贴，按住院晚数计算。'],
    why: ['Two nights × $60 = $120. The size of the bill does not cap a fixed benefit under this plan.', '两晚 × $60 = $120。这份保单的定额津贴不受账单金额限制。'],
    paid: 120
  },
  {
    avatar: 2, cat: 'review',
    title: ['Just a card slip', '只有刷卡凭条'],
    facts: ['The card slip shows a $320 charge at the clinic. It lists no services.', '刷卡凭条显示诊所收费 $320，未列出具体服务。'],
    rule: ['Before payment, obtain an itemized bill. Allow the member to supply missing records.', '赔付前须取得费用明细。允许会员补交缺少的材料。'],
    choices: [['Ask for an itemized bill', '索取费用明细'], ['Pay $320', '赔付 $320'], ['Close without payment', '不予赔付并结案']],
    hint: ['The slip proves a payment. Can you tell what it bought?', '凭条能证明已付款，但能看出具体服务吗？'],
    why: ['Request only the missing breakdown. A card slip alone cannot show which services qualify.', '仅需补交费用明细。刷卡凭条无法证明哪些服务属于保障范围。'],
    paid: 0, disposition: 'pending'
  },
  {
    avatar: 3, cat: 'integrity',
    title: ['A double tap', '重复上传'],
    facts: ['The portal timed out. Two unpaid files now contain the same receipt, visit and invoice number.', '系统超时后出现两份待处理申请，收据、就诊记录和发票号完全一致。'],
    rule: ['Merge duplicate uploads before assessment. An upload retry alone is no sign of misconduct.', '重复上传的申请须先合并再审核。单凭重试上传不能认定违规。'],
    choices: [['Merge into one open file', '合并为一份待审申请'], ['Pay both files', '两份都赔付'], ['Flag suspected fraud', '标记为疑似欺诈']],
    hint: ['Count the visits behind the files.', '两份申请对应几次实际就诊？'],
    why: ['One visit needs one assessment. Merging preserves the claim and avoids a second payment.', '一次就诊只需一次审核。合并既保留了申请，又避免重复赔付。'],
    paid: 0, disposition: 'pending'
  },

  // 2 · The fine print
  {
    avatar: 2, cat: 'pay',
    title: ['The bill arrives', '明细已补齐'],
    facts: ['The itemized bill is in. All $320 qualifies. The member still owes $20 of the deductible.', '已收到费用明细，$320 全部符合条件。会员尚有 $20 免赔额未用。'],
    rule: ['Subtract the remaining deductible first. The plan pays 80% of what is left.', '先扣除剩余免赔额，再按余额的 80% 赔付。'],
    choices: [['Pay $240', '赔付 $240'], ['Pay $256', '赔付 $256'], ['Pay $236', '赔付 $236']],
    hint: ['Start with $320 − $20. The percentage applies after that step.', '先算 $320 − $20，再乘赔付比例。'],
    why: ['($320 − $20) × 80% = $240. Applying the percentage first would shortchange the member.', '($320 − $20) × 80% = $240。先乘比例再扣免赔额会导致少赔。'],
    paid: 240
  },
  {
    avatar: 4, cat: 'terms',
    title: ['Across the inlet', '海湾对岸'],
    facts: ['Network clinics were accessible. A routine out-of-network visit cost $150. The receipt is complete.', '在网诊所可以正常到达。会员在网外常规就诊，费用 $150，收据齐全。'],
    rule: ['With network access, pay 100% in network and 60% outside unless an emergency is verified.', '在网诊所可正常到达时，网络内赔付 100%，网络外赔付 60%，已核实的急诊除外。'],
    choices: [['Pay $90', '赔付 $90'], ['Pay $150', '赔付 $150'], ['Decline as out of network', '因网络外就诊拒赔']],
    hint: ['Outside the network still has a benefit. Is there an emergency?', '网络外仍有保障。本次属于急诊吗？'],
    why: ['Routine out-of-network care qualifies at 60%. The plan pays $150 × 60% = $90.', '网络外常规就诊按 60% 赔付，$150 × 60% = $90。'],
    paid: 90
  },
  {
    avatar: 5, cat: 'review',
    title: ['A missing referral', '缺少转诊单'],
    facts: ['A planned specialist visit cost $140. The visit note mentions a referral but the referral itself is missing.', '本次预约的专科就诊收费 $140。就诊记录提到转诊，但未附转诊单。'],
    rule: ['For planned specialist visits, obtain a dated referral. Accept a copy after the visit.', '预约专科就诊须有注明日期的转诊单，可在就诊后补交副本。'],
    choices: [['Request a referral copy', '索取转诊单副本'], ['Pay $140', '赔付 $140'], ['Decline permanently', '直接拒赔结案']],
    hint: ['A reference to a document is different from the document itself.', '记录中提到转诊，是否等于已提交转诊单？'],
    why: ['The dated copy can still be supplied. Keep the claim open and ask for that one record.', '仍可补交注明日期的副本。保留申请，仅索取这一份材料。'],
    paid: 0, disposition: 'pending'
  },
  {
    avatar: 6, cat: 'integrity',
    title: ['The wrong code?', '代码有误？'],
    facts: ['A clinic billed $220 under service code P8. The signed visit note lists P3.', '诊所以服务代码 P8 收费 $220，但已签字的就诊记录写的是 P3。'],
    rule: ['P8 pays $220 and P3 pays $120. Ask the clinic to reconcile any code conflict before paying.', 'P8 赔付 $220，P3 赔付 $120。代码不符时须先请诊所核对。'],
    choices: [['Ask the clinic to verify', '请诊所核对代码'], ['Pay $120', '赔付 $120'], ['Pay $220', '赔付 $220']],
    hint: ['The amounts match different codes. Which service was actually recorded?', '两个金额对应不同代码。实际服务尚需核实。'],
    why: ['A $100 difference deserves a check. Neither document settles the conflict on its own.', '差额为 $100，值得核对。单凭其中一份材料无法消除矛盾。'],
    paid: 0, disposition: 'pending'
  },

  // 3 · Dates matter
  {
    avatar: 0, cat: 'terms',
    title: ['One day early', '早了一天'],
    facts: ['Routine cover starts on day 31. Mia had a routine visit and mailed her claim on day 30. We logged it on day 35.', '保单自第 31 天起保障常规就诊。米娅在第 30 天常规就诊，当天寄出申请。理赔站在第 35 天登记收件。'],
    rule: ['Use the visit date for the waiting period. Explain any exclusion and offer an appeal.', '按就诊日计算等待期。如属除外情形，应说明原因并告知申诉途径。'],
    choices: [['Decline with appeal rights', '说明拒赔原因及申诉途径'], ['Pay using day 35', '按第 35 天赔付'], ['Wait until day 40', '等到第 40 天']],
    hint: ['Find the date the service happened, not the date the form arrived.', '看服务发生日，而非申请送达日。'],
    why: ['Day 30 is outside cover. The delay in registering the claim cannot change the visit date. Mia can appeal.', '第 30 天尚在等待期内。收件登记延误不会改变就诊日，米娅可提出申诉。'],
    paid: 0, disposition: 'declined'
  },
  {
    avatar: 7, cat: 'review',
    title: ['An old condition', '既往症记录'],
    facts: ['The member had Kora before joining. An independent reviewer confirms this $95 visit was unrelated.', '会员投保前已有虚构的柯拉症。独立复核确认本次 $95 的就诊与其无关。'],
    rule: ['Only care linked to pre-existing Kora is excluded. Pay all unrelated visits in full.', '仅与既往柯拉症相关的服务除外。其他就诊全额报销。'],
    choices: [['Pay $95', '赔付 $95'], ['Decline for prior history', '因既往病史拒赔'], ['Ask for a second review', '再次要求复核']],
    hint: ['Look for a confirmed link between this visit and the named condition.', '看本次就诊与指定既往症是否有关联。'],
    why: ['The exclusion is narrow. The reviewer ruled out a link, so this visit qualifies in full.', '除外仅适用于指定情形。复核已排除关联，本次应全额赔付。'],
    paid: 95
  },
  {
    avatar: 8, cat: 'pay',
    title: ['New year, old bill', '跨年账单'],
    facts: ['A $180 visit on Dec 29 was filed in January. December had $65 of cover left. January has $500.', '12 月 29 日就诊花费 $180，次年 1 月申请。去年剩余额度 $65，今年有 $500。'],
    rule: ['Reimburse up to the annual balance for the year of service. Balances reset on Jan 1.', '按就诊年度的剩余额度报销。每年 1 月 1 日额度重置。'],
    choices: [['Pay $65', '赔付 $65'], ['Pay $180', '赔付 $180'], ['Split across both years', '跨两个年度分摊']],
    hint: ['Which year owns the visit? That year supplies the whole limit.', '就诊属于哪一年？只能用该年度的额度。'],
    why: ['The visit took place in December. Only $65 remained that year. January’s balance stays intact.', '就诊发生在 12 月，当年仅剩 $65。新年度额度不受影响。'],
    paid: 65
  },
  {
    avatar: 6, cat: 'integrity',
    title: ['The corrected invoice', '更正后的发票'],
    facts: ['The clinic voided its $220 P8 bill. A signed $120 P3 replacement now matches the visit note. Nothing paid.', '诊所已作废 $220 的 P8 账单。新签发的 $120 P3 账单与就诊记录一致，尚未赔付。'],
    rule: ['Pay the matching replacement once. Archive the voided invoice. P3 is covered at $120.', '按相符的新发票赔付一次，作废发票归档。P3 可赔付 $120。'],
    choices: [['Pay $120', '赔付 $120'], ['Pay $220', '赔付 $220'], ['Keep both on hold', '两张发票继续暂缓处理']],
    hint: ['One invoice is no longer valid. Check whether the replacement resolves the conflict.', '一张发票已失效。新发票是否解决了原有矛盾？'],
    why: ['The signed correction matches the note. Pay P3 once, keeping the old bill only for the audit trail.', '更正后与就诊记录一致。P3 只赔一次，旧账单仅作审计留档。'],
    paid: 120
  },

  // 4 · Second opinions
  {
    avatar: 9, cat: 'review',
    title: ['An extra night', '多住了一晚'],
    facts: ['The hospital added a $250 night. The member has a receipt but the reason for the extra stay is missing.', '医院加收一晚 $250。会员有收据，但材料中未说明延长住院的原因。'],
    rule: ['Extra nights need a medical necessity review. Request the stay note before sending it to the reviewer.', '延长住院须复核医疗必要性。送审前应索取延住记录。'],
    choices: [['Request the stay note', '索取延住记录'], ['Pay $250 on the receipt', '凭收据赔付 $250'], ['Decline the extra night', '拒赔额外一晚']],
    hint: ['The receipt confirms cost. Which record explains the extension?', '收据能确认费用。哪份材料能说明延住原因？'],
    why: ['The stay note gives the reviewer evidence to assess necessity. Missing evidence alone cannot settle it.', '延住记录可供复核人员判断必要性。仅凭材料暂缺不能下结论。'],
    paid: 0, disposition: 'pending'
  },
  {
    avatar: 10, cat: 'terms',
    title: ['Renewal at midnight', '午夜续保'],
    facts: ['The old plan ended June 30. Renewal began July 1 without a gap. The July 1 visit cost $160.', '旧保单 6 月 30 日到期，新保单 7 月 1 日无缝续保。7 月 1 日的就诊费用为 $160。'],
    rule: ['Renewals without a gap skip the waiting period. Pay 75% of each visit under the active plan.', '连续续保免等待期。按就诊时生效的保单赔付每次费用的 75%。'],
    choices: [['Pay $120 under renewal', '按续保保单赔付 $120'], ['Apply a new waiting period', '重新计算等待期'], ['Bill the old plan', '使用旧保单额度']],
    hint: ['Look for any day without cover between the two contracts.', '两份合同之间是否有一天保障中断？'],
    why: ['Continuous renewal keeps coverage in force. The new plan owes $160 × 75% = $120.', '续保无间断，无需重新等待。新保单赔付 $160 × 75% = $120。'],
    paid: 120
  },
  {
    avatar: 11, cat: 'integrity',
    title: ['A provider alert', '机构预警'],
    facts: ['A clinic appears on a watchlist. A second check confirmed this $70 visit, code and receipt all match.', '诊所在关注名单上。二次核验已确认此次 $70 就诊、代码与收据完全一致。'],
    rule: ['A watchlist triggers one extra check. Pay a verified visit in full when that check clears.', '关注名单仅触发一次额外核验。核验通过后应全额赔付。'],
    choices: [['Pay $70', '赔付 $70'], ['Decline due to the alert', '因预警拒赔'], ['Hold until delisting', '等到机构移出关注名单']],
    hint: ['Has the required extra check already happened?', '规定的额外核验是否已经完成？'],
    why: ['The check cleared this visit. A provider alert is a review signal and cannot prove wrongdoing.', '本次核验已通过。机构预警只提示需要复核，不能作为违规证据。'],
    paid: 70
  },
  {
    avatar: 1, cat: 'pay',
    title: ['Room by room', '逐晚核算'],
    facts: ['A separate room reimbursement plan has two covered nights. The first cost $160 and the second $60.', '另一份病房费用报销保单涵盖两晚住院，首晚 $160，次晚 $60。'],
    rule: ['Reimburse actual room charges up to $100 each night. Unused nightly limits cannot transfer.', '每晚按实际房费报销，上限 $100。未用额度不可转到另一晚。'],
    choices: [['Pay $160', '赔付 $160'], ['Pay $200', '赔付 $200'], ['Pay $220', '赔付 $220']],
    hint: ['Cap each night separately before adding them together.', '先分别应用每晚上限，再求和。'],
    why: ['Night one pays $100 and night two pays $60. This benefit follows actual room charges, unlike fixed cash.', '首晚赔 $100，次晚赔 $60。房费按实际支出报销，和定额津贴不同。'],
    paid: 160
  },

  // 5 · Split bills
  {
    avatar: 4, cat: 'pay',
    title: ['Two insurers', '两家保险公司'],
    facts: ['A covered bill totals $600. The first insurer paid $450. Our plan would pay $300 if it were the only one.', '符合条件的账单共 $600，第一家已赔 $450。若仅本保单承保，可赔 $300。'],
    rule: ['As second payer, pay the smaller of our usual benefit and the unpaid part of the bill.', '作为第二赔付方，按本保单正常赔付额与账单未获赔部分两者中的较低者支付。'],
    choices: [['Pay $150', '赔付 $150'], ['Pay $300', '赔付 $300'], ['Pay $0', '赔付 $0']],
    hint: ['Subtract the first payment from the bill, then compare the result with $300.', '先从账单中减去首笔赔付，再与 $300 比较。'],
    why: ['Only $600 − $450 = $150 remains. Paying the full $300 would reimburse more than the bill.', '仅剩 $600 − $450 = $150。若再赔 $300，合计将超过实际费用。'],
    paid: 150
  },
  {
    avatar: 3, cat: 'terms',
    title: ['Already reimbursed', '费用已全部报销'],
    facts: ['Another insurer paid the full $500 hospital bill. This claim is for three verified nights of hospital cash.', '另一家保险公司已全额报销 $500 住院费。本次申请三晚住院津贴，晚数已核实。'],
    rule: ['Pay fixed cash of $50 per night for up to two nights. Other reimbursements do not reduce it.', '每晚定额给付 $50，最多两晚。其他费用报销不影响津贴。'],
    choices: [['Pay $100', '给付 $100'], ['Pay $0', '给付 $0'], ['Pay $150', '给付 $150']],
    hint: ['The previous insurer settled expenses. This benefit has its own limit on nights.', '另一家报销的是费用。本项津贴另有晚数上限。'],
    why: ['Three nights qualify, but only two are payable. The separate cash benefit is 2 × $50 = $100.', '住院三晚，最多给付两晚。独立津贴为 2 × $50 = $100。'],
    paid: 100
  },
  {
    avatar: 9, cat: 'review',
    title: ['The extension clears', '延住复核通过'],
    facts: ['Review confirmed the extra night was necessary. Of the $250 total, $30 was for a guest.', '延住记录已补齐。复核确认额外一晚 $250 确有必要，其中含陪护人员费用 $30。'],
    rule: ['Pay the full cost of a necessary stay except guest charges. No further review is due.', '必要的住院费全额报销，但陪护费用除外。无需再次复核。'],
    choices: [['Pay $220', '赔付 $220'], ['Pay $250', '赔付 $250'], ['Send for another review', '再次送审']],
    hint: ['Review cleared the night. Which line still lies outside the benefit?', '延住已获认可。哪项费用仍不在保障范围内？'],
    why: ['The stay is covered. Remove the $30 guest charge from $250 and pay the remaining $220.', '延住符合条件。从 $250 中扣除陪护费用 $30，赔付 $220。'],
    paid: 220
  },
  {
    avatar: 8, cat: 'integrity',
    title: ['One repeated line', '重复的一项'],
    facts: ['A $130 bill contains a verified $90 exam and a $40 fee already paid on another invoice.', '一份 $130 账单含已核实的 $90 检查费，以及已通过另一张发票赔付的 $40 费用。'],
    rule: ['Match payments line by line. Skip confirmed duplicates and pay each new covered line in full.', '逐项核对赔付。剔除确认重复的项目，其他符合条件的新项目全额赔付。'],
    choices: [['Pay $90 only', '仅赔付 $90'], ['Pay $130', '赔付 $130'], ['Decline the whole bill', '整单拒赔']],
    hint: ['One repeated fee does not make the entire bill a duplicate.', '有一项费用重复，不等于整张账单重复。'],
    why: ['The $40 line was settled earlier. The new exam is verified, so $90 is still due.', '$40 已经赔付。检查费是新项目且核实无误，仍应赔付 $90。'],
    paid: 90
  },

  // 6 · Hidden patterns
  {
    avatar: 11, cat: 'integrity',
    title: ['Eight identical slips', '八张相同的单据'],
    facts: ['Eight members have the same invoice number and visit time at one clinic. A first check found no explanation.', '八名会员在同一诊所的发票号和就诊时间完全相同。初核无法解释。'],
    rule: ['Send unresolved cross-member patterns to the integrity team. Keep individual claims open during review.', '跨会员异常经初核仍无法解释时，交专项调查组复核。期间保留每份申请。'],
    choices: [['Refer the pattern for review', '将异常模式转交专项复核'], ['Reject all eight claims', '拒赔全部八份申请'], ['Merge into one claim', '合并为一份申请']],
    hint: ['Eight different members are involved. A shared billing error is still possible.', '涉及八名不同的会员，也可能是统一开票出错。'],
    why: ['The pattern needs investigation. It cannot establish fraud or erase eight separate members’ rights.', '异常模式需要调查。仅凭这一点无法认定欺诈，也不能取消八名会员各自的权益。'],
    paid: 0, disposition: 'pending'
  },
  {
    avatar: 0, cat: 'terms',
    title: ['Back within a week', '一周内复诊'],
    facts: ['A follow-up for the same episode cost $180 six days later. The first visit used the entire $50 deductible.', '同一事件六天后复诊，花费 $180。初诊已扣足 $50 免赔额。'],
    rule: ['Visits up to seven days apart in one episode share one deductible. Pay 75% after that deduction.', '同一事件中间隔不超过七天的就诊共用一份免赔额。扣除后赔付 75%。'],
    choices: [['Pay $135', '赔付 $135'], ['Pay $97.50', '赔付 $97.50'], ['Pay $180', '赔付 $180']],
    hint: ['Does a six-day gap start a new deductible under this wording?', '按本条款，间隔六天是否需要重新扣除免赔额？'],
    why: ['The deductible was already met for this episode. The plan pays $180 × 75% = $135.', '本次事件的免赔额已经扣足。保单赔付 $180 × 75% = $135。'],
    paid: 135
  },
  {
    avatar: 10, cat: 'pay',
    title: ['A quiet discount', '账单里的折扣'],
    facts: ['A clinic listed $500, then waived $100. The signed final bill is $400. A $40 deductible remains.', '诊所标价 $500，后减免 $100，签字确认的最终账单为 $400。剩余免赔额 $40。'],
    rule: ['Use the final amount owed. Deduct the remaining deductible, then pay 80%, capped at $320.', '以最终应付费用为准，先扣除剩余免赔额，再赔付 80%，上限 $320。'],
    choices: [['Pay $288', '赔付 $288'], ['Pay $320', '赔付 $320'], ['Pay $280', '赔付 $280']],
    hint: ['Start from the amount after the waiver. Check the cap only at the end.', '从减免后的金额开始计算，最后再核对上限。'],
    why: ['($400 − $40) × 80% = $288, below the $320 cap. The waived amount was never owed.', '($400 − $40) × 80% = $288，低于 $320 的上限。已减免的部分无需支付。'],
    paid: 288
  },
  {
    avatar: 7, cat: 'review',
    title: ['A familiar label', '熟悉的标签'],
    facts: ['Our records place a $210 visit in year one. The bill mentions prior Kora but gives no reason for this visit.', '系统将这笔 $210 申请记在保单首年。病史中提及既往柯拉症，但未说明本次就诊原因。'],
    rule: ['During year one, exclude only Kora-related visits. Seek an independent opinion if the link is unclear.', '首年仅除外与柯拉症相关的就诊。如关联不明，应申请独立复核。'],
    choices: [['Request Kora link review', '申请复核与柯拉症的关联'], ['Decline for prior Kora', '因既往柯拉症拒赔'], ['Pay $210 now', '立即赔付 $210']],
    hint: ['A past diagnosis is on file. The reason for this particular visit is still unknown.', '既往记录已知，但本次就诊原因仍不清楚。'],
    why: ['A history entry cannot establish a link. Ask an independent reviewer about this visit before deciding.', '病史记录无法证明本次关联。应先请独立复核人员核实本次就诊原因。'],
    paid: 0, disposition: 'pending'
  },

  // 7 · Appeal hearing
  {
    avatar: 5, cat: 'review',
    title: ['The referral appeal', '转诊申诉'],
    facts: ['The claim was denied after the referral deadline passed. On appeal, the clinic supplies a verified referral dated two days before the $140 specialist visit.', '转诊单逾期未交，申请随后被拒。申诉时，诊所补交了已核实的转诊单，签发日期早于这次 $140 的专科就诊两天。'],
    rule: ['Reopen on new evidence. A referral issued before the visit qualifies even if filed later. Pay in full.', '有新证据时重审。转诊单只要在就诊前签发，之后补交也有效。全额赔付。'],
    choices: [['Reopen and pay $140', '重审并赔付 $140'], ['Uphold the denial', '维持拒赔'], ['Require a new referral', '要求重新开转诊单']],
    hint: ['Separate the date of issue from the date of upload.', '区分签发日期和上传日期。'],
    why: ['The referral existed before the visit. The appeal resolves the evidence gap and supports full payment.', '转诊单在就诊前已经签发。申诉补齐了证据，应全额赔付。'],
    paid: 140
  },
  {
    avatar: 3, cat: 'integrity',
    title: ['Same day, two visits', '一天两次就诊'],
    facts: ['A duplicate alert held a $75 visit. A $60 visit was paid that morning. Signed records confirm two separate visits.', '重复预警暂缓了 $75 的就诊申请。当天上午已赔 $60。签字记录确认是两次独立就诊。'],
    rule: ['Allow two covered visits per day with distinct records. Pay each once at its actual cost.', '有独立记录时每日可报销两次就诊。每次按实际费用赔付一次。'],
    choices: [['Release $75', '支付 $75'], ['Release $135', '支付 $135'], ['Uphold duplicate flag', '维持重复判定']],
    hint: ['How many visits were verified? How many remain unpaid?', '核实了几次就诊？还有几次未赔付？'],
    why: ['The visits were distinct. Only the $75 visit is outstanding. Paying $135 would repeat the first payment.', '两次就诊相互独立。仅 $75 未赔付，若赔 $135 将重复支付首笔。'],
    paid: 75
  },
  {
    avatar: 8, cat: 'pay',
    title: ['A restored balance', '额度恢复'],
    facts: ['A $180 visit received $65 when cover ran out. An audit restores $90 to that year’s balance.', '一笔 $180 的就诊因额度用尽只赔了 $65。审计后，该年度恢复了 $90 的可用额度。'],
    rule: ['Top up only the unpaid cost, up to the restored balance. Keep previous payments in place.', '只补赔尚未报销的费用，不超过恢复的可用额度。保留之前的赔付。'],
    choices: [['Add $90', '补赔 $90'], ['Add $115', '补赔 $115'], ['Add $25', '补赔 $25']],
    hint: ['The $90 is newly available. Compare it with the unpaid portion of the visit.', '$90 是新增可用额度。将它与该次就诊未报销的部分比较。'],
    why: ['$180 − $65 leaves $115 unpaid, but only $90 was restored. Total payment becomes $155.', '$180 − $65 = $115 尚未报销，但额度只恢复了 $90。累计赔付为 $155。'],
    paid: 90
  },
  {
    avatar: 7, cat: 'terms',
    title: ['The anniversary', '保单周年日'],
    facts: ['Review links a $210 visit to Kora. Appeal records correct the visit date to the first day of policy year two.', '复核确认 $210 的就诊与柯拉症相关。申诉材料将就诊日更正为保单第二年的第一天。'],
    rule: ['Kora is excluded in year one only. From the start of year two, pay 80% for related visits.', '仅在保单首年除外柯拉症。自第二年首日起，相关就诊按 80% 赔付。'],
    choices: [['Pay $168', '赔付 $168'], ['Decline due to Kora', '因柯拉症拒赔'], ['Pay $210', '赔付 $210']],
    hint: ['A link is confirmed. Was the exclusion still in force on that date?', '关联已经确认。就诊时除外条款是否仍然有效？'],
    why: ['The exclusion expired before this visit. The year-two benefit is $210 × 80% = $168.', '就诊时除外期已结束。按第二年的保障赔付 $210 × 80% = $168。'],
    paid: 168
  },

  // 8 · Storm tide
  {
    avatar: 4, cat: 'terms',
    title: ['The last ferry', '末班渡轮停航'],
    facts: ['The ferry log confirms all network clinics were cut off from noon. An outside visit cost $200 at 3 pm.', '渡轮记录证实中午起所有网络内诊所均无法到达。下午三点在网络外就诊，花费 $200。'],
    rule: ['Normally pay 60% outside. If all network clinics are confirmed unreachable, pay 100% up to $175 per visit.', '网络外通常赔付 60%。经核实所有在网诊所均无法到达时，按 100% 赔付，每次上限 $175。'],
    choices: [['Pay $175', '赔付 $175'], ['Pay $120', '赔付 $120'], ['Pay $200', '赔付 $200']],
    hint: ['Compare the visit time with the closure. The exception has a limit of its own.', '比较就诊和停航时间。例外条款也有自己的上限。'],
    why: ['The visit falls inside the closure. The exception raises the rate to 100%, then the $175 ceiling applies.', '本次就诊在停航期间，例外条款将比例提高至 100%，但仍受 $175 上限约束。'],
    paid: 175
  },
  {
    avatar: 9, cat: 'review',
    title: ['Lines are down', '通信中断'],
    facts: ['An outage blocked advance approval. A $300 emergency stay is verified, but the necessity review is pending.', '通信中断导致无法预先授权。$300 急诊住院已核实，医疗必要性仍待复核。'],
    rule: ['Waive advance approval for verified emergencies. All stays still require a necessity decision before pay.', '已核实的急诊免预先授权。所有住院仍须在赔付前完成医疗必要性复核。'],
    choices: [['Await the necessity review', '等待必要性复核结果'], ['Pay $300 now', '立即赔付 $300'], ['Decline for no approval', '因未预授权拒赔']],
    hint: ['Two checks normally apply. Which one does the exception waive?', '通常有两项审核。例外条款免除了哪一项？'],
    why: ['The emergency waives only advance approval. Keep the claim open for the independent review outcome.', '急诊仅免除预先授权。申请保持待审，等待独立复核结果。'],
    paid: 0, disposition: 'pending'
  },
  {
    avatar: 11, cat: 'integrity',
    title: ['The batch returns', '批量账单的真相'],
    facts: ['A sync fault put the same ID and time on eight bills. Auditors matched this $110 bill to a unique visit. Seven await checks.', '同步故障使八张账单显示相同的发票号和就诊时间。审计已确认这笔 $110 账单对应独立就诊，另七份仍待核实。'],
    rule: ['Release each cleared bill in full as verified. Keep other files open until individually checked.', '逐单核实，已通过的立即全额赔付，其余申请保持待审，直至各自核实。'],
    choices: [['Pay this $110 bill only', '只赔这笔 $110'], ['Release all eight', '八份全部赔付'], ['Hold all eight', '八份全部暂缓']],
    hint: ['A system fault explains the pattern. Count how many visits have actually been verified.', '系统故障解释了异常模式。已有几次就诊完成了独立核验？'],
    why: ['This member’s bill cleared review. Each of the other seven still needs its own check.', '这位会员的账单已通过复核。其余七份仍须各自核验。'],
    paid: 110
  },
  {
    avatar: 0, cat: 'pay',
    title: ['Before the tide turns', '潮汐转向之前'],
    facts: ['A $600 bill includes a $50 guest fee. Another plan paid $100 toward care. Our annual balance is $340.', '一笔 $600 账单包含 $50 陪护费。另一份保单已赔医疗费 $100。本保单年度余额 $340。'],
    rule: ['Remove guest fees and other payments. Apply our $50 deductible, then pay 80% up to the annual balance.', '剔除陪护费和其他已赔金额。扣除 $50 免赔额后赔付 80%，不超过年度余额。'],
    choices: [['Pay $320', '赔付 $320'], ['Pay $340', '赔付 $340'], ['Pay $310', '赔付 $310']],
    hint: ['Subtract three amounts before applying 80%. Compare with the balance last.', '先减去三笔金额，再乘 80%，最后与剩余额度比较。'],
    why: ['($600 − $50 − $100 − $50) × 80% = $320. The $340 balance covers it, leaving $20 for later.', '($600 − $50 − $100 − $50) × 80% = $320。年度余额为 $340，赔付后剩 $20。'],
    paid: 320
  }
]
if (typeof module !== 'undefined') module.exports = CASES
