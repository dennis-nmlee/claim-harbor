'use strict'
// The story lives beside the same claim. No cutscene, document inspection
// or second game must be completed to make a coverage decision.
const Desk=(()=>{
 const acts=[0,1,1,2,3,4,4,5]
 const unlocks=[3,3,3,3,8,8,8,8,4,12,4,12]
 const low=()=>!s.daily&&!advanced&&s.pos<3
 const canSee=i=>s.daily||advanced||s.pos>=unlocks[i]||H.owns(s,i)
 const styling=()=>getComputedStyle(document.documentElement).getPropertyValue('--desk-ready')==='1'
 const hasFilm=()=>!s.daily&&typeof Cinema!=='undefined'&&Cinema.length===32&&styling()
 const hasPapers=()=>!s.daily&&typeof Receipts!=='undefined'&&Receipts[s.pos]?.docs.length===H.slipCount(s.pos)&&styling()
 const labelAct=p=>{
   const act=acts[Math.floor(p/4)]
   return typeof Plot==='undefined'?dayName(1+Math.floor(p/4)):t('Act '+(act+1),'第 '+(act+1)+' 幕')+' · '+L(Plot.acts[act])
 }
 function frame(n,final=false){
  const size=final?3:4,k=final?n:n%16
  const src=final?'credits':'day'+(Math.floor(n/16)+1)
  return `<div class="shot" data-shot="${final?'c':''}${n}" aria-hidden="true"><div style="background-image:url('assets/${src}.webp');background-size:${size*100}% ${size*100}%;background-position:${k%size*100/(size-1)}% ${Math.floor(k/size)*100/(size-1)}%"></div></div>`
 }
 const picture=(p,k)=>`<figure>${frame(p*4+k)}<figcaption>${L(k===3&&s.history[p]?.correct===false&&Cinema[p].correction?Cinema[p].correction:Cinema[p].lines[k])}</figcaption></figure>`
 const reelLink=p=>hasFilm()?btn('reel:'+p,icon('book',18)+t('Read scene','阅读剧情'),'simple readScene'):''
 function reel(p){
  if(!hasFilm()||!Number.isInteger(p)||p<0||p>s.pos)return [t('Scene','剧情'),'']
  const played=!!s.history[p]
  return [L(Cinema[p].title),`<section class="reel"><p class="overline">${labelAct(p)}</p>
    ${[0,1,2,3].slice(0,played?4:3).map(k=>picture(p,k)).join('')}
    ${played?btn('record:'+p,t('View file','查看卷宗'),'secondary'):btn('close',t('Back to claim','回到理赔台'))}
    </section>`]
 }
 function wrap(stage){
  if(!hasFilm()||quick)return stage
  const p=s.pos,review=s.phase==='result'
  const arriving=`<div class="arrivalFrames">${picture(p,0)}${picture(p,1)}${picture(p,2)}</div>`
  const departing=`<div class="departing">${picture(p,3)}</div>
    ${reelLink(p)}`
  return `<div class="casework ${review?'filed':''}">
   <section class="counter">
    <div class="counterTitle"><div class="actText">${labelAct(p)}</div><h2>${L(Cinema[p].title)}</h2></div>
    ${review?departing:arriving}
    ${review?'':btn('jump',t('Take the file','接过材料')+icon('arrow',19),'jump')}
   </section>
   ${stage}
   </div>`
 }
 function linked(){
  if(s.daily||s.pos<4)return -1
  const c=H.current(s)
  for(let i=s.pos-1;i>=0;i--)if(CASES[i].avatar===c.avatar)return i
  return -1
 }
 function tools(){
  if(s.daily)return ''
  const prev=linked(),check=s.checks?.[s.pos]
  const links=(hasPapers()?btn('inspect',icon(check?'check':'doc',17)+(check?t('Papers checked','核对记录'):t('Inspect papers','核对材料')),'caseLink'):'')+
   (prev>=0?btn('record:'+prev,icon('folder',17)+t('Prior #','旧案 #')+serial(prev),'caseLink'):'')+
   (quick?reelLink(s.pos):'')
  return links?`<div class="caseLinks">${links}</div>`:''
 }
 function papers(){
  if(!hasPapers())return ''
  const p=Receipts[s.pos],check=s.checks?.[s.pos],selected=check?check.ids:s.marks||[]
  const result=check?`<div tabindex="-1" id="receiptResult" class="paperResult">
   <b>${!check.correct?t('Nia found the pair','倪娅找到了关键材料'):check.gain===0?t('Verified · Trust already full','核对正确 · 信任已满'):t('Verified · +'+check.gain+' trust','核对正确 · 信任 +'+check.gain)}</b>
   <p>${L(p.why)}</p></div>`:''
  return `<p>${L(p.ask)}</p>
   ${check?'':`<p class="inspectHint">${t('Mark two papers. A correct pair restores up to 2 trust. No penalty for a miss.','标出两份材料。核对正确最多恢复 2 点信任，答错不扣分。')}</p>`}
   <div class="slips">${H.slips(s).map((i,k)=>{
    const [name,body]=p.docs[i],chosen=selected.includes(i)
    const status=check?(i<2?t('Required','必需'):t('Other','其他')):(chosen?t('Marked','已标记'):t('Mark','标记'))
    const display=`<span class="slipTop">${String.fromCharCode(65+k)} · ${L(name)}</span><span>${L(body)}</span><small>${chosen?icon('check',16)+t('Yours · ','已选 · '):''}${status}</small>`
    return `<button data-a="mark:${i}" aria-pressed="${chosen}" class="slip ${chosen?'marked':''} ${check&&i<2?'required':''}" ${check||(!chosen&&selected.length===2)?'disabled':''}>${display}</button>`
   }).join('')}</div>
   ${result}
   ${check?btn('close',t('Back to the claim','回到理赔台')):btn('verify',t('Check papers','核对材料')+' · '+selected.length+'/2','primary',selected.length!==2)}`
 }
 function setup(){
   if(s.daily)return ''
   return btn('quick','<span>'+t('Quick desk · Hide scenes','快速理赔 · 隐藏剧情')+'</span><b>'+ (quick?t('On','开'):t('Off','关'))+'</b>','row')+
      btn('advanced','<span>'+t('Show all tools from day one','首日显示全部工具')+'</span><b>'+(advanced?t('On','开'):t('Off','关'))+'</b>','row')
 }
 function help(){
  if(s.daily)return ''
  return subtitle('At the counter','理赔窗口')+
   txt('Read the customer’s file alongside the policy. Pick one decision to stamp the file. The reviewer explains any correction. The last four cases put the entire desk on storm duty.','对照申请材料和保单，选一个处理决定，为卷宗盖章。复核员会解释纠正原因。最后四宗案件中，全员转入风暴应急值守。')+
   txt('The first shift has free hints and mistakes cost 7 trust. Scan appears on file 3. Team upgrades open on file 4 and expand through day 4. From day 2, check original papers for up to 2 trust per file, or open related files. Both are optional.','首班提示免费，判错扣 7 信任。第 3 案开启扫描，第 4 案开放团队升级，到第 4 天全部开放。第 2 天起可核对原始材料，每案最多恢复 2 点信任，也可翻阅关联旧案。两者均可跳过。')+
   txt('Use Quick desk in Settings to hide the story pictures. Open any completed file in the Casebook to replay its scene.','在设置中开启快速理赔可以隐藏剧情图片。打开已完成的卷宗可回看当时的剧情。')
 }
 function heading(){
   const active=s.pos<3&&!advanced&&!s.daily
   const day3=t('Scan unlocked · Remove one wrong answer.','扫描已开启 · 可排除一个错误选项。')
   const day4=t('Team upgrades open · Spend coins between files.','团队升级已开启 · 可花金币购买。')
   const copy=active&&s.pos===0?t('Check the receipt against the policy. Stamp one decision.','对照收据与保单，选择一个处理决定盖章。'):
    active&&s.pos===2?day3:!s.daily&&!advanced&&s.pos===3?day4:!s.daily&&!advanced&&s.pos===4?t('Check papers to restore trust or decide directly. Hints now cost 30 possible points unless covered by an upgrade.','可核对材料恢复信任，也可直接处理。从本班起，如无相应升级，使用提示会使本案可得分数减少 30 分。'):''
   return copy?`<p class="guide">${copy}</p>`:''
 }
 return {canSee,low,styling,frame,wrap,hasFilm,reel,reelLink,tools,papers,setup,help,heading,hasPapers}
})()
