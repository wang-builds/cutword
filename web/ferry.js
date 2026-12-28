'use strict';
// Shared fictional examples in the cut and retime workflows.
const demo=()=>({
 a:[[0,2300,'这趟船每天只开一班。'],[2300,4300,'早上八点，从南码头出发。'],[4300,5800,'不对，重来。'],[5800,8700,'早上九点，从北码头出发。'],[9000,11600,'上船以后，记得往左看。'],[11800,14500,'灯塔就在海湾的尽头。']].map(cue),
 b:[[0,2300,'There’s only one ferry a day.'],[2300,4300,'It leaves the south pier at eight.'],[4300,8800,'Wait, let me start over. Nine a.m. from the north pier.'],[9000,11600,'Look to your left when you board.'],[11800,14500,'The lighthouse is at the end of the bay.']].map(cue),
 duration:15000,cuts:new Set([1,2]),sample:true,estimated:false,name:'',url:'',reviews:new Map()
});
function cue([start,end,text]){return {start,end,text}}
