'use strict';
// All session state stays in memory. The only data shared by "Copy demo" is the fixed public URL.
const $ = id => document.getElementById(id);
const dialog = $('modal'), movie = $('movie');
let en = location.hash === '#en' || (location.hash !== '#zh' && !/^zh/i.test(navigator.language));
const t = (zh, english) => en ? english : zh;
const labels = {
 home:['按字幕剪视频','Cut by transcript'],
 title:['视频剪好了，把字幕对回去。','Retime subtitles after a video edit.'],
 sub:['导入保留片段 CSV 和原字幕，两种语言一起对时。文件只在浏览器里处理。','Load a keep list and your original captions. Retime both languages in your browser.'],
 open:['导入清单和字幕','Load CSV & captions'],
 demo:['重置示例','Reset demo'],
 parts:['查看保留片段 →','Inspect keep list →'],
 example:['下载示例原文件 ↓','Get sample files ↓'],
 review:['核对跨剪口的字幕','Check clipped lines'],
 keep:['要保留的文字','Wording to keep'],
 hint:['保留九点这句','Keep the departure'],
 omit:['去掉本条','Omit line'],
 accept:['确认保留','Keep text'],
 undo:['撤回','Undo'],
 revisit:['重新检查','Revisit'],
 go:['查看新字幕 ↓','See captions ↓'],
 result:['成片字幕','Retimed captions'],
 movie:['＋ 选成片检查时间','＋ Check against a local edit'],
 movieLabel:['成片预览 · 仅本机','Local preview'],
 detach:['移除视频','Remove video'],
 join:['回看下个接缝','Replay next join'],
 prev:['上一页','Previous'],next:['下一页','Next'],format:['字幕格式','Output format'],
 need:['有一批片子要交付？','Working on a batch?'],
 offer:['可以先聊一段字幕的校时、复核和交付要求。初次联系不用发原片或台词。','Tell me about one cut and your delivery requirements. Please leave out footage and dialogue.'],
 talk:['找贺洋聊字幕校对','Discuss a project with Yang'],
 guide:['清单从哪里导出？时间对不上怎么办？','Where do I get a keep list? What if captions still drift?'],
 share:['复制公开示例链接','Copy demo link'],
 shareDemo:['分享公开示例','Share demo'],
 offline:['保存离线网页 ↓','Save offline copy ↓'],
 by:['剪字 · 贺洋','CutWord by Yang He'],
 feedback:['用虚构例子反馈问题 ↗','Report an issue with dummy data ↗']
};
const errors = {
 csvSize:['清单为空或超过 1 MB。','Keep list missing or over 1 MB.'],
 encoding:['请另存为 UTF-8 编码。','Please save as UTF-8.'],
 columns:['用逗号分隔开始秒数、结束秒数和可选名称。请检查列数和表头。','Use start,end and an optional label. Check the header and column count.'],
 quotes:['请检查 CSV 中的双引号。','Check quotation marks in the CSV.'],
 seconds:['请使用从零算起的秒数，小数点用英文句点。','Use seconds from zero with a decimal point.'],
 duration:['时间和总长须小于 100 小时。','Use times and a total duration under 100 hours.'],
 length:['结束时间须晚于开始时间至少 1 毫秒。','End must be at least 1 ms after start.'],
 tooMany:['请拆成较短的项目，每份最多 10,000 段、每轨输入和输出各 50,000 句。','Split the project. Limit of 10,000 ranges and 50,000 input or output cues per track.'],
 noRanges:['没有完整的保留片段。请补齐结束时间，单独的标记点会被忽略。','No complete ranges. Check end times. Markers with no end are ignored.'],
 largeOutput:['展开后字幕太长。请减少重复片段或分批处理。','The expanded captions are too large. Use fewer repeated clips or split the job.'],
 badCue:['请检查字幕时间。','Check the cue timing.']
};
const node = (tag, text, cls) => {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
};
function action(text, fn, cls = 'text') {
  const b = node('button', text, cls);
  b.type = 'button';
  b.onclick = fn;
  return b;
}
function say(id, text = '') {
  $(id).textContent = text;
  $(id).hidden = !text;
}
const compact = ms => Cuts.time(ms).replace(/^00:/, '');
const seconds = ms => (ms / 1000).toFixed(3).replace(/\.?0+$/, '') + (en ? 's' : ' 秒');
const trackName = n => n ? t('第二轨','Track 2') : t('主字幕','Main');
const exampleWording='Nine a.m. from the north pier.';
let job, cursor, activeTrack, page, undo, reviewing, edits, currentText, version = 0, toast;
let videoURI = '', nextJoin = 1, movieIndex = [];
const pageCount = 30;
const site = 'https://wang-builds.github.io/cutword/';
const fixedURL = () => site + 'sync.html#' + (en ? 'en' : 'zh');

function dialogOpen(title) {
  movie.pause();
  $('dialogTitle').textContent = title;
  $('contents').replaceChildren();
  say('warning');
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  return $('contents');
}
$('close').onclick = () => dialog.close();
dialog.addEventListener('close', () => { version++; $('contents').replaceChildren(); });
function notify(text) {
  clearTimeout(toast);
  say('copied', text);
  toast = setTimeout(() => say('copied'), 4200);
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
    if (dialog.open) say('warning',t('邮箱已复制','Email copied'));
    else notify(t('已复制','Copied'));
  } catch {
    const field = node('textarea');
    field.readOnly = true;
    field.value = value;
    field.setAttribute('aria-label',t('手动复制','Copy manually'));
    if (dialog.open) $('contents').append(field);
    else dialogOpen(t('请手动复制','Copy manually')).append(field);
    field.focus();
    field.select();
  }
}
function download(name, data) {
  const a = node('a');
  a.download = name;
  a.href = URL.createObjectURL(new Blob([data],{type:name.endsWith('.zip')?'application/zip':'text/plain;charset=utf-8'}));
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
function build(csv, tracks, sample = false) {
  const timeline = Retime.read(csv);
  const result = tracks.map(track => Retime.align(track, timeline));
  const reviews = [];
  result.forEach(({lines}, track) => {
    for (const c of lines) if (c.review) reviews.push({c,track});
  });
  reviews.sort((a,b) => a.c.start-b.c.start || a.track-b.track);
  reviews.forEach(({c}, i) => { c.reviewIndex = i; });
  return {timeline, tracks, result, sample, reviews};
}
const ferry = demo();
const sampleCSV = CutFiles.csv(Cuts.plan(ferry.a,ferry.b,ferry.cuts,ferry.duration).keep);
const sample = () => build(sampleCSV, [ferry.a,ferry.b], true);
function changed() {
  return reviewing && !$('reviewPanel').hidden && $('after').value !== currentText;
}
function canMove() {
  return !changed() || confirm(t('放弃尚未确认的文字？','Discard unsaved wording?'));
}
function setJob(next) {
  if (job && (!job.sample || edits.size || changed() || videoURI) &&
      !confirm(t('替换当前工作区？请先下载想保留的修改。','Replace this edit? Download any changes you need first.'))) return false;
  detach();
  edits = new Map();
  cursor = page = 0;
  undo = [];
  job = next;
  reviewing = !!job.reviews.length;
  activeTrack = job.reviews[0]?.track || 0;
  say('status');
  render();
  return true;
}
function translate() {
  document.documentElement.lang = en?'en':'zh-CN';
  document.title = t('剪字 · 剪辑后同步双语字幕 | 贺洋','CutWord · Retime captions after a cut | Yang He');
  setupDemoShare($('shareDemo'), en, true);
  document.querySelectorAll('[data-t]').forEach(el => {
    el.textContent = t(...labels[el.dataset.t]);
  });
  $('home').href = site + (en?'#en':'#zh');
  $('lang').textContent = t('English','中文');
  $('offline').hidden = location.protocol === 'file:';
  $('close').setAttribute('aria-label',t('关闭','Close'));
  $('back').setAttribute('aria-label',t('上一条需核对的字幕','Previous review'));
  $('forward').setAttribute('aria-label',t('下一条需核对的字幕','Next review'));
  $('guideText').replaceChildren(...[
    t('在 LosslessCut 选择导出项目中的「Times in seconds (CSV)」。清单每行是原片上的开始秒数、结束秒数和可选名称，可带 Start,End,Name 表头。只放最终保留的片段，顺序要和成片一致。请先把反选模式下的删除段转成保留段。','In LosslessCut export the project as “Times in seconds (CSV)”. Use source start, end and an optional label per row. A Start,End,Name header is fine. Use retained ranges in final playback order. Convert inverted selections to kept ranges first.'),
    t('允许首段从 0 开始，结束时间为空的标记点会跳过。每段至少 1 毫秒。紧挨的片段会合并计算，有重叠或重复则按清单逐段拼接。同一句被分到两个片段时，要分别确认两次文字。','A blank start means zero. An empty end is a marker and is ignored. Each range must last at least 1 ms. Touching ranges merge. Other ranges play in list order, even when repeated. Review both pieces of a split caption separately.'),
    t('字幕须与原片从零点对齐。仅保留文字与时间，忽略样式位置。只处理直切、无变速的成片。转场、片头、关键帧偏移和不准确的剪点都可能影响同步。可以选择本地成片，逐个回看接缝。即使总时长相同也请核对。','Captions must share the source clock from zero. Only timing and text survive. Use straight cuts at normal speed. Transitions, added intros and keyframe shifts can affect sync. Play each join against the actual edit even if the durations match.'),
    t('页面不会自动保存，也不上传素材。下载后请检查文件。只分享你有权使用的内容。','No autosave or upload. Check downloaded files before closing. Only share content you have permission to use.')
  ].map(s => node('p',s)));
}
$('lang').onclick = () => {
  const draft = changed() ? $('after').value : undefined;
  en = !en;
  translate();
  render();
  if (draft !== undefined) {
    $('after').value = draft;
    if (job.sample) labelHint();
  }
};
$('demo').onclick = () => setJob(sample());
$('share').onclick = () => copy(fixedURL());
$('example').onclick = () => download('CutWord-input.zip',zipText({
 'keep.csv':sampleCSV, 'source-zh.srt':Cuts.serialize(ferry.a), 'source-en.srt':Cuts.serialize(ferry.b)
}));

function mapRow(label, whole, pieces, final) {
  const head=node('div',undefined,'spread trackHead');
  head.append(node('span',label), node('strong', seconds(whole)));
  const bar=node('div',undefined,final?'stripe final':'stripe');
  bar.setAttribute('aria-hidden','true');
  for (const [ms,name,cls] of pieces) {
    if (ms<=0) continue;
    const width=ms/whole;
    const seg=node('span',width>.13?name:'',cls);
    seg.style.flex=ms+' 1 0px';
    bar.append(seg);
  }
  $('cutMap').append(head,bar);
}
function renderMap() {
  const {timeline:l,sample}=job;
  const p=l.parts;
  const total=Math.round(Math.max(...p.map(v=>v.end))/1000);
  $('cutMap').replaceChildren();
  $('job').textContent=sample?t('渡船到底几点开？','When does the ferry leave?'):t('保留片段','Kept segments');
  $('jobTag').textContent=sample?t('虚构示例','Sample'):t('本机处理','Local only');
  const linear=!l.nonLinear && p.length<=54;
  if (linear) {
    const pieces=[];
    let last=0;
    p.forEach((v,i)=>{
      pieces.push([(v.start-last)/1000,t('剪去 ','Cut ')+seconds(Math.round((v.start-last)/1000)),'gone']);
      pieces.push([(v.end-v.start)/1000,seconds(Math.round((v.end-v.start)/1000)),i%2?'tone':'']);
      last=v.end;
    });
    mapRow(t('原片 · 到最后一个剪点','Source · through last out-point'),total,pieces,false);
    $('cutMap').append(node('p',t('↓  保留区间按顺序接起来','↓  Join the kept ranges in order'),'joinNote'));
  } else {
    $('cutMap').append(node('p',t('按清单顺序拼接，共 '+l.inputCount+' 段。','Joining '+l.inputCount+' ranges in list order.')));
  }
  let joined=p.map((v,i)=>[(v.end-v.start)/1000,seconds(Math.round((v.end-v.start)/1000)),i%2?'tone':'']);
  if (p.length>54) joined=[[l.length,t('共 '+p.length+' 段','Joined '+p.length+' segments'),'']];
  mapRow(t('成片 · 预计时长','Estimated edit'),l.length,joined,true);
  $('story').textContent=sample?t('视频里已经剪掉了“不对，重来”。原来的英文字幕里，口误却和九点开船挤在同一行。核对保留下来的半句，再下载两轨字幕。','The false start is gone from the video. Its caption still includes both the mistake and the correct time. Check the words that remain, then save both tracks.'):
    t('清单共 '+l.inputCount+' 段。请核对播放顺序和成片时长，再检查被剪短的句子。','The list contains '+l.inputCount+' kept ranges. Check playback order and running time before reviewing shortened lines.');
  $('example').hidden=!sample;
  const notices=[];
  if (l.markerCount) notices.push(t('忽略了 '+l.markerCount+' 个没有结束时间的标记点。', 'Skipped '+l.markerCount+' markers without an end time.'));
  if (l.nonLinear) notices.push(t('有重复、交叠或调序片段，已按清单顺序拼接。','Repeated, overlapping or reordered ranges are played in list order.'));
  job.result.forEach((r,n)=>{
    if(r.tiny) notices.push(trackName(n)+t(' 有 '+r.tiny+' 个片段取整后不足 1 毫秒，已跳过。',' skipped '+r.tiny+' fragments shorter than 1 ms after rounding.'));
    if(!r.lines.length) notices.push(trackName(n)+t(' 没有字幕落在保留片段中，请核对清单方向和单位。',' has no captions in these ranges. Check units and selection mode.'));
  });
  say('notes',notices.join(' '));
}

$('parts').onclick = () => {
  const box = dialogOpen(t('保留片段','Kept segments'));
  box.append(node('p',t('左边是原片位置，右边是拼接后的开始时间。连续区间已合并。','Source ranges on the left, new start times on the right. Touching ranges have been joined.')));
  box.append(node('pre',job.timeline.parts.map(({start,end,offset},i)=>
    (i+1)+'. '+compact(Math.round(start/1000))+' – '+compact(Math.round(end/1000))+'  →  '+compact(Math.round(offset/1000))
  ).join('\n')));
};
function displayed(c) {return edits.has(c)?edits.get(c):c.text;}
const short = (text,n=170)=>text.length>n?text.slice(0,n)+'…':text;
function renderReview() {
  const total=job.reviews.length, remaining=total-edits.size;
  $('counter').textContent=remaining?t('还剩 '+remaining+' 条',remaining+' left'):t('核对完毕','Ready');
  $('counter').classList.toggle('complete',!remaining);
  $('reviewPanel').hidden=!reviewing;
  $('ready').hidden=reviewing;
  say('err');
  if (!reviewing) {
    $('revisit').hidden=!total;
    $('conclusion').textContent=total?t('跨剪口的 '+total+' 条都核对过了。','Reviewed all '+total+' clipped lines.'):t('没有字幕被剪到一半。','No captions were cut in half.');
    $('summary').textContent=job.sample && editedSample() ? t('九点从北码头出发，英文字幕现在从第 2.300 秒开始。','The nine o’clock line now starts at 2.300 seconds.') :
     t('可以预览本地成片，也可以直接下载字幕。','Check against your local video or download the captions.');
    return;
  }
  const {c,track}=job.reviews[cursor];
  const original=job.tracks[track][c.index];
  $('trackName').textContent=trackName(track)+'  #'+(c.index+1)+t(' · 片段 ',' · Clip ')+(c.part+1);
  $('times').textContent=compact(original.start)+' – '+compact(original.end)+'   →   '+compact(c.start)+' – '+compact(c.end);
  $('index').textContent=(cursor+1)+' / '+total;
  $('back').disabled=cursor===0;
  $('forward').disabled=cursor===total-1;
  $('before').textContent=original.text;
  if (job.sample) {
    $('before').replaceChildren(node('del',original.text.slice(0,-exampleWording.length)),node('strong',exampleWording));
  }
  $('after').value=currentText=job.sample&&!edits.has(c)?exampleWording:(displayed(c)??'');
  $('hint').hidden=!job.sample;
  if(job.sample) labelHint();
  $('undo').hidden=!undo.length;
}
function editedSample() {
  const c=job.reviews[0].c;
  return edits.get(c)===exampleWording;
}
function move(i) {
  if(!job.reviews[i] || !canMove()) return;
  cursor=i;
  reviewing=true;
  renderReview();
  renderResults();
  $('pendingTitle').scrollIntoView({block:'nearest'});
}
function labelHint() {
  $('hint').textContent=$('after').value===exampleWording?t('恢复示例原文','Restore original'):t(...labels.hint);
}
$('after').oninput=()=>{if(job.sample)labelHint()};
$('hint').onclick=()=>{
  if (!job.sample) return;
  $('after').value=$('after').value===exampleWording?job.reviews[cursor].c.text:exampleWording;
  labelHint();
  $('after').focus();
};
$('back').onclick=()=>move(cursor-1);
$('forward').onclick=()=>move(cursor+1);
$('revisit').onclick=()=>move(0);
$('go').onclick=()=>{ $('result').scrollIntoView({block:'start'}); $('format').focus({preventScroll:true}); };
function commit(value) {
  if (!reviewing) return;
  const {c,track}=job.reviews[cursor];
  if (value!==null) {
    if (!value || value.length>40000 || /-->|[\u0000\uFFFD]|\n[ \t]*\n/.test(value)) {
      say('err',t('请保留有效文字，去掉空行、时间箭头和异常字符。只想删除这条时点「去掉本条」。','Use nonempty text without blank lines, invalid characters or timing arrows. Use Omit to drop this caption.'));
      return;
    }
  }
  undo.push({cursor,old:edits.get(c)});
  if(undo.length>40) undo.shift();
  edits.set(c,value);
  const next=job.reviews.findIndex(({c})=>!edits.has(c));
  reviewing=next!==-1;
  if (reviewing) cursor=next;
  activeTrack=track;
  page=Math.floor(job.result[track].lines.indexOf(c)/pageCount);
  say('status');
  renderReview();
  renderResults();
}
$('accept').onclick=()=>commit($('after').value.trim());
$('omit').onclick=()=>commit(null);
$('undo').onclick=()=>{
  if(!undo.length || !canMove())return;
  const restore=undo.pop();
  cursor=restore.cursor;
  const {c}=job.reviews[cursor];
  if(restore.old===undefined) edits.delete(c);
  else edits.set(c,restore.old);
  reviewing=true;
  renderReview();
  renderResults();
};
function render() {
  renderMap();
  renderReview();
  renderResults();
  if (videoURI) checkVideo();
}

function renderResults() {
  const remaining=job.reviews.length-edits.size;
  const counts=job.result.map(r=>r.lines.reduce((sum,c)=>sum+Number(displayed(c)!==null),0));
  const noOutput=counts.every(n=>n===0);
  const blocked=remaining || reviewing || noOutput;
  $('pack').disabled=!!blocked;
  $('pack').textContent=blocked ? (noOutput?t('暂无字幕','No captions'):t('核对后下载','Review to download')) : t('下载字幕 ZIP ↓','Download ZIP ↓');
  $('format').disabled=!!blocked;
  $('limits').textContent=job.result.map(({dropped},i)=>trackName(i)+t(' '+counts[i]+' 条，整句剪去 '+dropped+' 条', ' '+counts[i]+' cues, '+dropped+' fully removed')).join('   ·   ');
  $('singles').replaceChildren();
  $('tracks').replaceChildren();
  job.result.forEach(({lines},i)=>{
    const el=action(trackName(i),()=>{ activeTrack=i;page=0;renderResults(); },activeTrack===i?'soft':'plain');
    el.setAttribute('aria-pressed',String(activeTrack===i));
    $('tracks').append(el);
    if (!blocked && counts[i]) $('singles').append(action(filename(i)+' ↓',()=>save(i)));
  });
  const visible=job.result[activeTrack].lines;
  const first=page*pageCount;
  $('lines').replaceChildren();
  visible.slice(first,first+pageCount).forEach(c=>{
    const row=node('div',undefined,'line');
    row.append(node('span',trackName(activeTrack)+' #'+(c.index+1),'dim'));
    const clock=node('span',undefined,'digits');
    clock.append(node('span',compact(c.start)+' – '),node('span',compact(c.end)));
    const value=displayed(c);
    const words=node('div',value===null?t('本条已去掉','Omitted'):value,'words');
    words.dir='auto';
    row.append(clock,words);
    const links=node('div',undefined,'row');
    if(c.review) {
      const label=edits.has(c)?t('重新核对','Revisit'):t('核对文字','Review');
      const b=action(label,()=>move(c.reviewIndex),'text mark'+(edits.has(c)?' done':''));
      if(reviewing && cursor===c.reviewIndex) row.classList.add('current');
      links.append(b);
    }
    if(videoURI) links.append(action(t('定位','Seek'),()=>seekTo(c.start)));
    row.append(links);
    $('lines').append(row);
  });
  $('count').textContent=visible.length?(first+1)+'–'+Math.min(first+pageCount,visible.length)+' / '+visible.length:t('当前轨没有匹配的字幕','No matching lines in this track');
  $('prevPage').disabled=!page;
  $('nextPage').disabled=first+pageCount>=visible.length;
  $('prevPage').hidden=$('nextPage').hidden=visible.length<=pageCount;
  if (videoURI) preview();
}
$('prevPage').onclick=()=>{page--;renderResults();$('tracks').scrollIntoView();};
$('nextPage').onclick=()=>{page++;renderResults();$('tracks').scrollIntoView();};
$('format').onchange=()=>{say('status');renderResults();};
function filename(i) {return (i?'secondary':'primary')+'.'+$('format').value;}
function save(oneTrack) {
  if (job.reviews.length!==edits.size || reviewing) return;
  try {
    const files={};
    const notes=[t('剪字 · 字幕校时记录','CutWord · Caption timing notes'),
      job.sample?t('虚构示例','Fictional demo'):'',
      t('预计时长 ','Expected duration ')+Cuts.time(job.timeline.length),
      t('原片保留片段 ','Kept source ranges ')+job.timeline.inputCount,
      t('忽略标记 ','Skipped markers ')+job.timeline.markerCount,
      t('以下时间都对应成片。请核对接缝。','Check joins against the finished edit. Times below use the new timeline.')];
    job.result.forEach(({lines,dropped,tiny},i)=>{
      if(oneTrack!==undefined && oneTrack!==i) return;
      const values=lines.filter(c=>displayed(c)!==null).map(c=>({...c,text:displayed(c)}));
      if(values.length) files[filename(i)]=Cuts.serialize(values,$('format').value);
      notes.push('',trackName(i)+t(' · 导出 ',' · output ')+values.length+t(' · 未保留的整句 ',' · fully removed ')+dropped+t(' · 取整丢弃 ',' · rounded to zero ')+tiny);
    });
    if(oneTrack!==undefined) {
      const name=filename(oneTrack);
      if (files[name]) download(name,files[name]);
    } else {
      for(const {c,track} of job.reviews) {
        const state=edits.get(c)===null ? t('去掉','omitted') : edits.get(c)===c.text?t('沿用','unchanged'):t('已改','revised');
        notes.push(trackName(track)+' #'+(c.index+1)+' '+Cuts.time(c.start)+' – '+Cuts.time(c.end)+' '+state);
      }
      files['review.txt']=notes.join('\n')+'\n';
      download('CutWord-sync.zip',zipText(files));
    }
    say('status',t('已请求浏览器保存。请核对下载文件。压缩包只含新字幕和复核记录。','Download requested. Check your downloads. ZIP files contain captions and timing notes only.'));
  } catch(err) {
    say('status',t('导出失败。请检查字幕，或逐轨下载。','Could not export. Check the text or download one track at a time.')+' '+err.message);
  }
}
$('pack').onclick=()=>save();

function detach() {
  movie.pause();
  if (videoURI) {
    movie.removeAttribute('src');
    movie.load();
    URL.revokeObjectURL(videoURI);
  }
  videoURI='';
  nextJoin=1;
  movieIndex=[];
  $('movieFile').value='';
  $('extra').hidden=true;
  $('addMovie').hidden=false;
  say('check');
  $('playing').textContent='';
}
$('detach').onclick=()=>{detach(); renderResults();};
function preview() {
  if (!videoURI) return;
  const ms=Math.round(movie.currentTime*1000);
  const text=[];
  movieIndex.forEach(({lines,peak})=>{
    let low=0,high=lines.length;
    while(low<high){
      const mid=(low+high)>>1;
      if(lines[mid].start<=ms) low=mid+1;
      else high=mid;
    }
    const current=[];
    for(let i=low-1;i>=0&&peak[i]>ms&&current.length<4;i--) {
      if(lines[i].end>ms&&displayed(lines[i])!==null) current.unshift(short(displayed(lines[i]),500));
    }
    if(current.length) text.push(current.join('\n'));
  });
  $('playing').textContent=text.join('\n')||'·';
}
function checkVideo() {
  if (!videoURI || !Number.isFinite(movie.duration)) return;
  const diff=Math.round(movie.duration*1000)-job.timeline.length;
  const diffText=(diff>0?'+':'')+diff+' ms';
  $('check').className=diff?'caution':'';
  say('check',diff?t('成片时长与清单的差值为 '+diffText+'。请确认使用秒数和实际保留段，并回看接缝。','Duration difference '+diffText+'. Check units, actual kept ranges and joins.'):
    t('总时长一致。请回看接缝，确认字幕和声音对齐。','Durations agree. Check sync at the joins as well.'));
}
function seekTo(ms) {
  if (!videoURI||!Number.isFinite(movie.duration))return;
  movie.pause();
  movie.currentTime=Math.min(ms/1000,movie.duration);
  $('extra').scrollIntoView({block:'center'});
}
$('join').onclick=()=>{
  const parts=job.timeline.parts;
  const at=Math.max(0,Math.round(parts[nextJoin].offset/1000)-1200);
  seekTo(at);
  movie.play().catch(()=>{if(videoURI)say('check',t('请用视频的播放按钮继续。','Use the player controls to continue.'));});
  nextJoin=nextJoin+1<parts.length?nextJoin+1:1;
};
$('movieFile').onchange=()=>{
  const file=$('movieFile').files[0];
  if (!file) return;
  detach();
  movieIndex=job.result.map(({lines})=>{
    let end=0;
    return {lines,peak:lines.map(c=>end=Math.max(end,c.end))};
  });
  videoURI=URL.createObjectURL(file);
  movie.src=videoURI;
  $('extra').hidden=false;
  $('join').hidden=job.timeline.parts.length<2;
  $('addMovie').hidden=true;
  say('status');
  say('check',t('读取本地成片中…','Reading local video…'));
  renderResults();
};
movie.addEventListener('loadedmetadata',checkVideo);
movie.addEventListener('durationchange',checkVideo);
movie.addEventListener('timeupdate',preview);
movie.addEventListener('seeked',preview);
movie.addEventListener('error',()=>{
  if(!videoURI)return;
  detach();
  renderResults();
  say('status',t('浏览器无法播放这个文件。请换一个成片，仍可继续导出字幕。','Unsupported video. Choose another file or continue with captions only.'));
});

// Parse an entire batch before replacing the current work. Closing the dialog
// invalidates any reads still in progress.
CaptionHelp.clearOnEdit(dialog, $('warning'));
function importDialog() {
  const container=dialogOpen(t('导入清单和字幕','Load keep list and captions'));
  container.append(node('p',t('清单和两份字幕必须都使用原片的时间。只需要一轨也可以。','Use the original timeline for your list and both tracks. One track is fine.')));
  const data=[
    ['list',t('保留片段 · 秒数 CSV','Kept ranges · seconds CSV'),'.csv','0,4,First\n7,12,Second'],
    ['main',t('原片主字幕 · SRT / VTT','Original captions · SRT / VTT'),'.srt,.vtt','1\n00:00:00,000 --> 00:00:01,500\nHello'],
    ['alt',t('第二轨 · 可选','Second track · optional'),'.srt,.vtt','1\n00:00:00,000 --> 00:00:01,700\n你好']
  ];
  const pasted=node('details');
  pasted.id='paste';
  pasted.append(node('summary',t('也可以粘贴清单或字幕','Or paste a list or captions')));
  for (const [name,title,accept,example] of data) {
    const label=node('label',title), file=node('input');
    file.id=name+'File';
    label.htmlFor=file.id;
    file.type='file';
    file.accept=accept;
    container.append(label,file);
    const line=node('textarea'), pasteLabel=node('label',title);
    line.id=name+'Text';
    pasteLabel.htmlFor=line.id;
    line.rows=3;
    line.dir='auto';
    line.placeholder=example;
    pasted.append(pasteLabel,line);
  }
  container.append(pasted,node('p',t('用 UTF-8 文本。CSV 最大 1 MB，每份字幕最大 3 MB。结束时间为空的标记会跳过。','Use UTF-8. Up to 1 MB for CSV and 3 MB per track. Markers with an empty end are skipped.')));
  const box=node('label',undefined,'check'), ack=node('input');
  ack.type='checkbox';
  ack.id='ack';
  box.append(ack,node('span',t('我选的是秒数格式，按成片顺序列出了要保留的片段。','My list uses seconds and contains the clips to keep in final playback order.')));
  const submit=action(t('核对时间','Check timings'),async()=>{
    if(!ack.checked){say('warning',t('请先确认清单的单位、方向和顺序。','Confirm the units, selection and order first.'));ack.focus();return;}
    const id=++version;
    submit.disabled=true;
    say('warning');
    try {
      const [csv,a,b]=await Promise.all(data.map(async([name,title],i)=>{
        const file=$(name+'File').files[0];
        const raw=$(name+'Text').value;
        if (!file&&!raw.trim()) {
          if(i===2) return [];
          throw Error(t('请先提供','Missing ')+title);
        }
        if(file&&raw.trim()) throw Error(title+t('，只能选择文件或粘贴文字其中一种。',' — choose either a file or pasted text.'));
        if((file?file.size:new Blob([raw]).size)>(i?3000000:1000000)) throw Error(title+t(' 超过大小限制。',' exceeds the size limit.'));
        let s=raw;
        if (file) {
          try {s=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());}
          catch{throw Error(title+' · '+t(...errors.encoding));}
        }
        if(!i)return s;
        try{return Cuts.parse(s);}
        catch(err){throw CaptionHelp.forTrack(err,title+' · ',en,file?null:name+'Text');}
      }));
      if(id!==version||!dialog.open)return;
      const p=build(csv,b.length?[a,b]:[a]);
      if (!p.result.some(r=>r.lines.length)) throw Error(t('这些片段没有保留任何字幕。请核对起止秒数及所选字幕。','No caption survives these ranges. Check times and tracks.'));
      if(setJob(p)){
        dialog.close();
        $('job').scrollIntoView({block:'nearest'});
      }
    } catch(err) {
      if (id===version) {
        const row=err.row?t('清单第 '+err.row+' 行 · ','CSV line '+err.row+' · '):'';
        say('warning',row+(errors[err.code]?t(...errors[err.code]):err.message));
        CaptionHelp.locate($('warning'),err,en);
        $('warning').scrollIntoView({block:'nearest'});
      }
    } finally {
      if(id===version) submit.disabled=false;
    }
  },'full');
  submit.id='load';
  container.append(box,submit);
}
$('open').onclick=importDialog;
$('talk').onclick=()=>{
  const email='a3152557994@gmail.com';
  const subject=t('剪字 · 双语字幕校时','CutWord · Caption retiming');
  const brief=t('剪辑软件和清单格式\n字幕语言、文件数和大约时长\n需要的交付文件和时间','Editor and cut list format\nLanguages, number of files and approximate length\nRequested output and timeline');
  const box=dialogOpen(t('和贺洋聊一次交付','Plan a project with Yang He'));
  box.append(node('p',t('请先说清你用什么软件剪、希望拿到什么文件。我会先和你确认范围、费用和时间。','Tell me your editing software and the files you need. We can agree on scope, price and timing first.')));
  const mail=node('a',email);
  mail.href='mailto:'+email+'?subject='+encodeURIComponent(subject);
  const draft=node('a',t('打开邮件草稿 ↗','Open email draft ↗'));
  draft.href=mail.href+'&body='+encodeURIComponent(brief);
  draft.id='mail';
  const row=node('div',undefined,'row');
  row.append(mail,action(t('复制邮箱','Copy email'),()=>copy(email),'soft'));
  box.append(row,node('pre',brief),draft,node('p',t('邮件由你确认后发送。请别附上客户姓名、原片或台词。','You decide whether to send. Leave out client names, footage and dialogue.')));
};
translate();
setJob(sample());
