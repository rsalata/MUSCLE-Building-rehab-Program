/* Return-to-training rules are tracking aids, not diagnostic or clearance tests. */
(function(root){
  const key='atgplus_return_training_v1';
  const phases=[
    {name:'1 · Comfortable baseline',note:'Use very light resistance and a comfortable range. Finish well before fatigue changes your technique.',milestone:'This movement and ordinary daily activities are comfortable at the current dose.'},
    {name:'2 · Movement and control',note:'Keep the same resistance and reps. Gradually expand comfortable range; do not force an end position.',milestone:'The intended range is comfortable with consistent control, without compensating.'},
    {name:'3 · Rebuild strength',note:'Keep range and reps steady. Consider only the smallest available resistance increase; repeat and monitor before another change.',milestone:'Repeated sessions at the chosen resistance are comfortable and recover normally.'},
    {name:'4 · Return to usual training',note:'Restore usual workload gradually, one variable at a time. Heavier efforts and new exercises need their own graded reintroduction.',milestone:'The intended activity is tolerated across repeated sessions; discuss unrestricted return with your clinician.'}
  ];
  function exercise(name,notes){return {name,sets:'2',reps:'6 reps',notes,progressions:phases.map(p=>({name:p.name,goalSets:'2',targetReps:'6 reps',note:p.note}))};}
  function program(){return {name:'Return to Full Training',type:'standard',workouts:{main:{label:'Sequential sessions'}},days:{
    day1:{name:'Day 1 · Control and legs',exercises:[
      exercise('Supported shoulder external rotation','Elbow comfortably beside your body. Start unloaded or with very light resistance. Skip if painful; no forced rotation.'),
      exercise('Supported row — comfortable range','Use light resistance and keep the elbow near your side. Skip if pulling reproduces symptoms.'),
      exercise('Sit-to-stand','Choose a comfortable chair height. Use support if needed; avoid loading the shoulders.'),
      exercise('Light overhead press — optional','Only the form and range that remain comfortable during and after. No back arch to reach higher. Skip rather than force it.')
    ]},
    day2:{name:'Day 2 · Control and hips',exercises:[
      exercise('Supported shoulder external rotation','Elbow comfortably beside your body. Start unloaded or with very light resistance. Skip if painful; no forced rotation.'),
      exercise('Supported row — comfortable range','Use light resistance and keep the elbow near your side. Skip if pulling reproduces symptoms.'),
      exercise('Supported hip hinge','Unloaded initially. Use a comfortable range; stop if back symptoms increase.'),
      exercise('Light overhead press — optional','Only the form and range that remain comfortable during and after. No back arch to reach higher. Skip rather than force it.')
    ]}
  }};}
  const nextDate=date=>{const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+1);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  function responseStatus(check,date,today){
    if(!check) return 'pending';
    const vals=['left','right','back'].map(k=>check[k]);
    if(check.comfort==='no'||check.sharp==='yes'||check.morning==='worse') return 'backoff';
    if(vals.some(v=>v!==''&&v!=null&&Number(v)>2)) return 'hold';
    if(vals.some(v=>v===''||v==null||!Number.isFinite(Number(v))||Number(v)<0||Number(v)>10)||check.comfort!=='yes'||check.sharp!=='no') return 'pending';
    if(today<=date||check.morningDate!==nextDate(date)||!['same','better'].includes(check.morning)) return 'pending';
    return 'comfortable';
  }
  function assess({entries,sessions,checks,level,target,today,afterDate=''}){
    const dates=Object.keys(entries||{}).filter(d=>d<=today&&d>afterDate&&entries[d]?.level===level&&entries[d]?.sets?.some(s=>s.done)).sort().reverse();
    let count=0,dose=null,reason='Repeat this dose on three separate training dates, then complete the next-morning check-ins.';
    for(const date of dates){
      const entry=entries[date],session=sessions[date];
      const status=responseStatus(checks[date],date,today);
      if(status==='backoff') return {count,ready:false,state:'Back off',reason:'Symptoms increased. Use the last comfortable dose or skip the movement; seek assessment if symptoms persist.'};
      if(status!=='comfortable') return {count,ready:false,state:status==='hold'?'Hold':'Check-in needed',reason:status==='hold'?'Repeat or reduce the dose; this exposure is not comfortable enough to progress.':'Complete session and next-morning responses before progressing.'};
      const n=Number.parseFloat(target.reps);
      const good=entry.sets.filter(s=>s.done&&Number.parseFloat(s.reps)>=n&&(!entry.separateSides||Number.parseFloat(s.rightReps)>=n)).length;
      if(session?.status!=='completed'||session?.returnMode==='short'||entry.skipped||entry.substitute||good<target.sets||entry.feedback==='Too difficult') return {count,ready:false,state:'Hold',reason:'Repeat the full prescribed dose at this level. Short, substituted, skipped or incomplete exposures do not qualify.'};
      const completed=entry.sets.filter(s=>s.done).slice(0,target.sets);
      if(entry.resistance!=='Bodyweight'&&completed.some(s=>s.weight==null||String(s.weight).trim()===''||(entry.separateSides&&(s.rightWeight==null||String(s.rightWeight).trim()==='')))) return {count,ready:false,state:'Record resistance',reason:'Record resistance for completed sets (0 for unloaded), or select Bodyweight, so repeated doses can be compared.'};
      const signature=JSON.stringify([entry.resistance||'Weight (lb)',completed.map(s=>[String(s.weight??''),String(s.rightWeight??''),Number.parseFloat(s.reps),entry.separateSides?Number.parseFloat(s.rightReps):null])]);
      if(dose!==null&&signature!==dose) return {count,ready:false,state:'Hold',reason:'The training dose changed. Repeat the current dose for three comfortable exposures before another progression.'};
      dose=signature;
      count++;
      if(count===3)return {count,ready:true,state:'Review milestone',reason:'Three comfortable exposures recorded. Confirm the movement milestone before accepting the next phase.'};
    }
    return {count,ready:false,state:'Hold',reason};
  }
  const api={key,phases,program,nextDate,responseStatus,assess};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else {root.ReturnTraining=api;WORKOUT_PROGRAMS.return_training=program();}
})(typeof window==='undefined'?globalThis:window);
