'use strict'
// Four shots per file, in row order on the corresponding shift's contact sheet.
// 1–3 frame the incoming claim.
// 4 follows the insurer's independent review, whichever decision the player made.
const Cinema=[
 // Day 1 · The ferry festival
 {title:['A bell for the island','给小岛的一只铃'],correction:["Mia waits for the corrected notice. Her tea goes cold. “Still quicker than two ferries,” she says, offering you half her bun.", "米娅等到更正通知时，茶已经凉了。“还是比坐两趟船快。”她分给你半个面包。"],lines:[
  ['At the ferry lantern festival, every boat in the bay sounds its horn. Your new claims office has a teaspoon and a mug.','渡轮花灯节这天，满港的船都在鸣笛。你新开的理赔站只有一把茶匙和一只杯子。'],
  ['“That won’t carry,” laughs Mia, the ferry captain. She lends you a brass bell. “Can I be first?”','“这动静哪够啊！”渡轮船长米娅笑着借给你一只铜铃。“我能排第一个吗？”'],
  ['Your teammate Nia turns the key. Eight shifts to convince the insurer this island claims desk deserves to stay.','同事倪娅笑着转动钥匙。你们有八个班次，让保险公司相信这间海岛理赔站值得留下。'],
  ['Mia shakes your hand. “Last time I had to cross the bay twice. Today my tea’s still hot.”','米娅握住你的手。“上回得过两趟海。今天办完了，茶都还热着。”']
 ]},
 {title:['Leo’s flotilla','里奥的小船队'],correction:["By the time Leo gets the second calculation he’s made another tug. He names yours Second Place.", "等到复算结果出来，里奥又折了一艘拖船。他把你的那艘取名为“亚军号”。"],lines:[
  ['From his hospital window, Leo watched the paper boats race. Until this morning he’d held the cup for three years.','里奥从病房窗口望着海上的纸船赛。直到今天早上，奖杯已经在他手里待了三年。'],
  ['“Two nights away and my sister takes the cup.” He points at the calendar. “I trained her too well.”','“才离开两晚，奖杯就被妹妹拿走了。”他指着日历叹气，“都怪我教得太好。”'],
  ['The nurse delivers his discharge papers. There’s a tiny folded tugboat tucked into the flap.','护士送来出院资料。信封口里还塞着一艘小纸拖船。'],
  ['Over lunch on the quay, Leo names the tug Second Place. Nia gives it a berth beside the bell.','在码头吃午饭时，里奥给小船取名“亚军号”。倪娅让它停靠在铜铃旁。']
 ]},
 {title:['A bun on credit','先欠一个面包'],correction:["Zoe has already left for the kiosk. Nia calls the reviewer on the pier to catch her before she sails.", "佐伊已经去了售票亭。倪娅打给码头的复核员，请他赶在开船前找到她。"],lines:[
  ['Zoe from the pier café offers you a warm bun. “I need a favor. Can you make sense of this?”','码头咖啡馆的佐伊递来一个热面包。“帮个忙，你看得懂这张纸吗？”'],
  ['Out of her wallet comes a curl of paper so narrow it slips straight through the picnic table.','她从钱包抽出一张卷着的纸条。纸条细得很，直接从野餐桌的缝里漏了下去。'],
  ['You rescue the slip. Zoe spots the clinic cashier at the kiosk. “I can still catch her before the boat leaves.”','你捡回纸条。佐伊看见诊所收费员就在售票亭旁。“开船前我还来得及追上她。”'],
  ['Zoe heads for the ticket kiosk. She leaves the bun. “You can get me one tomorrow.”','佐伊朝售票机跑去，面包留给了你。“明天换你请我。”']
 ]},
 {title:['The double act','一变二'],correction:["Wei watches the reviewer join the files. “One visit. I promise.” Nia calls the post office about a bag left on the pier.", "复核员合并了卷宗。林伟说：“真的只看了一次。”一袋邮件落在了码头，倪娅给邮局打了电话。"],lines:[
  ['Wei holds his phone up to the light. “Does the island come with a spare me?”','林伟把手机举到亮处。“岛上是不是还有个备用的我？”'],
  ['The ferry machine beside him is spinning too. For a minute nobody knows how many tickets they’ve bought.','身旁的渡轮售票机也转起了圈。一时间，谁也不知道自己究竟买了几张票。'],
  ['The pier clerk lays two slips side by side. Nia remembers the look on Wei’s face. “Let’s check his file.”','码头职员将两张票并排放好。倪娅想起林伟刚才的神情。“看看他那宗案子吧。”'],
  ['At sunset the crowd cheers the last boat home. One bag of clinic mail is still on the pier. Nia calls the post office.','夕阳下，人群欢送最后一班船。码头上还剩一袋诊所邮件，倪娅给邮局打了电话。']
 ]},
 // Day 2 · Something is missing
 {title:['A folded corner','折起的一角'],correction:["Zoe calls the cashier to check your revised figures. “While you’re there,” the cashier says, “did my five other letters arrive?”", "佐伊打给收费员，核实更正后的数字。“既然你还在那儿，”收费员问，“另外五封信到了吗？”"],lines:[
  ['Zoe is back by breakfast. You remembered the bun. She brought butter. The postmaster brings the one letter left in yesterday’s bag.','早餐时佐伊回来了。你没忘买面包，她还带了黄油。邮局局长送来了昨天邮袋里仅剩的一封信。'],
  ['“That’s my bill. See the corner? I folded it before I dropped it in the blue box by the pier.”','“那是我的账单。看到折角了吗？信是我亲手折好，投进码头蓝箱子的。”'],
  ['A folded corner sits under a fresh blue wave. The stamp belongs to Bluewake, the company that empties the public kiosks.','折痕上压着一道新盖的蓝色波纹。那是蓝浪公司的印章，全岛投递自助机都归它收件。'],
  ['The cashier rings. “I sent five more in the same bag. Did you get those too?” Nia checks the drawer twice.','收费员打来电话。“同一袋里还有五封，都收到了吗？”倪娅把抽屉翻了两遍。']
 ]},
 {title:['The long way round','绕远路'],correction:["Dev misses his usual boat waiting for the new figure. From the white ferry he spots the mail van heading east. Your office is west.", "德夫等改好的金额，错过了常坐的船。在白色渡轮上，他看见邮车向东开去。理赔站在西边。"],lines:[
  ['Dev spent the morning at the hillside clinic across the inlet. On his way out he saw a familiar blue bag.','德夫上午去了海湾对岸的山坡诊所。出门时，他看见一个眼熟的蓝邮袋。'],
  ['“I draw the ferry maps,” he says. “I know a detour when I see one.” He uncaps his pen.','“渡轮航线图就是我画的。”他说着拔开笔帽，“绕没绕路，我一眼就看得出。”'],
  ['The blue wave is on every kiosk along the route. The last pickup listed on each one is yesterday afternoon.','这一路的自助机都印着蓝浪的标志。每台显示的最近收件时间都停在昨天下午。'],
  ['From the white ferry Dev spots a van carrying the bags east. Your office is west.','德夫从白色渡轮上望见一辆面包车，载着邮袋往东开。你们的理赔站在西边。']
 ]},
 {title:['June keeps everything','琼什么都留着'],correction:["June reads the new notice twice. “Just the referral, then?” She slips it into her blue envelope and holds on tight.", "琼把更正通知读了两遍。“所以只差转诊单？”她把通知放进蓝信封，紧紧攥住。"],lines:[
  ['June brings a blue envelope so fat it needs two rubber bands. “Thirty years sorting post. Old habits.”','琼带来一个鼓鼓的蓝信封，得用两根皮筋才扎得住。“分拣了三十年邮件，老习惯了。”'],
  ['She tried the clinic records window. Shutters down. The little card said the day’s outgoing mail had gone.','她去过诊所的档案窗口。百叶窗拉着，小牌子上写着当天的邮件已经发出。'],
  ['June kept the kiosk slip when she posted the clinic’s sealed copy. A bag number, a time and then a blank where the next handoff belongs.','琼寄出诊所密封好的副本时，留了自助机的投件凭条。袋号和时间都有，下一次交接的位置却是空白。'],
  ['June runs a thumb along the envelope. “I used to get complaints about keeping every scrap. Imagine that.”','琼的拇指划过信封边缘。“以前总有人嫌我连张小纸片都舍不得扔。你说好笑不好笑。”']
 ]},
 {title:['One light left','还亮着一盏灯'],correction:["Lily stays until the reviewer gets through to the clinic. Outside, Dev points to a lit window. “That’s where the van went.”", "莉莉一直等到复核员打通诊所电话。屋外，德夫指着亮灯的窗子：“邮车就是去了那儿。”"],lines:[
  ['Lily gets to the hospital’s outpatient clinic just before closing. Two clerks give her two different answers.','医院的门诊部快下班了，莉莉才赶到。两位职员给了她两个不同的答复。'],
  ['“Please tell me which desk to go to,” she says. “I’ve already been round this corridor four times.”','“能不能告诉我到底该找哪个窗口？”她说，“这条走廊我已经绕了四圈了。”'],
  ['You ask the clinic to keep both records. Nia starts a separate list of letters nobody can confirm receiving.','你请门诊部把两份记录都留好。倪娅另起一页，记下那些发出了却没人能确认送达的信。'],
  ['After dark a single office glows across the water. Dev marks it on his map. “That’s where the van went.”','天黑了，对岸只有一间办公室还亮着灯。德夫在图上做了个记号。“车就开进了那里。”']
 ]},
 // Day 3 · The clocks disagree
 {title:['Five missing days','相差五天'],correction:["Nia brings Mia the appeal instructions. “I’ll count again,” Mia says. “Will you still look for those five missing days?”", "倪娅把申诉指引交给米娅。“我会再数一遍。那失踪的五天，你们还会查吗？”"],lines:[
  ['Mia taps at your rain-streaked window with an older bill. “Careful. This one’s going to start an argument.”','米娅敲了敲满是雨痕的窗，递来一张旧账单。“当心，这张准得吵起来。”'],
  ['“I posted this on the day of the visit. You filed it five days later.” She circles both dates. “Where did my letter sleep?”','“我看完病当天就寄了，过了五天你们才登记。”她圈出两个日期。“我的信在哪儿过了五夜？”'],
  ['Nia points to the blue wave. “We can trace the delay. For her claim, which of those dates matters?”','倪娅指着蓝色波纹。“延误的事可以查。至于她这宗理赔，你看该用哪个日期？”'],
  ['On the wet landing, Mia turns back. “Whatever my policy says, will you keep looking for those five days?”','走上湿漉漉的跳板，米娅又回过头。“不管我的保单怎么写，你们还会帮我找那五天吗？”']
 ]},
 {title:['The old drawer','老抽屉'],correction:["Kai waits for his corrected letter. The archivist checks again. “Look. Our dates and Bluewake’s are a day apart.”", "周凯等着更正函。档案员再核了一遍。“看，我们和蓝浪的日期差了一天。”"],lines:[
  ['In the archive Kai finds his name in a drawer he thought had been shut for good. He goes very quiet.','在档案室里，周凯看见自己的名字躺在一个本以为永远不会再打开的抽屉里。他一下子沉默了。'],
  ['“People read the first page,” he says at last. “It’s getting them to turn it over that takes some doing.”','“大家都会看第一页。”过了好一阵他才开口，“难的是让他们把那页翻过去。”'],
  ['His reviewer calls from a private room. Outside, the archivist offers to show you a different set of records, the outgoing post.','复核员从单独的房间打来电话。门外，档案员说还有一套记录可以给你看，是寄件簿。'],
  ['Halfway down the corridor the archivist stops. “The dates in the book and Bluewake’s weekly report are a day apart.”','走廊才走到一半，档案员就站住了。“簿子上的日期，跟蓝浪周报里的差了一天。”']
 ]},
 {title:['Last year’s letter','去年的来信'],correction:["Theo insists on two separate balances in writing. While you print them, Nia traces every late bag to one depot. Two deadlines have passed.", "西奥要求把两年的余额分别写清楚。你打印时，倪娅查出所有迟到的邮袋都来自同一仓库。两宗申诉已经逾期。"],lines:[
  ['Theo’s letter left one year and arrived the next. A second one was late in March. He kept both envelopes.','西奥的一封信年末寄出，来年才到。三月又有一封晚了。两个信封他都留着。'],
  ['“When they blamed the holidays, I believed them,” he says, opening his ledger. “What holiday did I miss in March?”','“他们说是放假的缘故，我就信了。”他摊开账本。“三月哪个节我没赶上？”'],
  ['At the records office Nia asks for a count of late deliveries, with every member’s name covered up.','到了档案室，倪娅请人遮掉所有会员姓名，只统计延误送达的件数。'],
  ['Blue seals run down the stack. Every late bag came through the same depot. Two appeal deadlines have already passed.','一摞信件上全是蓝色封印。每袋晚到的邮件都经过同一处中转站。两宗申诉已经过了期限。']
 ]},
 {title:['A warning at sea','海上预警'],correction:["Lily is still here when the weather turns. Bluewake reports zero stranded letters. Nia opens her list. “Shall we start with the first five?”", "天气突变，莉莉还没走。蓝浪声称没有邮件被滞留。倪娅翻开清单。“从失踪的头五封开始数吧？”"],lines:[
  ['Lily grins down at her replacement bill. “I found the right window. It was upstairs.”','莉莉低头看着换来的账单，笑了。“找到那个窗口了。在楼上！”'],
  ['The clerk stamps the old page and files it away. “Somebody ought to keep the paper trail,” she says.','职员给旧单盖了个戳，收进档案。“总得有人留着这一路的凭据。”'],
  ['The marine radio cuts through the chatter. A storm is turning toward the bay. The harbor office wants a count of stranded mail.','海事电台的声音盖过了谈笑声。风暴正转向海湾。港务处要统计滞留邮件。'],
  ['Bluewake reports zero. Nia watches clouds swallow the outer islands. “Then what exactly have we spent all day counting?”','蓝浪上报的数字是零。倪娅望着云层吞没外岛。“那我们今天数了一整天的，到底是什么？”']
 ]}
,
 // Day 4 · A contract in the dark
 {title:['A bed by the window','靠窗的床'],correction:["Noor folds up the spare form. Nia sends the corrected request. “Why would anyone plan a second office while we’re still on trial?”", "努尔收起多拿的表格。倪娅寄出更正后的补件函。“试点还没结束，谁会急着开第二个办事处？”"],lines:[
  ['Noor calls from outside the hospital. “Dad stayed with me one more night. Now he’s convinced he’s caused you trouble.”','努尔在医院门口打来电话。“爸爸多陪了我一晚。他现在认定是他给你们惹了麻烦。”'],
  ['The night clerk remembers Dad offering her his scarf. She opens a ledger to see what else she can confirm.','夜班职员记得，老人那晚一个劲儿要把围巾送给她。她翻开登记簿，看看还有什么能核实。'],
  ['Beside the empty guest bed lies a return pouch from the east depot. A slip inside advertises a new floating claims office.','空着的陪护床旁，有个东站退回的文件袋。里面夹着一张传单，介绍一间即将开张的海上理赔站。'],
  ['Nia seals the request to the hospital. “Why would anyone open a second office here? We’re still on trial.”','倪娅封好寄往医院的补件函。“我们还在试办，怎么就有人要在这儿开第二家了？”']
 ]},
 {title:['Midnight crossing','午夜渡口'],correction:["Anna asks for proof the renewal went through. You’re getting her a copy when the route sign goes dark. You record the time.", "安娜要一份续保成功的证明。你正为她复印，航线牌忽然熄灭。你记下了时间。"],lines:[
  ['Anna remembers the midnight ferry because her whole family rang to sing Happy Birthday. Her insurance renewed that same night.','刘安娜记得那班午夜渡轮。全家人打电话来唱生日歌。她的保险也在当晚续了保。'],
  ['The tower clock had barely struck twelve when the call dropped. “We never did get to the bit with my name in it.”','钟楼刚敲十二下，通话就断了。“还没唱到我名字那句呢。”'],
  ['Two outage reports arrive. The harbor clock and the depot clock differ by four minutes. On Bluewake’s copy both times have been erased.','两份通信中断报告送到。港口和中转站的钟相差四分钟。蓝浪那份，两处时间都被擦掉了。'],
  ['Across the quay, the route sign goes dark again. You make a note of the time. This time you saw it yourself.','码头对面，航线指示牌又灭了。你记下时间。这一次，你亲眼看见了。']
 ]},
 {title:['An appointment at the depot','中转站之约'],correction:["Sam reads the revised letter without a word. Nia circles the trigger in the contract. “If the island desk fails to deliver a reliable service.”", "山姆默默读完更正函。倪娅圈出合同里的启动条件：“若岛上理赔站无法提供可靠服务。”"],lines:[
  ['Sam, the dock mechanic, hands in a clinic bill. He’s been waiting for you outside the east depot with a question.','码头机修工山姆交来一张诊所账单。他在东站外等了你好一会儿，有句话想问。'],
  ['“Why’s our mail contractor shaking hands with North Quay?” Through the window you see two directors and a model ferry.','“咱们的邮运商，怎么跟北埠的人握上手了？”透过窗户，你看见两名主管和一艘渡轮模型。'],
  ['North Quay is bidding to replace your desk with an emergency ferry service. The bid promises Bluewake a fee for every letter aboard.','北埠正在投标，打算让应急渡轮上的理赔站取代你们。投标书承诺，船上每处理一封信，就付蓝浪一笔钱。'],
  ['Under the desk lamp Nia reads the trigger clause aloud. “If the island desk fails to deliver a reliable service.”','倪娅在台灯下念出启动应急合同的条件。“若岛上理赔站未能提供可靠服务。”']
 ]},
 {title:['The price of a late bag','一袋迟到的信值多少钱'],correction:["Leo checks each night himself. The investigator shines her torch on the seals. “If they held your mail, they win the contract. I need the sailing logs.”", "里奥亲自逐晚核对。调查员用手电照着封签。“扣住你们的邮件，他们就能拿到合同。我需要航行日志。”"],lines:[
  ['Leo brings a room bill from a different stay. “I saw the model ferry up close. They’ve already painted over our name.”','里奥带来另一次住院的病房账单。“我凑近看过那艘渡轮模型。他们已经把我们的站名涂掉了。”'],
  ['An investigator from the port authority follows the dispatch slips east. The harbor office grants her access to the depot records.','港务调查员顺着派件凭条一路查到东站。港务处批准她调阅站内档案。'],
  ['In a box of invoices she finds a dispatch order signed by both firms. “Hold island mail at east depot. Report as delivered on arrival there.”','一箱发票里夹着两家公司签过字的调度单。“海岛邮件暂存东站。抵达东站即报送达。”'],
  ['Two blue seals shine under her torch. “They get the contract if your desk fails. I need the sailing logs to prove they held those bags.”','手电光下，两枚蓝印清晰可见。“理赔站一出事，合同就归他们了。得用航行日志证明他们真扣下了邮袋。”']
 ]},
 // Day 5 · Help from the water
 {title:['Between two windows','两个窗口之间'],correction:["Dev asks you to walk him through both payments again. By the time he nods, the sun is out and someone is whistling a birthday song.", "德夫请你重讲两笔赔款。他终于点点头。这时太阳出来了，有人在吹生日歌。"],lines:[
  ['Dev spends the morning between two insurers’ windows. He draws a tiny map of the corridor on his palm. “In case I get lost.”','德夫在两家保险公司的窗口之间跑了一上午。他在掌心画了张走廊地图。“省得迷路。”'],
  ['He puts two statements on the counter. “Funny. Each of you keeps your own copy. Do ferries do that too?”','他把两份赔付单摊在柜台上。“真有意思，你们各自都留一份。渡轮上也这样吗？”'],
  ['You ring the engine room. Sam knows where the spare sailing log is. “I’ll bring it myself. Got a dry towel?”','你打到轮机舱。山姆知道航行日志的备份在哪儿。“我亲自送来。你那儿有干毛巾吗？”'],
  ['For the first time all day, sunlight cuts across the docks. Somebody below whistles the start of a birthday song.','今天头一回有阳光穿过云层，照亮码头。楼下有人吹起了生日歌的前几句。']
 ]},
 {title:['The mechanic’s other job','机修工的另一份差事'],correction:["Wei waits for his separate benefit slip. Sam drops the union log on your desk. The bell jumps. “This book belongs to us.”", "林伟等着单独的津贴凭条。山姆把工会日志放到桌上，震得铃铛一跳。“这本账归我们管。”"],lines:[
  ['Wei brings his discharge bag to the harbor. Down the pier, a pair of orange overalls is moving at a remarkable speed.','林伟拎着出院时的手提袋来到港口。栈桥那头，一身橙色工装正以惊人的速度朝你们奔来。'],
  ['“Please tell me that man can stop,” says Wei, lifting his bag out of the way.','“这位大哥刹得住吧？”林伟赶紧把手提袋举起来让路。'],
  ['Sam waves you over. “I’m also the union bookkeeper. Every departure gets a second stamp. Guess who keeps the book?”','山姆朝你招手。“我还兼着工会的记账员。每班船出港都要再盖个章。猜猜谁管那本簿子？”'],
  ['Sam runs the book straight to your desk. The bell jumps when he puts it down. Here’s a record neither contractor controls.','山姆抱着簿子一路跑到理赔站。往桌上一放，铜铃都跳了起来。两家承包商都管不着的记录，终于到手了。']
 ]},
 {title:['A voice in the wheelhouse','驾驶室里的声音'],correction:["Noor sits down to copy the revised breakdown. Over the radio, Mia calls out the route numbers and the outer piers begin to answer.", "努尔坐下抄写更正后的明细。电台里，米娅逐一念出航线编号，外岛码头开始应答。"],lines:[
  ['Noor answers on the first ring. “The hospital called. Dad would like to know whether he can stop worrying now.”','电话才响一声，努尔就接了。“医院回电了。爸爸想问问，这下他能放心了吗？”'],
  ['At the accounts window the line crackles. The clerk gets the last page through just before the connection drops.','收费窗口的电话里响起一片杂音。线路断开前一刻，职员总算传完了最后一页。'],
  ['From the wheelhouse, Mia offers to relay sailing times by radio. “Give me the route numbers. Keep the names off the air.”','米娅从驾驶室提议，用无线电中继航行时间。“给我航线编号就行。人名别上电台。”'],
  ['Her voice carries across the water. One by one the outlying piers answer. Nia finds herself grinning at the receiver.','她的声音越过海面。一个又一个外岛码头应声了。倪娅握着话筒，不知不觉笑了起来。']
 ]},
 {title:['Every pier answers','每座码头都有回音'],correction:["Theo asks the reviewer to cross out the paid line in ink. The clinic cuts in on the radio. “Eight people. One receipt number.”", "西奥请复核员用墨水划掉已付项目。诊所的声音插进电台。“八个人，同一个收据号。”"],lines:[
  ['Theo is waiting on the waterfront with his old ledger. He’s tied a piece of string around a page he wants you to see.','西奥带着旧账本在岸边等你。为了让你一翻就找到，他在其中一页上系了根细绳。'],
  ['“Something here looks familiar,” he says. Then he points at the radio. “Is that really our Mia?”','“这里有一项看着眼熟。”他忽然指向电台，“那声音真是咱们米娅？”'],
  ['The crew hands over a sealed list of crossings. The investigator calls back. “The ferries ran on time. The letters stayed ashore.”','船员交出一份密封的航次清单。调查员回电了。“渡轮准点开航，信却一直留在岸上。”'],
  ['The mast lights up. Then a clinic cuts in. “We’ve got eight people here. All eight are holding the same receipt number.”','天线塔亮了。一家诊所突然插进来。“我们这里有八个人。八个人手里的收据，号码全都一样。”']
 ]},
 // Day 6 · The accusation
 {title:['Eight people, one number','八个人，一个号码'],correction:["Sam watches the reviewer separate eight files. “Can you tell the others why we have to wait?” Behind him the queue has doubled.", "山姆看着复核员把八宗案件分开。“能跟大家解释一下为什么还要等吗？”他身后的队伍已经长了一倍。"],lines:[
  ['Sam fans out eight slips, names covered. “We each kept a copy. One’s mine. Even my best wrench won’t fix this.”','山姆摊开八张遮住姓名的凭条。“我们都留了一份。有一张是我的。拿我最好的扳手也修不了这事。”'],
  ['A printer coughs out another strip of paper. Someone mutters that the mechanic must be in on it. Sam’s smile fades.','打印机咔哒咔哒又吐出一截纸。有人嘀咕，机修工准是一伙的。山姆的笑容消失了。'],
  ['Nia takes a seat next to Sam. “Tell me what happened at the clinic. Start with the person who opened the door.”','倪娅拉开椅子，在山姆身旁坐下。“跟我说说诊所那天的事。从开门的人说起吧。”'],
  ['By the time you look up, the queue has doubled. One of the eight asks quietly, “Are we all under suspicion now?”','再抬头时，队伍已经长了一倍。八个人里有个轻轻问道，“现在连我们也都成了嫌疑人吗？”']
 ]},
 {title:['The easy headline','现成的头条'],correction:["Mia checks the deductible on both letters. The courier waits under the awning. “There are more bags. Will you come with me?”", "米娅对照两封信上的免赔额。信使在雨棚下等你。“还有更多邮袋。你愿意跟我来吗？”"],lines:[
  ['Mia catches you by the kiosk. A reporter wants her to confirm a story about eight fake visits and a crooked ferry crew.','米娅在自助机旁叫住你。有记者向她求证，说八次就诊都是假的，船员也有份。'],
  ['“She’s got a lovely headline,” Mia says, checking the timetable. “I asked if she’d met any of the eight.”','“标题倒是起得挺漂亮。”米娅看着时刻表说，“我问她，这八个人她见过哪一位？”'],
  ['A young courier wheels past. He heard the same story at the depot. He also knows where the missing bags went.','一个年轻信使推着车经过。他在中转站也听过同样的传闻。他还知道，失踪的邮袋去了哪里。'],
  ['He points at a wet sack under the awning. “I can show the investigator the rest. Will you come with me?”','他指了指雨棚下一只湿透的邮袋。“剩下的我可以带调查员去看。你能陪我一起去吗？”']
 ]},
 {title:['Behind the glass','玻璃门后'],correction:["Anna asks you to underline the discount. Behind locked glass are the five missing envelopes Bluewake swears it delivered on festival night.", "安娜请你在折扣下画条线。锁着的玻璃门后就是那五封失踪的信，蓝浪却坚称花灯节当晚已经送达。"],lines:[
  ['Anna stops by with a bill and half a birthday cake. “My family finally finished the song. Want to hear the last line?”','刘安娜带着账单和半个生日蛋糕来了。“家里人总算把歌唱完了。要听最后一句吗？”'],
  ['Her clinic has stamped a change on the bill. You promise her a call back. Outside, the courier is watching the depot door.','诊所在她的账单上盖章注明了变动。你答应给她回电。门外，年轻信使一直盯着中转站的大门。'],
  ['Through the freight office window Nia spots the blue bags. The investigator photographs the seals before anyone touches a thing.','隔着货运办公室的窗，倪娅看见了蓝邮袋。谁也没动手，调查员先拍下了封签。'],
  ['Behind the glass are the five missing envelopes from festival night. Bluewake marked them delivered before the ferry even left.','玻璃门后就是花灯节当晚失踪的五封信。渡轮还没开，蓝浪就把它们报成了已送达。']
 ]},
 {title:['A place at the hearing','听证席上的空位'],correction:["Kai stays to ask who will review the link. When you look up, June is in the doorway with a blue envelope. “Got a minute?”", "周凯留下来问谁来复核关联性。你抬头时，琼拿着蓝信封站在门口。“有空吗？”"],lines:[
  ['Kai comes back to the archive. This time he brings a chair. “I thought I’d stay until somebody turns the page.”','周凯又来了档案室。这回他搬了把椅子。“我想坐在这儿，等到有人肯翻页。”'],
  ['His new bill mentions Kora. The space for the reason for this visit is blank. Someone has crossed out a date on the envelope, too.','这次的账单提到了柯拉症，就诊原因却是空白。信封上还有一个被划掉的日期。'],
  ['In the empty hearing room the investigator rehearses tomorrow’s question. “Can anyone trace a letter from the sender’s hand to those bags?”','听证室空无一人。调查员预演明天的提问。“有谁能证明，自己亲手投的信进了那批邮袋？”'],
  ['Rain hammers the windows. In the doorway stands June, holding up a blue envelope. “How much time have you got?”','雨点砸在窗上。琼站在门口，举起一只蓝信封。“你们能给我多长时间？”']
 ]}
,
 // Day 7 · The hearing
 {title:['Two rubber bands','两根皮筋'],correction:["The reviewer shows June the original date. She takes Nia’s hand. “I knew I’d kept the right piece of paper.”", "复核员指给琼看原来的日期。她握住倪娅的手。“我就知道我没留错那张纸。”"],lines:[
  ['At nine sharp June walks into the hearing, takes the two rubber bands off her envelope and sets them neatly beside the microphone.','九点整，琼走进听证室，取下蓝信封上的两根皮筋，整整齐齐地放在话筒旁。'],
  ['“The deadline passed. They turned me down.” June hands the clinic’s replacement copy to a reviewer in private. “The other bundle is for you.”','“过了期限，我就被拒赔了。”琼私下把诊所补发的副本交给复核员。“另一摞才是给你们的。”'],
  ['The panel sees a deposit slip and a dispatch tag. The investigator reads out the matching bag number from her photograph.','委员们看到的是一张投件凭条和一张派件标签。调查员念出照片上的袋号，分毫不差。'],
  ['June smiles as she puts the bands back on. “My fingers are still shaking.” Nia squeezes her hand.','琼笑着重新套好皮筋。“我的手指还在抖呢。”倪娅轻轻握了握她的手。']
 ]},
 {title:['Two bells for Wei','林伟的两声铃'],correction:["Wei asks for separate times on his letter. Mia holds up hers. “Five nights in that depot. How do your four minutes explain that?”", "林伟要求分列两次就诊的时间。米娅举起自己的信。“在中转站放了整整五夜。你们说的四分钟，怎么解释？”"],lines:[
  ['Wei approaches the desk with one slip in each hand. “Remember the spare me? I’ve brought him along this time.”','林伟一手拿着一张单子来到理赔台。“还记得那个备用的我吗？这回我把他也带来了。”'],
  ['Behind him the hearing has moved on to the two clocks. Bluewake blames every late delivery on a difference of minutes.','他身后，听证会开始讨论两只钟的时差。蓝浪把每一次延误都归咎于那几分钟的误差。'],
  ['Mia has been keeping watch from the wheelhouse opposite the depot. She points to the stamp on her own envelope. Both directors lean forward.','这几天，米娅一直在中转站对面的驾驶室里值守。她指着自己信封上的邮戳。两位主管都探过身来。'],
  ['“My letter sat there for five nights. Your clocks differ by four minutes. Which clock do you want us to believe?”','“我的信在那里放了整整五夜。你们的钟只差四分钟。请问该信哪一只？”']
 ]},
 {title:['The cost of being late','迟到的代价'],correction:["Theo pockets the revised balance. The lighthouse disappears into fog. The chair asks you to stay for one last question.", "西奥收好更正后的余额单。灯塔消失在雾里。主持人请你留下来回答最后一个问题。"],lines:[
  ['Theo opens his ledger to the page marked with string. The panel has asked what those lost days cost a household.','西奥把账本翻到系着细绳的那页。听证委员想知道，耽误的那些日子对一个家庭意味着什么。'],
  ['“My wife and I took turns going to the clinic for updates. We closed the shop four afternoons.” Nobody interrupts him.','“我和老伴轮流去诊所问进度。我们的小店关了四个下午。”没有人打断他。'],
  ['The investigator lays out the rest of the dispatch tags. A clerk starts reading the destinations. It takes twelve minutes.','调查员摊开其余派件标签。职员开始逐个念出目的地。整整念了十二分钟。'],
  ['By the last destination the lighthouse has vanished into fog. The chair asks you to stay for one final question.','最后一个地名念完，灯塔已经隐入浓雾。主持人请你留下来，再回答最后一个问题。']
 ]},
 {title:['What you can swear to','你能作证的事'],correction:["Kai asks you to mark the anniversary on his letter. “The eight need a separate answer,” you tell the panel. Thunder rattles the glass.", "周凯请你在信上标明周年日。“那八个人应该单独得到答复。”你告诉听证组。雷声震得玻璃发颤。"],lines:[
  ['Kai returns with two calendars and a verified date. “My first appeal,” he says. “I wish I’d known I could do this sooner.”','周凯带着两本日历和一个核实过的日期回来了。“头一回申诉，”他说，“早知道还能这么办就好了。”'],
  ['The chair asks, “Will you testify that the eight matching invoices were part of the scheme?” The room goes still.','主持人问道，“你能作证，那八张重号发票也是这场串谋的一部分吗？”屋里鸦雀无声。'],
  ['Outside, the crew hauls the ferry tight against the pier. You place the unverified slips apart from the evidence against the contractors.','窗外，船员拉紧缆绳，把渡轮固定在码头边。你将尚未查清的八张凭条和指向承包商的证据分开放好。'],
  ['“I can stand behind the mail records. The eight deserve their own answer.” Thunder rattles the glass. The harbor master picks up the radio.','“邮件记录，我能作证。那八个人，我们还欠他们一个单独的答复。”雷声震得玻璃直响。港长拿起了电台话筒。']
 ]},
 // Day 8 · Keep both shores connected
 {title:['The last line ashore','最后一根缆绳'],correction:["Dev waits for the new notice, flashing his lamp across the water. Four lights answer. Four safe places to reach your desk.", "德夫等候更正通知时向对岸闪灯。四盏灯回应了。现在有四个安全的地方可以联系理赔站。"],lines:[
  ['At noon Dev reaches the barrier. The last boat is tied up. Across the water, every clinic on his plan is out of reach.','正午，德夫赶到护栏前。最后一班船已经停航。他保单上的网络诊所都在对岸，一家也去不了。'],
  ['A mooring line parts with a crack. Behind the shelter wall the radio spits out a new message. “Bluewake lists the route as open.”','一根缆绳啪地崩断。避风棚的墙后，电台里蹦出一句话。“蓝浪那边显示航线还在运营。”'],
  ['Mia answers from a safe berth. The harbor master confirms the noon closure. At three, Dev calls from the only clinic he can reach.','米娅从安全泊位应答。港长证实中午停航。下午三点，德夫从唯一能去的诊所打来电话。'],
  ['One lamp blinks from the shelter opposite. Then three more. Dev has marked every place where a stranded resident can reach your desk.','对岸避风棚有盏灯闪了一下，接着又亮起三盏。德夫已在地图上标出受困居民能联系到理赔台的每个地点。']
 ]},
 {title:['The second voice','第二个声音'],correction:["Noor stays by the phone for the reviewer. A private line opens to the hill clinic. Then a note from Sam. “Auditors are here.”", "努尔守在电话旁等复核。山顶诊所的专线接通了。这时山姆递来一张字条。“审计员到了。”"],lines:[
  ['The hospital goes dark. Noor’s voice comes through in fragments. “They’ve tried the approval line. Nobody’s picking up.” Then silence.','医院停电了。努尔的声音断断续续地传来。“他们打过授权热线了。没人接。”接着是一片寂静。'],
  ['A doctor with a lantern reaches the harbor radio room. She asks for a private line to the duty reviewer on the hill.','一位提灯的医生赶到港口电台室，请求接通山上值班复核员的专线。'],
  ['The operators pass the call sign down the line. You listen to the hiss between each attempt. On the fourth, a second voice answers.','值机员一站站传递呼号。每次呼叫过后，耳机里都只剩沙沙声。第四次，终于传来另一个人的应答。'],
  ['The hill clinic lights come on. The doctor takes the private call. Nia hands you a note from Sam. “Auditors are here.”','山上的诊所亮灯了。医生接通专线。倪娅递来山姆的便条。“审计员到了。”']
 ]},
 {title:['One machine, eight lives','一台机器，八个人'],correction:["Sam checks the seven files are still open. The sync fault copied a number and a time. It never hid a bag. “Can I fix it now?”", "山姆确认另七宗仍在受理。同步故障复制了号码和时间，却藏不了邮袋。“那我能修了吗？”"],lines:[
  ['Sam stands beside the clinic printer on the pier, hands behind his back. “I promised the auditors I wouldn’t touch it. It’s killing me.”','山姆站在码头诊所的打印机旁，两手紧紧背在身后。“我答应审计员不碰它。真把我憋坏了。”'],
  ['The auditors have all eight entries. One team checks the machine history. Another compares the original visits, one by one.','审计员集齐了八条记录。一组人核对设备运行记录，另一组逐条比对原始就诊凭证。'],
  ['Nia lays a printout beside two of the sealed bags. The investigator asks the panel to make two separate findings.','倪娅把打印记录放在两只密封邮袋旁边。调查员请听证组对这两件事分别作出判断。'],
  ['A sync fault copied both the number and the time. It cannot explain the hidden mail. Sam sighs. “Can I fix the printer now?”','同步故障复制了号码和时间，却解释不了藏起来的邮件。山姆叹了口气。“我现在可以修打印机了吗？”']
 ]},
 {title:['A bell for both shores','给两岸的人摇铃'],correction:["By the time the reviewer brings the figures, dawn has broken. Mia sets the bell before you. “Whatever they decide, you answered.”", "复核员送来更正后的数字时，天已经亮了。米娅把铃铛放到你面前。“不管他们怎么裁定，你们都接了我的案子。”"],lines:[
  ['Mia comes in soaked through, the harbor master’s sealed log under her coat. “I’ve got the last sailing record. And one last bill.”','米娅浑身湿透地进了门，外套下护着港长封好的日志。“最后一份航行记录到了。还有最后一张账单。”'],
  ['Nia checks the sealed log. Bluewake recorded a delivery on a ferry that never sailed. The panel gives you until the radio goes silent.','倪娅核对密封日志。蓝浪登记了一趟送件，那班船却根本没开。听证组只等到电台停播。'],
  ['“Evidence received.” The lights come back. Leo’s paper tug is afloat in a saucer of rain. Mia slides over her bill. “Still taking claims?”','“证据收到。”灯亮了。里奥的纸拖船漂在接雨的小碟子里。米娅把账单推过来。“还受理吗？”'],
  ['At sunrise a ferry noses into the bay. Mia touches her brass bell. “Go on. This time you ring it.”','日出时，一艘渡轮缓缓驶进海湾。米娅轻轻碰了碰铜铃。“来吧。这回你来摇。”']
 ]}

]
if(typeof module!=="undefined")module.exports=Cinema
