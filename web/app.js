'use strict';
// The sample and the user's project stay in memory. No remote media, storage or analytics.
const $=id=>document.getElementById(id);
let en=location.hash==='#en'||(location.hash!=='#zh'&&!navigator.language.toLowerCase().startsWith('zh'));
const t=(zh,english)=>en?english:zh;
const labels={
 title:['剪掉口误，两轨字幕同步。','Cut a line. Keep both tracks in sync.'],
 sub:['用已有字幕剪视频，先在本机预览，再导出字幕和剪辑清单。','Edit from existing subtitles. Preview locally, then export timed captions and a cut list.'],
 demo:['重载示例','Load demo'],import:['导入文件','Import files'],share:['复制示例链接','Copy demo link'],
 raw:['原片','Original'],edited:['剪后','Edited'],silent:['字幕预览 · 未载入视频','Captions only · No video loaded'],
 replay:['回看剪口','Replay cut'],orig:['原片时间轴 · 斜纹为删除段','Source time · Stripes mark cuts'],
 runtime:['原片 → 剪后','Original → Edit'],export:['导出','Export'],
 transcript:['按字幕删句','Edit by line'],undo:['撤销','Undo'],reset:['全部还原','Reset'],
 how:['点时间定位。划掉主字幕，同时剪去对应时段。','Seek with timestamps. Cut a line to remove its time span.'],
 join:['保留未标字幕的间隙','Uncaptioned gaps stay in'],
 limit:['视频和字幕都留在你的浏览器。网页不转写语音，也不直接生成视频。成片用 LosslessCut 或 FFmpeg 导出。','Your files stay in this browser. No transcription or video rendering here. Finish the cut with LosslessCut or FFmpeg.'],
 details:['如何从字幕剪出成片？','How do I finish the video?'],contact:['合作联系','Work with me'],offline:['保存离线版 ↓','Save offline ↓'],feedback:['反馈问题 ↗','Report a bug ↗']
};
const demo=()=>({
 a:[[0,2300,'这趟船每天只开一班。'],[2300,4300,'早上八点，从南码头出发。'],[4300,5800,'不对，重来。'],[5800,8700,'早上九点，从北码头出发。'],[9000,11600,'上船以后，记得往左看。'],[11800,14500,'灯塔就在海湾的尽头。']].map(cue),
 b:[[0,2300,'There’s only one ferry a day.'],[2300,4300,'It leaves the south pier at eight.'],[4300,8800,'Wait, let me start over. Nine a.m. from the north pier.'],[9000,11600,'Look to your left when you board.'],[11800,14500,'The lighthouse is at the end of the bay.']].map(cue),
 duration:15000,cuts:new Set([1,2]),sample:true,estimated:false,name:'',url:'',reviews:new Map()
});
function cue([start,end,text]){return {start,end,text}}
let project=demo(),plan,historyStack=[],rows=[],reviewList=[],selected=true,playing=false,position=0,raf=0,lastTick=0,loadId=0;
let active=-1,segment=0,page=0,playToken=0,previewFrames,chapterEnds,previewRows,primaryRows;
const pageSize=100,video=$('video'),modal=$('modal');
const seconds=n=>(n/1000).toFixed(3).replace(/\.?0+$/,'');
const clock=n=>Cuts.time(Math.max(0,Math.round(n))).slice(n<3600000?3:0,-2);
const say=text=>$('announce').textContent=text;
const text=(id,value)=>$(id).textContent=value;
function banner(s=''){text('banner',s);$('banner').hidden=!s}
function warning(s=''){text('warning',s);$('warning').hidden=!s}
function button(txt,fn,cls='soft'){
 const b=document.createElement('button');b.textContent=txt;b.onclick=fn;b.className=cls;return b;
}
function openDialog(title,markup){
 pause();text('dialogTitle',title);$('contents').innerHTML=markup;warning();
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function canLeaveReview(){
 const field=$('revised');
 return !field||field.value===field.defaultValue||confirm(t('离开会放弃尚未确认的文字。继续吗？','Discard the unconfirmed text?'));
}
$('close').onclick=()=>{if(canLeaveReview())modal.close()};
modal.addEventListener('cancel',e=>{if(!canLeaveReview())e.preventDefault()});
modal.addEventListener('close',()=>{loadId++});
function translate(){
 document.documentElement.lang=en?'en':'zh-CN';
 document.title=t('剪字网页版 · 双语字幕剪辑','CutWord Web · Bilingual transcript cutter');
 document.querySelectorAll('[data-i]').forEach(el=>el.textContent=t(...labels[el.dataset.i]));
 text('lang',t('English','中文'));text('by',t('剪字 · 贺洋','CutWord by Yang He'));
 $('offline').hidden=location.protocol==='file:';
 $('share').title=t('只复制公开示例地址，不包含你的内容','Only the public demo URL. No personal data.');
 $('seek').setAttribute('aria-label',t('定位原片时间','Seek original timeline'));
 $('close').setAttribute('aria-label',t('关闭','Close'));
 $('lines').setAttribute('aria-label',t('主字幕','Main captions'));
 $('instructions').innerHTML=[
 t('1. 导入 UTF-8 的 SRT 或基础 WebVTT。可加第二种语言，不必逐行对应，但两轨都要使用同一条原片时间线。只导出时间和字幕正文，不保留定位及样式。','1. Import an existing UTF-8 SRT or basic WebVTT file. The optional second track can have different line breaks but must share the original time base. Positioning and styles are not retained.'),
 t('2. 删去主字幕后，这段时间会从两轨中扣掉。完全落在删除区的字幕会消失。跨剪口的字幕会缩短，文字请逐条复核。删句后要重新复核，因为边界可能改变。','2. A cut removes that time range from both tracks. Lines entirely inside it disappear. Partially cut lines retain their text for you to revise. Changing the cuts resets those revisions.'),
 t('3. 浏览器跳剪只供预览。用视频原片和保留清单剪出成片后，再导入新字幕。录屏帧率、关键帧、时间戳和转码方式都可能影响切点，交付前请回看并确认音画同步。','3. Browser seeks approximate the cut. Trim the original media with the keep list before attaching the new subtitles. Frame rates, source timestamps and keyframes can change cut accuracy. Check every join.'),
 t('示例是虚构的双语解说配无声插画。可下载单文件离线使用。关闭或刷新页面会清空工作区，导出文件后请自行保管。','The demo uses fictional narration and a silent illustration. Save the single HTML file for offline use. Closing or refreshing clears your work. Keep exported files private.')
 ].map(p=>'<p>'+p+'</p>').join('');
}
function resetProject(next){
 pause();const old=project.url;
 video.removeAttribute('src');video.load();
 if(old)URL.revokeObjectURL(old);
 project=next;position=0;selected=true;active=-1;page=0;segment=0;historyStack=[];
 if(next.url){video.src=next.url;video.load()}
 video.hidden=!next.url;$('scene').toggleAttribute('hidden',!next.sample);$('noSource').hidden=!!next.url||next.sample;
 banner();refresh();
}
function snapshot(){return {cuts:project.cuts,reviews:project.reviews}}
function remember(){historyStack.push(snapshot());if(historyStack.length>35)historyStack.shift()}
function revise(cuts){
 if(project.reviews.size&&!confirm(t('改动剪口会清空已确认的跨句修改。继续吗？','Changing cuts clears reviewed text. Continue?')))return;
 pause();remember();segment=0;
 project.cuts=cuts;project.reviews=new Map();refresh();
}
function reviewKey(track,c){return track+'-'+c.index}
function output(track){
 const out=[];
 for(const c of plan[track]){
  const patch=project.reviews.get(reviewKey(track,c));
  if(patch!==null)out.push(patch===undefined?c:{...c,text:patch});
 }
 return out;
}
function upper(list,key,at){
 let lo=0,hi=list.length;
 while(lo<hi){const mid=(lo+hi)>>1;if(list[mid][key]<=at)lo=mid+1;else hi=mid}
 return lo;
}
function decorate(track){
 let limit=0;
 return track.map(c=>({...c,limit:limit=Math.max(limit,c.end)}));
}
function overlapping(track,at){
 const list=[];
 for(let i=upper(track,'start',at)-1;i>=0&&track[i].limit>at;i--){
  if(track[i].end>at)list.unshift(track[i]);
  if(list.length===4)break;
 }
 return list;
}
function visible(track,at){return overlapping(track,at).map(c=>c.text).join('\n')}
function refresh(){
 plan=Cuts.plan(project.a,project.b,project.cuts,project.duration);
 const {duration,cuts,sample}=project;
 let total=0;
 chapterEnds=plan.cuts.map(c=>({...c,removed:total+=c.end-c.start}));
 reviewList=[];
 for(const k of ['primary','secondary'])for(const c of plan[k])if(c.review)reviewList.push({track:k,c,key:reviewKey(k,c)});
 const a=output('primary'),b=output('secondary');
 previewRows=[decorate(project.a),decorate(project.b)];
 previewFrames=[decorate(a),decorate(b)];
 primaryRows=new Map(a.map(c=>[c.index,c]));
 const pending=reviewList.length-project.reviews.size;
 text('name',sample?t('海湾渡船 · 无声示例','Ferry · silent demo'):project.name);
 text('ratio',t('已删 '+cuts.size+' / '+project.a.length,cuts.size+' / '+project.a.length+' cut'));
 text('gap',t(plan.cuts.length+' 处剪口',plan.cuts.length+(plan.cuts.length===1?' cut':' cuts')));
 $('duration').innerHTML=clock(duration)+' → <span>'+clock(plan.length)+'</span>';
 const lost=project.a.length+project.b.length-plan.primary.length-plan.secondary.length;
 text('recap',!plan.length?(project.estimated?t('可在导出时补填片尾长度，或还原一句。','Set full duration in Export or restore a line.'):t('已删空时间轴。请还原至少一句。','Nothing left. Restore a line.')):
  t('剪去 '+seconds(duration-plan.length)+' 秒 · 主字幕 '+a.length+' 条'+(project.b.length?' · 第二轨 '+b.length+' 条':'')+(lost>cuts.size?' · 另有 '+(lost-cuts.size)+' 条完全落入剪区':''),
    seconds(duration-plan.length)+' s cut · '+a.length+' main'+(project.b.length?' · '+b.length+' secondary':'')+(lost>cuts.size?' · '+(lost-cuts.size)+' more inside cuts':'')));
 $('review').hidden=!reviewList.length;
 text('review',pending?t(pending+' 处字幕被剪到一半，点此复核 →',pending+(pending===1?' clipped caption':' clipped captions')+' to review →'):t('已复核 '+reviewList.length+' 处，查看修改 →','All reviewed · Edit decisions →'));
 $('reset').disabled=!cuts.size;$('undo').disabled=!historyStack.length;
 $('export').disabled=!plan.length&&!project.estimated;$('edited').disabled=!plan.length;$('replay').disabled=!plan.length||!cuts.size;
 if(!plan.length)selected=false;
 $('seek').max=duration;
 $('rail').replaceChildren();
 let last=0;
 const fill=(end,cut)=>{
   if(end<=last)return;
   const bar=document.createElement('i');bar.className=cut?'cut':'';
   bar.style.width=((end-last)*100/duration)+'%';$('rail').append(bar);last=end;
 };
 if(plan.cuts.length>500){
  // Sample the display only. The preview and export always use exact time ranges.
  let prev=false;
  for(let i=0;i<1000;i++){
   const cut=!!withinCut((i+.5)*duration/1000);
   if(prev!==cut)fill(i*duration/1000,prev);
   prev=cut;
  }
  fill(duration,prev);
 }else for(const cut of plan.cuts){fill(cut.start,false);fill(cut.end,true)}
 fill(duration,false);
 renderRows();paintButton();seek(position);
}
function renderRows(){
 const area=$('lines'),scroll=area.scrollTop;
 area.replaceChildren();rows=[];active=-1;
 const from=page*pageSize,to=Math.min(project.a.length,from+pageSize);
 if(project.a.length>pageSize){
  const pages=document.createElement('div');pages.className='row guide';
  for(const dir of [-1,1]){
   const b=button(dir<0?'←':'→',()=>{page+=dir;renderRows();area.scrollTop=0;paint()});
   b.disabled=dir<0?!from:to>=project.a.length;pages.append(b);
   if(dir<0)pages.append((from+1)+'–'+to+' / '+project.a.length);
  }
  area.append(pages);
 }
 for(let i=from;i<to;i++){
  const c=project.a[i],cut=project.cuts.has(i);
  const row=document.createElement('div'),kept=primaryRows.get(i);
  row.className='cue'+(cut||!kept?' removed':'');
  const stamp=button(clock(c.start).split('.')[0],()=>{
    pause();if(cut||!plan.length||!primaryRows.has(i))selected=false;
    seek(c.start);
  },'stamp');
  stamp.title=Cuts.time(c.start)+' → '+Cuts.time(c.end);
  stamp.setAttribute('aria-label',t('定位 ','Seek ')+stamp.title);
  const words=document.createElement('div');words.className='words';words.dir='auto';
  words.textContent=kept?.text??c.text;
  const mid=r=>Math.floor((r.start+r.end)/2);
  const translations=kept?overlapping(previewFrames[1],mid(kept)):overlapping(previewRows[1],mid(c));
  const other=translations.filter(r=>kept||(r.start>=c.start&&r.end<=c.end)).map(r=>r.text).join('\n');
  const clipped=kept&&translations.some(r=>r.review&&!project.reviews.has(reviewKey('secondary',r)));
  if(other){
    const sub=document.createElement('small');sub.dir='auto';sub.textContent=other;
    if(clipped)sub.className='partial';
    words.append(sub);
  }
  if(!cut&&!kept){
   const note=document.createElement('small');
   note.textContent=project.reviews.get('primary-'+i)===null?t('复核时已移除','Omitted in review'):t('与已剪时段重叠','Inside another cut');
   words.append(note);
  }
  const toggle=button(cut?t('还原','Restore'):t('剪掉','Cut'),()=>{
    const next=new Set(project.cuts);
    if(cut)next.delete(i);else next.add(i);
    revise(next);
    rows[i]?.querySelector('.toggle').focus({preventScroll:true});
    say($('recap').textContent);
  },'toggle');
  toggle.dataset.cue=i;toggle.setAttribute('aria-label',toggle.textContent+' '+(i+1));
  row.append(stamp,words,toggle);rows[i]=row;area.append(row);
 }
 area.scrollTop=scroll;
}
function withinCut(at){
 const c=chapterEnds[upper(chapterEnds,'start',at)-1];
 return c&&at<c.end?c:null;
}
function editedTime(at){
 const c=chapterEnds[upper(chapterEnds,'start',at)-1];
 return c?Math.max(c.end,at)-c.removed:at;
}
function paint(){
 const current=selected?editedTime(position):position;
 text('time',clock(current));text('total','/ '+clock(selected?plan.length:project.duration));
 text('sourceClock',clock(position));$('seek').value=position;
 $('head').style.left=(100*position/project.duration)+'%';
 const idx=upper(project.a,'start',position)-1;
 const next=idx>=0&&project.a[idx].end>position?idx:-1;
 if(next!==active){
  rows[active]?.classList.remove('active');
  active=next;rows[active]?.classList.add('active');
 }
 const source=selected?previewFrames:previewRows;
 for(const [k,id] of ['mainText','subText'].entries()){
  const s=visible(source[k],current);
  if($(id).textContent!==s)text(id,s);
 }
 if(project.sample)$('birds').setAttribute('transform','translate('+(position/190)+' '+(4*Math.sin(position/1200))+')');
}
function seek(ms){
 const at=Math.max(0,Math.min(ms,project.duration));
 position=(selected&&withinCut(at)?.end)||at;
 if(project.url)video.currentTime=position/1000;
 for(const k of ['edited','raw'])$(k).setAttribute('aria-pressed',String(selected===(k==='edited')));
 lastTick=performance.now();paint();
}
function paintButton(){
 $('play').innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="'+(playing?'M4 3h4v14H4zm8 0h4v14h-4z':'M5 2L18 10 5 18Z')+'"/></svg>';
 $('play').setAttribute('aria-label',playing?t('暂停','Pause'):t('播放','Play'));
}
function pause(){
 playing=false;playToken++;cancelAnimationFrame(raf);video.pause();paintButton();
}
function tick(now){
 if(!playing)return;
 position=project.url?Math.round(video.currentTime*1000):position+Math.max(0,now-lastTick);
 lastTick=now;
 if(selected&&withinCut(position))seek(withinCut(position).end);
 if(position>=project.duration||video.ended&&project.url){pause();seek(project.duration);return}
 paint();raf=requestAnimationFrame(tick);
}
async function play(){
 if(playing){pause();return}
 if(position>=project.duration)seek(0);
 const token=++playToken;
 playing=true;paintButton();
 if(project.url){
  try{await video.play()}catch(e){
    if(token===playToken){pause();banner(t('视频无法播放，请换支持的编码。','Cannot play this file. Try a supported codec.'))}
    return;
  }
 }
 if(token!==playToken)return;
 lastTick=performance.now();raf=requestAnimationFrame(tick);
}
$('play').onclick=play;
$('seek').oninput=()=>{pause();seek(Number($('seek').value))};
$('raw').onclick=()=>{pause();selected=false;seek(position)};
$('edited').onclick=()=>{pause();selected=true;seek(position)};
$('replay').onclick=()=>{
 pause();selected=true;
 const c=plan.cuts[segment++%plan.cuts.length];seek(Math.max(0,c.start-1400));play();
};
$('undo').onclick=()=>{if(historyStack.length){pause();Object.assign(project,historyStack.pop());refresh()}};
$('reset').onclick=()=>revise(new Set());
$('demo').onclick=()=>{if(project.sample||confirm(t('载入示例会替换当前内容。','Replace this project with the demo?')))resetProject(demo())};
$('lang').onclick=()=>{pause();en=!en;translate();refresh()};
$('share').onclick=async()=>{
 const url='https://wang-builds.github.io/cutword/'+(en?'#en':'#zh');
 try{
  await navigator.clipboard.writeText(url);
  text('share',t('已复制公开示例链接','Demo link copied'));
  setTimeout(()=>text('share',t(...labels.share)),2500);
 }catch{prompt(t('仅分享示例，不包含你的内容。复制这个链接','Copy the public demo link. No files or edits are shared.'),url)}
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('keydown',e=>{
 if(modal.open||e.target.closest('button,a,textarea,input,select,summary'))return;
 if(e.code==='Space'){e.preventDefault();play()}
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$('undo').click()}
});
