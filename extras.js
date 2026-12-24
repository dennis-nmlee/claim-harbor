'use strict'

// Optional evidence puzzles between story shifts. The first two records
// resolve the stated questions. The desk shuffles them for play.
const EXTRAS = [
  {
    title: ['The gull ate my stamp', '海鸥叼走了印章'],
    prompt: ['A gull flew off with Gull Quay Clinic’s stamp. The unstamped bill needs proof that the clinic issued it and that the member paid it.', '海鸥叼走了海鸥码头诊所的印章。账单没盖章，需要证明是诊所开具的，且会员已付款。'],
    docs: [
      ['Clinic invoice register entry', '诊所开票登记条目'],
      ['Paid receipt for this bill', '该账单的付款回执'],
      ['Photo of the missing stamp', '失踪印章的照片'],
      ['Member’s appointment card', '会员预约卡']
    ],
    why: ['The register traces the bill to the clinic. A matching receipt proves payment. The gull is free to go.', '开票登记确认了账单来源，付款回执证实费用已付。海鸥可以走了。']
  },
  {
    title: ['Two Blue Anchors', '两家蓝锚诊所'],
    prompt: ['Both islands have a Blue Anchor Clinic. Only one branch joined the network. The bill shows a branch ID. Match it to an island and check membership on the visit date.', '两座岛上都有蓝锚诊所，只有一家加入了服务网络。账单上有分店编号。请据此查出所在岛屿，并确认就诊当天是否在网。'],
    docs: [
      ['Branch ID and island directory', '分店编号与岛屿对照表'],
      ['Dated network roster', '含生效日期的在网名单'],
      ['Blue Anchor’s group logo', '蓝锚集团标志'],
      ['Member’s home address', '会员住址']
    ],
    why: ['The ID locates the branch. The roster shows when that branch joined. Sharing a logo tells us neither.', '编号能定位分店，名单可查加入网络的时间。相同的标志无法证明这两点。']
  },
  {
    title: ['The midnight buoy', '午夜浮标'],
    prompt: ['The floating clinic prints visits in Buoy Time. Cover began at midnight in Port Time. Find the exact visit time and convert it using that day’s clock difference.', '水上诊所按浮标时间记录就诊。保障按港口时间从午夜开始。请查明准确就诊时刻，并根据当日时差换算。'],
    docs: [
      ['Visit log with Buoy Time', '标有浮标时间的就诊记录'],
      ['That day’s clock offset chart', '当日两地时差表'],
      ['Time the claim was uploaded', '理赔申请上传时间'],
      ['Harbor sunrise forecast', '港口日出预报']
    ],
    why: ['Convert the recorded visit into Port Time before comparing it with midnight. The upload could be days later.', '先把就诊记录换算成港口时间，再与午夜比较。申请上传可能是几天以后的事。']
  },
  {
    title: ['A cabin with a view', '海景船舱'],
    prompt: ['A clinic ship charged for a sea-view cabin. The plan covers an upgrade only if all standard cabins were full. Check availability at boarding and the upgrade charge.', '诊疗船收取了海景舱费用。仅当普通舱全部住满时，保单才承担升级费。请核实登船时的空舱情况和升级费用。'],
    docs: [
      ['Standard cabins vacant at boarding', '登船时普通舱的空舱数'],
      ['Itemized cabin surcharge', '舱位升级费用明细'],
      ['Passenger names in each cabin', '各舱乘客姓名'],
      ['Sea-view cabin brochure', '海景舱宣传册']
    ],
    why: ['The vacancy count tests the exception without exposing passenger names. The surcharge shows the cost of the upgrade.', '空舱数足以判断是否符合例外条件，无需披露乘客姓名。费用明细能确认升级金额。']
  },
  {
    title: ['Shells or stars?', '贝壳币还是星币？'],
    prompt: ['A faded bill reads 80 with no currency symbol. The plan settles in stars at the official visit-day rate. Identify the billed currency and the correct conversion rate.', '褪色的账单只看得清 80，币种符号已模糊。保单按就诊日官方汇率用星币结算。请核实账单币种和适用汇率。'],
    docs: [
      ['Clinic’s original currency log', '诊所原始收费币种记录'],
      ['Visit-day port rate bulletin', '就诊日港口官方牌价'],
      ['Today’s exchange booth offer', '今日兑换亭报价'],
      ['Member’s usual currency', '会员常用币种']
    ],
    why: ['The clinic recorded the original currency. Use the port’s rate for the visit date, even if today’s offer looks better.', '诊所记录可确认原币种。即使今天的报价更划算，也要用就诊当日的港口官方牌价。']
  },
  {
    title: ['The parrot’s password', '鹦鹉的口令'],
    prompt: ['A courier’s parrot recites the member’s claim code. Before handing over the file, check that the member authorized this courier and that the visitor is that courier.', '信使的鹦鹉背出了会员的理赔编号。交付文件前，请确认会员已授权这名信使代领，并核对来人确为该信使。'],
    docs: [
      ['Member’s signed pickup permit', '会员签署的代领授权书'],
      ['Courier badge ID match', '信使证件核对结果'],
      ['Recording of the claim code', '理赔编号录音'],
      ['Courier’s full delivery route', '信使全天配送路线']
    ],
    why: ['The permit names the authorized courier. A badge match verifies the visitor. A talking bird can repeat a code.', '授权书列明受托人，证件核对可确认来人身份。会说话的鹦鹉也能复述编号。']
  },
  {
    title: ['Message in a bottle', '漂流瓶申诉'],
    prompt: ['A bottled appeal washed up late. Storm days pause the deadline. You know the original deadline. Check the official pause dates and when the post office took the bottle.', '装着申诉书的漂流瓶迟到了。风暴期间暂停计算期限。原截止日已知，请核实官方暂停日期，以及漂流瓶何时交给邮局。'],
    docs: [
      ['Storm suspension notice', '风暴期间暂停计时公告'],
      ['Bottle post office intake log', '漂流瓶邮局收寄记录'],
      ['Beach discovery time', '海滩发现时间'],
      ['Next week’s tide table', '下周潮汐表']
    ],
    why: ['Extend the deadline by the official pause, then compare it with the post office intake date. The tide took its time.', '按官方暂停天数顺延期限，再与邮局收寄日比较。海潮慢了一步，不代表寄件晚了。']
  }
]
if (typeof module !== 'undefined') module.exports = EXTRAS
