CaptionHelp.clearOnEdit(modal, $('warning'));
function showImport(){
 openDialog(t('开始新的剪辑','Start a new edit'),`
 <p>${t('主字幕必填，其他文件可选。导入成功后替换当前内容，文件仅在本页读取。','Only the main captions are required. Loading replaces the current edit. Files are read locally.')}</p>
 <label for="f1">${t('主字幕 · SRT / VTT','Main captions · SRT / VTT')}</label>
 <input id="f1" type="file" accept=".srt,.vtt">
 <label for="f2">${t('第二轨 · 如英文翻译','Second track · e.g. a translation')}</label>
 <input id="f2" type="file" accept=".srt,.vtt">
 <details id="paste"><summary>${t('或直接粘贴字幕','Or paste subtitle text')}</summary>
 <label for="p1">${t('主字幕','Main')}</label><textarea id="p1" placeholder="1&#10;00:00:00,000 --> 00:00:02,000&#10;Hello"></textarea>
 <label for="p2">${t('第二轨','Second track')}</label><textarea id="p2"></textarea></details>
 <label for="movie">${t('视频 · 浏览器可播放的本机文件','Video · any local file your browser plays')}</label>
 <input type="file" accept="video/*,.mp4,.webm,.mov" id="movie">
 <div id="manual"><label for="length">${t('无视频时，原片总秒数（含片尾）','Without video: full duration in seconds')}</label>
 <input id="length" type="number" min="0.001" step="0.001" placeholder="${t('留空仅导出字幕','Leave blank for captions only')}"></div>
 <p style="margin-top:13px">${t('字幕须为 UTF-8，单份不超过 3 MB。同一轨请选文件或粘贴文字，二选一。','Use UTF-8, up to 3 MB per track. Choose a file or paste text for each track.')}</p>
 <button class="full" id="load">${t('载入工作区','Load edit')}</button>`);
 $('movie').onchange=()=>$('manual').hidden=!!$('movie').files[0];
 $('load').onclick=loadFiles;
}
async function readTrack(file,pasted,n){
 try{
  if(file&&pasted.trim())throw Error(t('请选择文件或粘贴文字，不要同时使用。','Choose a file or paste text, not both.'));
  if(!file&&!pasted.trim()){
    if(n===2)return [];
    throw Error(t('请选择或粘贴主字幕。','Select or paste the main captions.'));
  }
  if((file?file.size:new Blob([pasted]).size)>3000000)throw Error(t('请使用 3 MB 以内的文件。','3 MB per file maximum.'));
  let source=pasted;
  if(file){
   try{source=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer())}
   catch{throw Error(t('无法读取，请另存为 UTF-8 编码。','Cannot read this file. Save as UTF-8.'))}
  }
  return Cuts.parse(source);
 }catch(err){throw CaptionHelp.forTrack(err,t('第 '+n+' 轨 · ','Track '+n+': '),en,file?null:'p'+n)}
}
function inspect(url){
 return new Promise((ok,no)=>{
  const probe=document.createElement('video');
  const timer=setTimeout(()=>finish(false),12000);
  function finish(valid){
   const ms=Math.round(probe.duration*1000);
   clearTimeout(timer);probe.onerror=null;probe.onloadedmetadata=null;
   probe.removeAttribute('src');probe.load();
   if(valid&&Number.isSafeInteger(ms)&&ms>0)ok(ms);
   else no(Error(t('无法读取视频。请换用浏览器支持的 MP4 或 WebM，也可只导入字幕。','Cannot open video. Try MP4 or WebM, or load captions alone.')));
  }
  probe.preload='metadata';
  probe.onloadedmetadata=()=>finish(probe.videoWidth>0);
  probe.onerror=()=>finish(false);
  probe.src=url;
 });
}
async function loadFiles(){
 const id=++loadId;
 const main=$('f1').files[0],second=$('f2').files[0],file=$('movie').files[0],raw=$('length').value;
 const values=[$('p1').value,$('p2').value];
 let url='';
 $('load').disabled=true;warning();
 try{
   if(!file&&$('length').validity.badInput)throw Error(t('请检查原片秒数。','Check the original duration.'));
   const a=await readTrack(main,values[0],1),b=await readTrack(second,values[1],2);
   const last=Math.max(a.reduce((x,c)=>Math.max(x,c.end),0),b.reduce((x,c)=>Math.max(x,c.end),0));
   if(file)url=URL.createObjectURL(file);
   const duration=file?await inspect(url):raw?Math.round(Number(raw)*1000):last;
   if(!Number.isSafeInteger(duration)||duration<last||duration>=360000000)throw Error(t(
    '原片需要覆盖两轨字幕，至少 '+seconds(last)+' 秒且短于 100 小时。请核对所选文件和片尾。',
    'The original must cover both tracks (at least '+seconds(last)+' seconds and under 100 hours). Check your media and final timestamp.'));
   const next={a,b,duration,url,estimated:!file&&!raw,cuts:new Set(),reviews:new Map(),name:file?.name||main?.name||t('粘贴的字幕','Pasted captions')};
   if(id!==loadId||!modal.open)return;
   Cuts.plan(a,b,next.cuts,duration);
   resetProject(next);url='';modal.close();
   if(next.estimated)banner(t('未提供原片长度，预览止于最后一条字幕。导出剪辑清单前可在导出窗口补填秒数。','Preview ends with the last caption. Enter full duration in Export to include the cut list.'));
 }catch(e){
  if(id===loadId&&modal.open){
   warning(e.message);
   CaptionHelp.locate($('warning'),e,en);
  }
 }
 finally{
  if(url)URL.revokeObjectURL(url);
  if($('load')&&id===loadId)$('load').disabled=false;
 }
}
$('import').onclick=showImport;
video.addEventListener('error',()=>{
 if(project.url&&video.getAttribute('src')){pause();banner(t('此设备不支持该视频编码。请更换文件或只用字幕。','Unsupported media. Try another file or work with captions alone.'))}
});
function review(start=0,returnToExport=false){
 const entry=reviewList[start];
 if(!entry)return;
 const {track,key,c}=entry;
 const orig=(track==='primary'?project.a:project.b)[c.index];
 const changed=project.reviews.get(key);
 openDialog(t('复核剪口','Review cut')+' · '+(start+1)+' / '+reviewList.length,`
  <p>${t('这一句只有部分时间被剪掉。请按保留下来的内容改写，或去掉这条字幕。不会再剪视频。','The cut crosses this line. Correct the remaining words or omit the caption. This does not cut additional video.')}</p>
  <b>${track==='primary'?t('主字幕','Main'):t('第二轨','Second track')} #${c.index+1}</b>
  <p class="mono">${t('原片','Source')} ${Cuts.time(orig.start)} – ${Cuts.time(orig.end)}<br>${t('剪后','Edited')} ${Cuts.time(c.start)} – ${Cuts.time(c.end)}</p>
  <div class="review" id="originalLine" dir="auto"></div>
  <label for="revised">${t('保留的文字','Text to keep')}</label>
  <textarea id="revised" dir="auto"></textarea>
  <div id="reviewTools" class="row"></div>
  <div class="row"><button id="accept">${t('确认保留','Keep text')}</button><button id="omit" class="soft">${t('去掉这条字幕','Omit caption')}</button></div>
  <div class="row"><button class="plain" id="prev">${t('← 上一条','← Back')}</button><button class="plain" id="next">${t('下一条 →','Next →')}</button><button id="watch" class="plain">${t('回看片段','Preview here')}</button></div>`);
 text('originalLine',orig.text);
 $('revised').defaultValue=changed??orig.text;
 if(changed===null)text('reviewTools',t('已设为不导出','Currently omitted'));
 if(project.sample&&track==='secondary'&&c.index===2&&project.cuts.has(2)&&!project.cuts.has(3)){
  $('reviewTools').append(button(t('示例：去掉英文里的“重来”','Demo: remove the false start'),()=>{$('revised').value='Nine a.m. from the north pier.'}));
 }
 $('prev').disabled=!start;$('next').disabled=start===reviewList.length-1;
 $('prev').onclick=()=>{if(canLeaveReview())review(start-1,returnToExport)};
 $('next').onclick=()=>{if(canLeaveReview())review(start+1,returnToExport)};
 $('watch').onclick=()=>{if(!canLeaveReview())return;modal.close();selected=true;seek(Math.max(0,orig.start-300));play()};
 function commit(value){
   if(value!==null){
    if(!value||/-->|\n\s*\n/.test(value)){warning(t('请移除空行和时间箭头，或直接去掉这条字幕。','Remove blank lines and timing arrows, or omit this caption.'));return}
    try{Cuts.serialize([{...c,text:value}],'srt')}catch(e){warning(e.message);return}
   }
   remember();project.reviews=new Map(project.reviews).set(key,value);refresh();
   const next=reviewList.findIndex(r=>!project.reviews.has(r.key));
   if(next>=0)review(next,returnToExport);
   else if(returnToExport)showExport();
   else modal.close();
 }
 $('accept').onclick=()=>commit($('revised').value.trim());
 $('omit').onclick=()=>commit(null);
}
function firstReview(go=false){
 const i=reviewList.findIndex(r=>!project.reviews.has(r.key));
 review(Math.max(0,i),go);
}
$('review').onclick=()=>firstReview();
function download(name,content){
 const blob=new Blob([content],{type:name.endsWith('.zip')?'application/zip':'text/plain;charset=utf-8'});
 const href=URL.createObjectURL(blob),a=document.createElement('a');
 a.download=name;a.href=href;document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(href),60000);
}
let fmt='srt',audio=true;
function showExport(){
 const pending=reviewList.length-project.reviews.size;
 const limit=project.estimated;
 openDialog(t('导出剪辑','Export edit'),`
   <p id="outSummary"></p>
   ${pending?`<p>${t('还有 '+pending+' 条跨剪口字幕，需要你决定保留哪些词。','Review '+pending+' clipped caption(s) before exporting.')}</p>
    <button id="resolve" class="full">${t('先复核字幕','Review captions')}</button>`:''}
   ${limit?`<label for="last">${t('剪辑清单需要原片总秒数（含片尾）','Full source duration for cut list (seconds)')}</label><input type="number" step="0.001" id="last" min="${seconds(project.duration)}" placeholder="≥ ${seconds(project.duration)}"><button class="soft full" id="supply">${t('确认时长','Set duration')}</button>`:''}
   <div id="finals" ${pending?'hidden':''}>
    <div class="row"><label for="fmt">${t('字幕格式','Caption format')}</label><select id="fmt"><option value="srt">SRT</option><option value="vtt">WebVTT</option></select></div>
    <div id="cutOptions" ${limit?'hidden':''}>
      <label><input type="checkbox" id="sound"> ${t('FFmpeg 保留原片第一条音轨（无声素材请取消）','Include first audio track in FFmpeg (uncheck for silent video)')}</label>
      <p>${t('剪辑清单用于原片，字幕用于剪后成片。压缩包不含视频或原始文件。','Use the cut list with your source and captions with the edit. No media or originals are included.')}</p>
    </div>
    <button id="pack" class="full"></button>
    <div class="row" id="single"></div>
    <div ${limit?'hidden':''}>
      <details><summary>${t('如何用清单生成视频？','Render the video')}</summary>
      <p>${t('在 LosslessCut 导入 keep.csv，按顺序导出并合并保留片段。关键帧会影响实际剪点。或用 FFmpeg 重新编码。','Import keep.csv in LosslessCut and merge the kept segments in order. Keyframes can shift joins. Alternatively, re-encode with FFmpeg.')}</p>
      <p>${t('将原片副本命名为 input.mp4，与 cut.ffscript 放在同一个新目录，在该目录运行以下命令。','Place a copy of your source named input.mp4 and cut.ffscript in a new folder. Run this command there.')}</p>
      <pre id="cmd"></pre><p>${t('仅适合时间轴从零开始的常规视频。完成后逐个核对切点和字幕。','For ordinary sources starting at zero. Check captions and joins after encoding.')}</p>
      </details>
    </div>
    <p id="saved" role="status"></p>
   </div>`);
 text('outSummary',$('recap').textContent+(project.sample?t(' · 当前为虚构示例，不含实际原片。',' · Demo data, no source video.'):''));
 if(pending)$('resolve').onclick=()=>firstReview(true);
 if(limit)$('supply').onclick=()=>{
  const ms=Math.round(Number($('last').value)*1000);
  if(!Number.isSafeInteger(ms)||ms<project.duration||ms>=360000000){warning(t('请填写覆盖最后一条字幕的秒数，时长须小于 100 小时。','Duration must include the last cue and be less than 100 hours.'));return}
  if(!plan.length&&ms===project.duration){warning(t('没有保留片段，请补填片尾或还原一句。','No retained segments. Include the tail or restore a line.'));return}
  project.duration=ms;project.estimated=false;banner();refresh();showExport();
 };
 if(pending)return;
 $('sound').checked=audio;$('fmt').value=fmt;
 $('sound').onchange=$('fmt').onchange=options;
 function options(){
  fmt=$('fmt').value;audio=$('sound').checked;
  const files={},command=CutFiles.command(audio);
  const add=(id,track)=>{
   const list=output(track);
   if(list.length)files[id+'.'+fmt]=Cuts.serialize(list,fmt);
  };
  add('primary','primary');add('secondary','secondary');
  if(!limit){
    files['keep.csv']=CutFiles.csv(plan.keep);
    files['cut.ffscript']=CutFiles.filter(plan.keep,audio);
    text('cmd',command);
  }
  $('single').replaceChildren();
  for(const [name,content] of Object.entries(files))$('single').append(button(name+' ↓',()=>{download(name,content);status()}));
  const count=Object.keys(files).length;
  function status(){text('saved',t('已请求浏览器保存，请检查下载列表。','Download requested. Check your downloads.'))}
  text('pack',count?(limit?t('仅下载字幕 ZIP','Download captions only · ZIP'):t('下载全部文件 ZIP','Download all · ZIP')):t('没有可导出字幕','No captions to export'));
  $('pack').disabled=!count;
  const note=limit?t('无原片总时长，仅包含字幕。','No total duration supplied. Captions only.'):
    t('keep.csv 是原片的保留片段（秒）。可导入 LosslessCut。也可用 FFmpeg 重新编码。将原片副本命名为 input.mp4，在本目录运行：','keep.csv is a LosslessCut keep list in seconds. Or use FFmpeg to re-encode a copy of the source named input.mp4 in this folder:')+
    '\n\n'+command+'\n\n'+t('核查每个剪口及音画同步。视频须从零开始。命令不会覆盖已有 edited.mp4。','Verify all joins and A/V sync. Source should start at zero. Existing edited.mp4 is never overwritten.');
  files['README.txt']='CutWord Web · https://github.com/wang-builds/cutword\n'+(project.sample?'DEMO / 虚构示例 · no video included\n':'')+note+'\n';
  $('pack').onclick=()=>{try{download('CutWord.zip',zipText(files));status()}catch(e){warning(e.message)}};
 }
 options();
}
$('export').onclick=showExport;
translate();
resetProject(project);
