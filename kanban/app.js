'use strict';
const $=id=>document.getElementById(id), baseStages=window.RACI_STAGES, DONE=baseStages.length, BACKLOG=-1, UNSORTED=-2;
const workflowStep=(workflowKey,title,sentence,extra={})=>({workflowKey,title,role:'Product Designer',sentence,badges:['Responsible'],...extra});
const workflowRows={
  0:[
    workflowStep('opening-questions','User problem & rationale','What problem is the user experiencing, and why address it now? Identify the need, opportunity, and business or technical drivers.',{linkLabel:'UX Ready To Start Template'}),
    workflowStep('opening-audience','Affected users','Who or what is affected, and when and where? Identify users, scenarios, platforms, entry points, and existing experiences.'),
    workflowStep('opening-outcome','Successful user outcomes','What should users be able to do or experience at completion? Clarify success criteria, what becomes easier or clearer, and what must stay unchanged.'),
    workflowStep('opening-references','References & dependencies','Identify existing designs, research, approved patterns, content, and related tickets to reference or reuse.'),
    workflowStep('opening-contacts','Contacts & timing','Confirm the request owner, cross-functional contacts and subject matter experts, timing constraints, and target dates.')
  ],
  7:[
    workflowStep('ai-template','Duplicate the AI workflow template','As soon as work starts in Figma, copy the AI Quick Iteration Template into the project file.',{linkLabel:'AI workflow template'}),
    workflowStep('ai-threads','Set up four threads','Open four new threads, arrange the working windows, and prepare the master and agent prompts.'),
    workflowStep('ai-master','Run the master review','Provide numbered screen exports and the overall flow to the master GPT thread. Request UX, Engineering, and Product feedback, with severity priorities.',{ai:{when:'When a coherent flow or set of screens is ready to review.',how:'Use separate perspectives for UX, Engineering, and Product; have the master consolidate and prioritize their feedback.',why:'Surfaces gaps early and separates actionable problems from preferences.'}}),
    workflowStep('ai-organize','Organize feedback','Bring the review notes back to the project area and organize them into actionable priorities.'),
    workflowStep('ai-iterate','Iterate with Figma Agents','Feed prioritized feedback into Figma Agents and repeat the review cycle. In Figma Make, prioritize design-system foundations such as color and typography over component fidelity.',{ai:{when:'After the review and prioritization pass.',how:'Use the organized feedback to direct each iteration and compare it with the preceding version.',why:'Makes each iteration intentional and easier to evaluate.'}})
  ],
  8:[
    workflowStep('delivery-content-deck','Create content kickoff deck','Document open questions and prepare the deck covering project context, objectives, and what you need from Content.'),
    workflowStep('delivery-content-gpt','Get GPT feedback on the content deck','Run the deck through GPT before the content kickoff and refine the questions, objectives, and feedback requests.',{ai:{when:'After drafting the content kickoff deck, before the meeting.',how:'Ask GPT to review the deck for clarity, missing questions, and actionable content requests. Use UX, Engineering, and Product agent perspectives before presenting; refine the deck based on the feedback.',why:'Makes the kickoff focused and gives Content clear questions to resolve.'}})
  ],
  9:[
    workflowStep('delivery-team-deck','Create design team review deck','Prepare a concise review deck with status, project context, the current and proposed experience, and specific feedback objectives.'),
    workflowStep('delivery-team-gpt','Get GPT feedback on the design review deck','Run the deck through GPT before the team review, then tighten the narrative and feedback objectives.',{ai:{when:'After drafting the team review deck, before sharing or presenting.',how:'Run the deck through the UX, Engineering, and Product agent perspectives. Ask GPT to critique the story, clarify the feedback objectives, and identify unanswered questions.',why:'Helps reviewers give focused, actionable feedback.'}})
  ],
  12:[
    workflowStep('delivery-pdr-deck','Create PDR review deck','Prepare a high-quality deck with a one-page problem overview, current experience, business objectives, customer needs, relevant research and evidence, current fidelity, Content and Research involvement (or why not), and explicit feedback, decision, and leadership alignment needs. Include HTML prototypes where they communicate the experience more effectively.'),
    workflowStep('delivery-pdr-gpt','Get GPT feedback on the PDR deck','Run the deck through GPT to tighten it and review it through all three agent skill roles before any review, discussion, or presentation.',{ai:{when:'After drafting the PDR deck and before any review, discussion, or presentation.',how:'Use the UX, Engineering, and Product agent perspectives to review the story, evidence, risks, fidelity, and leadership decisions. Consolidate their feedback and tighten the deck.',why:'Anticipates cross-functional questions and makes leadership decisions clearer.'}})
  ],
  13:[
    workflowStep('delivery-kitchen-build','Build handoff in Kitchen','Use Kitchen at code handoff to build the engineering handoff from the approved design and relevant design-system components and tokens.'),
    workflowStep('delivery-kitchen-validate','Validate Kitchen handoff','Check the Kitchen handoff against final Figma designs, interaction behavior, approved content, required states, and acceptance criteria. Resolve or document gaps.'),
    workflowStep('delivery-kitchen-share','Share Kitchen handoff with engineering','Provide the handoff and supporting design references, implementation notes, and any outstanding decisions to engineering.')
  ]
};
const workflowGroupTitles={0:'Minimum UX requirements',7:'AI quick iteration workflow',8:'Content kickoff deck',9:'Design team review deck',12:'PDR review deck',13:'Kitchen handoff'};
const stages=baseStages.map((s,i)=>({...s,rows:[...(workflowRows[i]||[]),...s.rows]})),totalTasks=stages.reduce((n,s)=>n+s.rows.length,0);
const legacyTotal=baseStages.reduce((n,s)=>n+s.rows.length,0),workflowKeys=['opening-questions','ai-template'];
const deliveryKeys=Object.values(workflowRows).flat().map(r=>r.workflowKey).filter(k=>k.startsWith('delivery-'));
const detailKeys=Object.values(workflowRows).flat().map(r=>r.workflowKey).filter(k=>!workflowKeys.includes(k)&&!deliveryKeys.includes(k));
const CONFIG_BATCH='kanban-workflow-config-v2';
let workflowLinks={},workflowApproachLink='';
const isFigmaLink=v=>typeof v==='string'&&v.length<=500&&/^https:\/\/www\.figma\.com\/design\//.test(v);
const validWorkflowLinks=x=>x&&typeof x==='object'&&Object.keys(x).every(k=>workflowKeys.includes(k)&&isFigmaLink(x[k]));
const isNoteCard=p=>p?.noteCard===true;
const stageOf=p=>!isNoteCard(p)&&p.todo===true&&p.unsorted===true?UNSORTED:isNoteCard(p)||p.backlog===true?BACKLOG:p.stage;
const assignStage=(p,n)=>{const {unsorted,...rest}=p;return n===UNSORTED?{...rest,stage:0,backlog:true,unsorted:true}:n===BACKLOG?{...rest,backlog:true}:{...rest,stage:n,backlog:false}};
const isCustom=p=>p?.portfolio!==true&&Array.isArray(p?.customItems);
const held=p=>p.blocked===true;
const extras=p=>p.extraTasks||[];
const stageExtras=(p,i)=>extras(p).filter(t=>t.stage===i);
const stageTotal=(p,i)=>stages[i].rows.length+stageExtras(p,i).length;
const checkedCount=p=>isCustom(p)?p.customChecked.length:p.checked.length+(p.portfolio===true?0:(p.workflowChecks||[]).length+(p.workflowDetailChecks||[]).length+(p.deliveryChecks||[]).length+extras(p).filter(t=>t.done).length);
const hasTask=(p,k)=>workflowKeys.includes(k)?(p.workflowChecks||[]).includes(k):detailKeys.includes(k)?(p.workflowDetailChecks||[]).includes(k):deliveryKeys.includes(k)?(p.deliveryChecks||[]).includes(k):p.checked.includes(k);
function setTasks(p,taskKeys,checked){const normal=new Set(p.checked),workflow=new Set(p.workflowChecks||[]),details=new Set(p.workflowDetailChecks||[]),delivery=new Set(p.deliveryChecks||[]);for(const k of taskKeys){const set=workflowKeys.includes(k)?workflow:detailKeys.includes(k)?details:deliveryKeys.includes(k)?delivery:normal;checked?set.add(k):set.delete(k)}return {...p,checked:[...normal].sort(),workflowChecks:[...workflow].sort(),workflowVersion:2,workflowDetailChecks:[...details].sort(),workflowDetailVersion:3,deliveryChecks:[...delivery].sort(),deliveryWorkflowVersion:1}}
function upgradeWorkflow(p){
  if(isNoteCard(p)||p.portfolio===true||isCustom(p))return p;
  const passed=Object.entries(workflowRows).filter(([i])=>p.stage>Number(i)).flatMap(([,rs])=>rs.map(r=>r.workflowKey));
  const patch={};
  if(p.workflowVersion!==2){patch.workflowVersion=2;patch.workflowChecks=[...new Set([...(p.workflowChecks||[]),...passed.filter(k=>workflowKeys.includes(k))])]}
  if(p.workflowDetailVersion!==3){patch.workflowChecks=[...new Set([...(patch.workflowChecks||p.workflowChecks||[]),...passed.filter(k=>workflowKeys.includes(k))])];patch.workflowDetailVersion=3;patch.workflowDetailChecks=[...new Set([...(p.workflowDetailChecks||[]),...passed.filter(k=>detailKeys.includes(k))])]}
  // New requirements in past stages are grandfathered without changing existing checks or stage.
  if(p.deliveryWorkflowVersion!==1){const passedDelivery=Object.entries(workflowRows).filter(([i])=>stageOf(p)>Number(i)).flatMap(([,rs])=>rs.map(r=>r.workflowKey)).filter(k=>deliveryKeys.includes(k));patch.deliveryWorkflowVersion=1;patch.deliveryChecks=[...new Set([...(p.deliveryChecks||[]),...passedDelivery])]}
  if(Object.keys(workflowLinks).length){const links={...p.workflowLinks,...workflowLinks};if(JSON.stringify(links)!==JSON.stringify(p.workflowLinks))patch.workflowLinks=links}
  if(workflowApproachLink&&p.workflowApproachLink!==workflowApproachLink)patch.workflowApproachLink=workflowApproachLink;
  return Object.keys(patch).length?{...p,...patch}:p;
}
const stageName=i=>i===BACKLOG?'Backlog':i===DONE?'Complete':stages[i].title.replace(/^\d+\.\s*/,'');
const clone=x=>structuredClone(x), taskKey=(s,r)=>stages[s].rows[r].workflowKey||s+':'+(r-(workflowRows[s]?.length||0)), keys=baseStages.flatMap((s,i)=>s.rows.map((_,j)=>i+':'+j)), keySet=new Set(keys);
const empty=()=>({entries:[],history:[],revision:'initial'});
const samples=[['Account overview redesign','Simplify navigation and account discovery.',0],['Mobile onboarding','Make first-time setup easier.',1],['Notification preferences','Clarify controls for alerts and messages.',2],['Billing dashboard','Explore a clearer payment experience.',4],['Search and filters','Improve discoverability across a product.',6],['Design system refresh','Unify reusable components and patterns.',8],['Profile settings','Improve account settings and accessibility.',10],['Reporting experience','Make analytics easier to understand.',12],['Support center','Streamline self-service support.',15],['Accessibility improvements','Validate and monitor accessibility fixes.',18]];
const seed=empty;
const isOriginalSample=p=>p.sample===true&&!isNoteCard(p)&&samples.some(([name,description],i)=>p.id==='sample-'+(i+1)&&p.name===name&&p.description===description)&&!(p.notes||[]).length&&!(p.extraTasks||[]).length&&!p.sourceUrl;
const removeOriginalSamples=entries=>entries.filter(p=>!isOriginalSample(p));
const countStage=(p,i)=>stages[i].rows.reduce((n,_,j)=>n+Number(hasTask(p,taskKey(i,j))),0)+stageExtras(p,i).filter(t=>t.done).length;
const completedStages=p=>stages.reduce((n,s,i)=>n+Number(countStage(p,i)===stageTotal(p,i)),0);
const portfolioStages=[BACKLOG,0,8,9,DONE], portfolioNames={[BACKLOG]:'Backlog',0:'To do',8:'In progress',9:'Review', [DONE]:'Complete'};
const todoStages=[UNSORTED,BACKLOG,0,1,2,3,DONE],todoNames={[UNSORTED]:'Unsorted',[BACKLOG]:'Backlog',0:'To do',1:'In progress',2:'Waiting',3:'Review',[DONE]:'Complete'};
const workspaces=['todo','empower','portfolio'],isTodo=p=>p?.todo===true,workspaceOf=p=>isTodo(p)?'todo':p?.portfolio===true?'portfolio':'empower';
let view='todo';
const planMonths=['January','February','March','April','May','June','July','August','September','October','November','December'];
const basePlanYears=[2027,2028],quickSlots=['unsorted','today','this-week'],quickNames={unsorted:'Unsorted',today:'Today','this-week':'This Week'};
const yearSlot=year=>'year:'+year,monthSlot=(year,month)=>'month:'+year+'-'+String(month).padStart(2,'0'),weekSlot=(year,month,week)=>year+'-'+String(month).padStart(2,'0')+'-w'+week;
const yearSlots=year=>[yearSlot(year),...planMonths.flatMap((_,i)=>[monthSlot(year,i+1),...[1,2,3,4].map(w=>weekSlot(year,i+1,w))])];
const validYear=y=>Number.isInteger(y)&&y>=2027&&y<=2100;
function validSlot(slot){if(typeof slot!=='string')return false;if(quickSlots.includes(slot))return true;const y=slot.match(/^year:(\d{4})$/);if(y)return validYear(Number(y[1]));const m=slot.match(/^month:(\d{4})-(0[1-9]|1[0-2])$/);if(m)return validYear(Number(m[1]));const w=slot.match(/^(\d{4})-(0[1-9]|1[0-2])-w[1-4]$/);return !!w&&validYear(Number(w[1]))}
function slotYear(slot){const m=slot.match(/(?:year:|month:)?(\d{4})/);return m?Number(m[1]):null}
function slotMonth(slot){const m=slot.match(/(?:month:)?(\d{4})-(\d{2})/);return m?m[1]+'-'+m[2]:null}
const yearLabel=year=>year===2027?'This Year':String(year);
function slotLabel(slot){if(quickNames[slot])return quickNames[slot];if(slot.startsWith('year:'))return yearLabel(slotYear(slot));const month=slotMonth(slot);if(!month)return 'Unsorted';const text=yearLabel(slotYear(slot))+' · '+planMonths[Number(month.slice(-2))-1];return slot.startsWith('month:')?text:text+' · Week '+slot.slice(-1)}
function slotFor(p){if(validSlot(p.todoSlot))return p.todoSlot;if(isNoteCard(p)||stageOf(p)===UNSORTED||stageOf(p)===BACKLOG||stageOf(p)===DONE)return 'unsorted';return p.stage===0?'today':'this-week'}
function assignTodoSlot(p,slot){if(!validSlot(slot))return p;if(isNoteCard(p))return {...p,todoSlot:slot};const complete=stageOf(p)===DONE;const n=slot==='unsorted'?UNSORTED:slot==='today'?0:1;return {...assignStage(p,complete?DONE:n),todoSlot:slot}}
function readTodoUI(){try{const v=JSON.parse(localStorage.getItem('kanban-todo-ui-v1')||'{}');return v&&typeof v==='object'?v:{}}catch{return {}}}
const todoUI=readTodoUI(),expandedUI=new Map(Array.isArray(todoUI.expanded)?todoUI.expanded.filter(x=>Array.isArray(x)&&typeof x[0]==='string'&&typeof x[1]==='boolean'):[]),extraYears=new Set(Array.isArray(todoUI.years)?todoUI.years.filter(validYear):[]);
if(!todoUI.templateLayoutV1){for(const key of expandedUI.keys())if(/^year:\d{4}$/.test(key)&&key!=='year:2027')expandedUI.delete(key);}
function saveTodoUI(){try{localStorage.setItem('kanban-todo-ui-v1',JSON.stringify({expanded:[...expandedUI],years:[...extraYears],templateLayoutV1:true}))}catch{}}
function setExpanded(key,value){expandedUI.set(key,!!value);saveTodoUI()}
function getExpanded(key,fallback=false){return expandedUI.has(key)?expandedUI.get(key):fallback}
function yearsFor(entries){const y=new Set([...basePlanYears,...extraYears]);for(const p of entries||[])if(isTodo(p)&&!isTemplate(p)){const year=slotYear(slotFor(p));if(validYear(year))y.add(year)}return [...y].sort((a,b)=>a-b)}
function planningYears(){return yearsFor(state?.entries)}
function revealSlot(slot){if(!quickSlots.includes(slot)){const y=slotYear(slot),m=slotMonth(slot);setExpanded('year:'+y,true);if(m)setExpanded('month:'+m,true);if(slot.includes('-w'))setExpanded('week:'+slot,true)}}
let todoSelectionSlot=null,todoSelected=new Set(),todoVisible=[],unsortedOpen=false,wasTodayEmpty=false,todayPhrase='';
const richDrafts=new Map(),subtaskDrafts=new Map(),editSubDrafts=new Map(),noteEditorOpen=new Set();
const todayPhrases=['So empty. Fucking killed it.','Nothing left to do. Go be a legend.','Look at you, productive as hell.','Zero tasks. Maximum main-character energy.','Today called. You crushed it.','Clean slate, baby.','Damn. You got shit done.','Nothing to see here. Go enjoy your day.'];

const isPortfolio=p=>p?.portfolio===true, visibleStages=()=>view==='todo'?todoStages:view==='portfolio'?portfolioStages:[BACKLOG,...Array.from({length:DONE+1},(_,i)=>i)], nameFor=(p,s)=>isTodo(p)?todoNames[s]:isPortfolio(p)?portfolioNames[s]:stageName(s), taskTotal=p=>isCustom(p)?p.customItems.length:isPortfolio(p)?p.items.length:totalTasks+extras(p).length;
const viewStageName=i=>view==='todo'?todoNames[i]:view==='portfolio'?portfolioNames[i]:stageName(i);
const todoValid=p=>(p.todoSlot===undefined||(isTodo(p)&&validSlot(p.todoSlot)))&&(p.todoOrder===undefined||(isTodo(p)&&Number.isSafeInteger(p.todoOrder)&&p.todoOrder>=0))&&(p.todoGroup===undefined||(isTodo(p)&&typeof p.todoGroup==='string'&&p.todoGroup.length<=100))&&(p.todoNotesHtml===undefined||(isTodo(p)&&typeof p.todoNotesHtml==='string'&&p.todoNotesHtml.length<=60000))&&(p.unsorted===undefined||(p.unsorted===true&&isTodo(p)&&!isNoteCard(p)))&&(p.todo===undefined||typeof p.todo==='boolean')&&(!isTodo(p)||(!isPortfolio(p)&&todoStages.includes(stageOf(p))&&(isCustom(p)||isNoteCard(p))));
const portfolioValid=p=>!isPortfolio(p)||(portfolioStages.includes(p.stage)&&Array.isArray(p.items)&&p.items.length>0&&p.items.length<=legacyTotal&&p.items.every(t=>t&&[0,8,9].includes(t.stage)&&typeof t.text==='string'&&t.text.length>0)&&p.checked.every(k=>keys.slice(0,p.items.length).includes(k))&&typeof p.blocked==='boolean');
const customValid=p=>p.customItems===undefined||(isCustom(p)&&(isTodo(p)||p.customItems.length>0)&&p.customItems.length<=250&&p.customItems.every(t=>t&&typeof t.group==='string'&&t.group.length>0&&t.group.length<=100&&typeof t.text==='string'&&t.text.length>0)&&Array.isArray(p.customChecked)&&new Set(p.customChecked).size===p.customChecked.length&&p.customChecked.every(n=>Number.isInteger(n)&&n>=0&&n<p.customItems.length));
const extraValid=p=>p.extraTasks===undefined||(!isPortfolio(p)&&!isCustom(p)&&Array.isArray(p.extraTasks)&&p.extraTasks.length<=250&&new Set(p.extraTasks.map(t=>t?.id)).size===p.extraTasks.length&&p.extraTasks.every(t=>t&&typeof t.id==='string'&&t.id.length<=100&&Number.isInteger(t.stage)&&t.stage>=0&&t.stage<DONE&&typeof t.text==='string'&&t.text.trim().length>0&&typeof t.done==='boolean'));
const projectNotes=p=>p.notes||[];
const notesValid=p=>p.notes===undefined||(Array.isArray(p.notes)&&new Set(p.notes.map(n=>n?.id)).size===p.notes.length&&p.notes.every(n=>n&&typeof n.id==='string'&&n.id.length>0&&typeof n.text==='string'&&n.text.trim().length>0));
const addNote=(p,n)=>({...p,notes:[...projectNotes(p),n]});
const removeNote=(p,id)=>({...p,notes:projectNotes(p).filter(n=>n.id!==id)});
function validProject(p){return !!p&&typeof p.id==='string'&&p.id.length<=100&&typeof p.name==='string'&&p.name.length>0&&p.name.length<=(isTodo(p)?250:100)&&typeof p.description==='string'&&p.description.length<=500&&Number.isInteger(p.stage)&&p.stage>=0&&p.stage<=DONE&&Array.isArray(p.checked)&&p.checked.length<=legacyTotal&&new Set(p.checked).size===p.checked.length&&p.checked.every(k=>keySet.has(k))&&typeof p.auto==='boolean'&&typeof p.sample==='boolean'&&(p.backlog===undefined||typeof p.backlog==='boolean')&&(p.workflowVersion===undefined||p.workflowVersion===2)&&(p.workflowChecks===undefined||Array.isArray(p.workflowChecks)&&p.workflowChecks.every(k=>workflowKeys.includes(k))&&new Set(p.workflowChecks).size===p.workflowChecks.length)&&(p.workflowLinks===undefined||validWorkflowLinks(p.workflowLinks))&&(p.workflowDetailVersion===undefined||p.workflowDetailVersion===3)&&(p.workflowDetailChecks===undefined||Array.isArray(p.workflowDetailChecks)&&p.workflowDetailChecks.every(k=>detailKeys.includes(k))&&new Set(p.workflowDetailChecks).size===p.workflowDetailChecks.length)&&(p.deliveryWorkflowVersion===undefined||p.deliveryWorkflowVersion===1)&&(p.deliveryChecks===undefined||Array.isArray(p.deliveryChecks)&&p.deliveryChecks.every(k=>deliveryKeys.includes(k))&&new Set(p.deliveryChecks).size===p.deliveryChecks.length)&&(p.workflowApproachLink===undefined||isFigmaLink(p.workflowApproachLink))&&(p.sourceUrl===undefined||isFigmaLink(p.sourceUrl))&&(p.blocked===undefined||typeof p.blocked==='boolean')&&todoValid(p)&&portfolioValid(p)&&customValid(p)&&extraValid(p)&&notesValid(p)&&(p.noteCard===undefined||typeof p.noteCard==='boolean')&&(!isNoteCard(p)||projectNotes(p).length>0)}
const MAX_BOARD_ENTRIES=1500;
const validEntries=a=>Array.isArray(a)&&a.length<=MAX_BOARD_ENTRIES&&a.every(p=>validProject(p)&&validTemplateMetadata(p))&&new Set(a.map(p=>p.id)).size===a.length;
function validState(x){return !!x&&validEntries(x.entries)&&Array.isArray(x.history)&&x.history.length<=20&&x.history.every(h=>h&&typeof h.date==='string'&&validEntries(h.entries))&&typeof x.revision==='string'}
// Backlog has no checklist of its own. Completing kickoff advances directly to the next unfinished stage.
function advance(p,checkedStage){const current=stageOf(p)===BACKLOG?0:p.stage;if(held(p)||!p.auto||current!==checkedStage||current===DONE||countStage(p,current)!==stageTotal(p,current))return p;let next=current+1;while(next<DONE&&countStage(p,next)===stageTotal(p,next))next++;return assignStage(p,next)}
const firstPortfolioStage=p=>[0,8,9].find(s=>p.items.some(t=>t.stage===s));
const portfolioStageComplete=(p,s)=>p.items.some(t=>t.stage===s)&&p.items.every((t,i)=>t.stage!==s||p.checked.includes(keys[i]));
function advancePortfolio(p,checkedStage){if(!p.auto||held(p)||stageOf(p)===DONE)return p;const backlog=stageOf(p)===BACKLOG,current=backlog?firstPortfolioStage(p):p.stage;if(backlog&&(checkedStage!==current||!portfolioStageComplete(p,current)))return p;const first=[0,8,9].filter(s=>s>=current).find(s=>p.items.some((t,i)=>t.stage===s&&!p.checked.includes(keys[i])));if(p.items.every((t,i)=>p.checked.includes(keys[i])))return assignStage(p,DONE);if(first!==undefined&&(backlog||first>current))return assignStage(p,first);return p}
// Recover only a backlog project whose saved history shows the first stage was finished
// while it was in Backlog. A subsequent manual move back to Backlog stops recovery.
function repairBacklog(p,history){if(isNoteCard(p)||stageOf(p)!==BACKLOG||!p.auto||held(p)||isCustom(p))return p;const first=isPortfolio(p)?firstPortfolioStage(p):0;const complete=q=>isPortfolio(q)?portfolioStageComplete(q,first):countStage(upgradeWorkflow(q),first)===stageTotal(q,first);if(!complete(p))return p;for(const h of history){const prior=h.entries.find(q=>q.id===p.id);if(!prior||stageOf(prior)!==BACKLOG)return p;if(!complete(prior))return isPortfolio(p)?advancePortfolio(p,first):advance(p,first)}return p}
function toggleExtra(p,i,id,checked){const next={...p,extraTasks:extras(p).map(t=>t.id===id?{...t,done:checked}:t)};return checked?advance(next,i):next}
function toggleTask(p,i,j,checked){const next=setTasks(upgradeWorkflow(p),[taskKey(i,j)],checked);return checked?advance(next,i):next}
let entryNotesEditor=null,entryNotesInitial='';
let state=null,vaultKey=null,salt=null,selected=null,editing=null,toastTimer,busy=false,dragging=null,suppressClickUntil=0,expanded=new Set(),lastSelectedStage=null;
function toast(msg){$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,4500)}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function icon(name){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');const u=document.createElementNS(n.namespaceURI,'use');u.setAttribute('href','#i-'+name);n.append(u);n.setAttribute('aria-hidden','true');return n}
function options(select,first=false){if(view==='todo'){todoOptions(select,first?'jump':'destination');return}select.replaceChildren();if(first){const o=el('option','','Jump to stage');o.value='';select.append(o)}for(const i of visibleStages()){const o=el('option','',view==='todo'?todoNames[i]:view==='portfolio'?portfolioNames[i]:i===BACKLOG?'Backlog':i===DONE?'Complete':stages[i].title);o.value=i;select.append(o)}}
for(const id of ['stage','projectMove'])options($(id));options($('jump'),true);
function updateStatus(){const s=SharedVault.status();$('saveStatus').textContent=s;$('cloudStatus').textContent=s;$('cloudFoot').textContent='Shared account · '+s}
async function commit(entries,message){if(busy||!state||!validEntries(entries))return false;busy=true;const previous=state;const next={entries:entries.map(upgradeWorkflow),revision:crypto.randomUUID(),history:[{date:new Date().toISOString(),entries:clone(previous.entries)},...previous.history].slice(0,20)};try{const ok=await SharedVault.save(next,previous);if(ok&&message)toast(message);return ok}finally{busy=false}}
async function change(id,fn,message){if(!state||busy)return false;const p=state.entries.find(t=>t.id===id);if(!p)return false;const next=fn(upgradeWorkflow(clone(p)));if(!validProject(next))return false;const moved=stageOf(next)!==stageOf(p);return commit(state.entries.map(t=>t.id===id?next:t),isTodo(next)?message:moved?'Moved to '+nameFor(next,stageOf(next)):message)}
function move(id,n){if(!Number.isInteger(n)||n<UNSORTED||n>DONE)return;return change(id,p=>isNoteCard(p)||n===UNSORTED&&!isTodo(p)||isTodo(p)&&!todoStages.includes(n)||isPortfolio(p)&&!portfolioStages.includes(n)?p:assignStage(p,n),null)}
function scrollToStage(n){if(view==='todo'){if(validSlot(n)){revealSlot(n);for(const key of ['year:'+slotYear(n),'month:'+slotMonth(n),'week:'+n]){const section=[...$('board').querySelectorAll('details[data-expand-key]')].find(d=>d.dataset.expandKey===key);if(section)section.open=true}}const c=[...$('board').querySelectorAll('[data-slot]')].find(x=>x.dataset.slot===n);if(c)c.scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});return}const c=$('board').querySelector('[data-stage="'+n+'"]');if(c)c.scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'})}
const completedOpen={todo:false,empower:false,portfolio:false};
const openEmpty={todo:new Set(),empower:new Set(),portfolio:new Set()};
function render(){if(!state)return;if(view==='todo'){renderTodo();return}const projects=state.entries.map(upgradeWorkflow).filter(p=>workspaceOf(p)===view),filter=$('filter').value,query=$('search').value.trim().toLowerCase(),visible=projects.filter(p=>(filter==='all'||filter==='active'&&stageOf(p)!==DONE||filter==='complete'&&stageOf(p)===DONE||filter==='sample'&&p.sample)&&(!query||(p.name+' '+p.description+(isNoteCard(p)?' '+projectNotes(p).map(n=>n.text).join(' '):'')).toLowerCase().includes(query)));
const board=$('board'),left=board.scrollLeft;board.replaceChildren();
for(const i of visibleStages()){const col=el('section','column');col.dataset.stage=i;col.setAttribute('aria-label',viewStageName(i));const header=el('header','col-head');const num=el('span','stage-no',i===UNSORTED?'↓':i===BACKLOG?'—':i===DONE?'✓':String(view==='todo'?todoStages.indexOf(i)-1:view==='portfolio'?portfolioStages.indexOf(i):i+1).padStart(2,'0'));const title=el('h2','col-title',viewStageName(i));const inCol=visible.filter(p=>stageOf(p)===i).sort((a,b)=>Number(held(a))-Number(held(b)));const emptyCol=!inCol.length;if(!emptyCol)openEmpty[view].delete(i);const compact=view!=='todo'&&emptyCol&&!openEmpty[view].has(i);col.classList.toggle('column-compact',compact);
if(emptyCol&&view!=='todo'){const badge=el('button','stage-no stage-trigger',num.textContent);badge.type='button';badge.setAttribute('aria-label',(compact?'Expand ':'Collapse ')+title.textContent);badge.setAttribute('aria-expanded',String(!compact));badge.title=title.textContent;badge.onclick=()=>{compact?openEmpty[view].add(i):openEmpty[view].delete(i);render();$('board').querySelector('[data-stage="'+i+'"] .stage-trigger')?.focus({preventScroll:true})};header.append(badge)}else header.append(num);header.append(title,el('span','col-count',String(inCol.length)));const cards=el('div','cards');
for(const p of inCol){if(isNoteCard(p)){const card=el('button','project standalone-note');card.type='button';card.dataset.project=p.id;card.setAttribute('aria-label','Edit note: '+projectNotes(p)[0].text.slice(0,80));const label=el('span','standalone-label');label.append(icon('edit'),document.createTextNode('Note'));card.append(label,el('span','standalone-text',projectNotes(p).map(n=>n.text).join('\n\n')));card.onclick=()=>openStandaloneNote(p);cards.append(card);continue}const card=el('article','project'+(held(p)?' on-hold':''));card.draggable=!matchMedia('(hover: none) and (pointer: coarse)').matches;card.dataset.project=p.id;card.onclick=e=>{if(!e.target.closest('button,select,a,input,label,textarea')&&!dragging&&Date.now()>suppressClickUntil)openProject(p.id)};card.ondragstart=e=>{if(e.target.closest('select')){e.preventDefault();return}dragging=p.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',p.id);card.classList.add('dragging')};card.ondragend=()=>{suppressClickUntil=Date.now()+250;dragging=null;document.querySelectorAll('.dragover,.dragging').forEach(n=>n.classList.remove('dragover','dragging'))};const title=el('button','open-project',p.name);title.type='button';title.onclick=e=>{if(e.detail===0||(!dragging&&Date.now()>suppressClickUntil))openProject(p.id)};card.append(title);if(p.description)card.append(el('div','project-desc',p.description));const progress=el('div','progress'),bar=el('span');bar.style.width=(checkedCount(p)/Math.max(1,taskTotal(p))*100)+'%';progress.append(bar);const meta=el('div','card-meta');const status=el('span','',checkedCount(p)+'/'+taskTotal(p)+' tasks');const select=el('select','mini-move');select.setAttribute('aria-label','Move '+p.name);const placeholder=el('option','','Move…');placeholder.value='';select.append(placeholder);for(const j of visibleStages()){const opt=el('option','',view==='todo'?todoNames[j]:view==='portfolio'?portfolioNames[j]:j===BACKLOG?'Backlog':j===DONE?'Complete':stages[j].title);opt.value=j;opt.disabled=j===stageOf(p);select.append(opt)}select.onchange=()=>{const v=select.value;select.value='';if(v!=='')move(p.id,Number(v))};select.onpointerdown=e=>e.stopPropagation();select.onclick=e=>e.stopPropagation();select.ondragstart=e=>{e.preventDefault();e.stopPropagation()};meta.append(status,select);if(held(p))meta.insertBefore(el('span','hold-tag','On hold'),select);if(p.sample){const tag=el('span','demo-tag','Sample');meta.insertBefore(tag,select)}card.append(progress,meta);cards.append(card)}
if(!inCol.length)cards.append(el('div','drop-hint',view==='todo'?'No tasks':'No projects'));col.ondragover=e=>{if(dragging){e.preventDefault();e.dataTransfer.dropEffect='move';col.classList.add('dragover')}};col.ondragleave=e=>{if(!col.contains(e.relatedTarget))col.classList.remove('dragover')};col.ondrop=e=>{e.preventDefault();col.classList.remove('dragover');if(dragging){const id=dragging;dragging=null;suppressClickUntil=Date.now()+250;move(id,i)}};const add=el('button','add-col');add.type='button';add.append(icon('plus'),document.createTextNode(view==='todo'?'Add task':'Add project'));add.onclick=()=>openEntry(null,i===DONE?BACKLOG:i);col.append(header);if(i===DONE){const toggle=el('button','complete-toggle'),label=el('span'),chev=icon('chevron');toggle.type='button';cards.id='completed-'+view;toggle.setAttribute('aria-controls',cards.id);toggle.append(label,chev);const update=()=>{const open=completedOpen[view];toggle.setAttribute('aria-expanded',String(open));label.textContent=open?'Hide completed':'Show completed';cards.hidden=!open};update();toggle.onclick=()=>{completedOpen[view]=!completedOpen[view];update()};col.append(toggle,cards)}else col.append(cards,add);board.append(col)}
board.scrollLeft=left;$('historyButton').disabled=!state.history.length;updateStatus();if(selected&&$('projectDialog').open)renderProject()}
function aiMark(){const marker=el('span','ai-spark','✦');marker.title='Recommended AI opportunity';marker.setAttribute('aria-label','Recommended AI opportunity');marker.setAttribute('role','img');return marker}
function aiGuidance(g){const box=el('div','ai-guidance');for(const [label,value] of [['When',g.when],['How',g.how],['Why',g.why]]){const line=el('div','ai-line');line.append(el('span','ai-label',label),el('span','ai-detail',value));box.append(line)}return box}
function workflowLink(url,title){const link=el('a','workflow-link',title+' ↗');link.href=url;link.target='_blank';link.rel='noopener noreferrer';link.onclick=e=>e.stopPropagation();return link}
let taskTarget=null;
const portfolioGroupName={0:'Plan',8:'Build',9:'Review'};
function appendSectionTask(p,section,text,id){
 if(isPortfolio(p))return {...p,items:[...p.items,{stage:section,text}]};
 if(isCustom(p))return {...p,customItems:[...p.customItems,{group:section,text}]};
 return {...p,extraTasks:[...extras(p),{id,stage:section,text,done:false}]};
}
function phaseChevron(){const c=icon('chevron');c.classList.add('chev');return c}
function phaseAdd(p,section,label,details){
 const button=el('button','phase-add');button.type='button';button.append(icon('plus'));button.setAttribute('aria-label','Add task to '+label);button.title='Add task to '+label;
 button.onclick=e=>{e.preventDefault();e.stopPropagation();taskTarget={id:p.id,section,details};$('taskContext').textContent=label;$('taskText').value='';$('taskError').hidden=true;$('taskDialog').showModal();$('taskText').focus()};return button;
}
$('cancelTask').onclick=()=>$('taskDialog').close();$('taskDialog').onclose=()=>{taskTarget=null;$('taskText').value=''};
$('taskForm').onsubmit=async e=>{e.preventDefault();const target=taskTarget,text=$('taskText').value.trim();if(!target||!text||busy)return;
 const p=state?.entries.find(x=>x.id===target.id);if(!p)return;
 const next=appendSectionTask(p,target.section,text,crypto.randomUUID());if(!validProject(next)){$('taskError').textContent='This checklist has reached its task limit.';$('taskError').hidden=false;return}
 if(!isPortfolio(p)&&!isCustom(p))expanded.add(target.section);
 if(target.details.isConnected)target.details.open=true;
 // Reopen the correct section even if a cloud refresh replaced the details element.
 for(const d of $('checklists').querySelectorAll('details'))if(d.dataset.section===String(target.section))d.open=true;
 $('saveTask').disabled=true;try{const ok=await change(p.id,x=>appendSectionTask(x,target.section,text,crypto.randomUUID()),'Task added');if(ok)$('taskDialog').close();else{$('taskError').textContent='Could not save yet. Your text is still here; try again.';$('taskError').hidden=false}}finally{$('saveTask').disabled=false}
};
let notesProject=null;
function resetNoteEditor(){ $('noteForm').hidden=true;$('noteText').value='';$('saveNote').disabled=false;$('addProjectNote').hidden=false; }
function clearProjectNotes(){notesProject=null;resetNoteEditor();$('projectNotesList').replaceChildren()}
function renderProjectNotes(p){
 if(notesProject!==p.id){resetNoteEditor();notesProject=p.id}
 const list=$('projectNotesList');list.replaceChildren();
 for(const n of projectNotes(p)){
  const row=el('div','project-note-row'),body=el('p','project-note-text',n.text),remove=el('button','note-remove');remove.type='button';remove.setAttribute('aria-label','Remove note');remove.title='Remove note';remove.append(icon('trash'));
  remove.onclick=async()=>{remove.disabled=true;if(!await change(p.id,x=>removeNote(x,n.id),'Note removed')){remove.disabled=false;toast('Could not remove note. Try again.')}};
  row.append(body,remove);list.append(row)
 }
}
$('addProjectNote').onclick=()=>{$('addProjectNote').hidden=true;$('noteForm').hidden=false;$('noteText').focus()};
$('cancelNote').onclick=()=>{resetNoteEditor();$('addProjectNote').focus()};
$('noteForm').onsubmit=async e=>{
 e.preventDefault();const id=selected,body=$('noteText').value.trim();if(!id||!body||busy)return;
 $('saveNote').disabled=true;
 if(await change(id,p=>addNote(p,{id:crypto.randomUUID(),text:body}),'Note added')){
  if(selected===id&&notesProject===id)resetNoteEditor()
 }else if(selected===id&&notesProject===id){$('saveNote').disabled=false;toast('Could not save note. Try again.')}
};
function renderProject(){const raw=state?.entries.find(x=>x.id===selected),p=raw?upgradeWorkflow(raw):null;if(!p){$('projectDialog').close();return}renderProjectNotes(p);if(isCustom(p)){renderCustomProject(p);return}if(isPortfolio(p)){renderPortfolioProject(p);return}if(lastSelectedStage!==stageOf(p)){if(lastSelectedStage!==null&&p.stage<DONE)expanded.add(p.stage);lastSelectedStage=stageOf(p)}
$('projectTitle').textContent=p.name;$('projectSubtitle').textContent=p.description||'Product lifecycle checklist';$('projectMove').value=String(stageOf(p));$('autoAdvance').checked=p.auto;$('projectProgress').textContent=checkedCount(p)+' of '+taskTotal(p)+' responsibilities';$('projectStages').textContent=held(p)?'On hold':completedStages(p)+' of '+DONE+' stages';$('projectBar').style.width=(checkedCount(p)/Math.max(1,taskTotal(p))*100)+'%';const list=$('checklists');list.replaceChildren();stages.forEach((s,i)=>{const complete=countStage(p,i)===stageTotal(p,i);const d=el('details','phase'+(stageOf(p)===i?' phase-current':'')+(complete?' phase-complete':''));d.dataset.section=String(i);d.open=expanded.has(i);d.ontoggle=()=>{if(d.isConnected){if(d.open)expanded.add(i);else expanded.delete(i)}};const summary=el('summary');summary.append(el('span','stage-no',complete?'✓':String(i+1).padStart(2,'0')),el('h3','',stageName(i)),phaseAdd(p,i,stageName(i),d),el('span','step-count',countStage(p,i)+'/'+stageTotal(p,i)));if(s.rows.some(row=>row.ai)){const marker=aiMark();marker.classList.add('ai-phase-marker');summary.insertBefore(marker,summary.querySelector('.phase-add'))}const chev=icon('chevron');chev.classList.add('chev');summary.append(chev);d.append(summary);const body=el('div','phase-body');s.rows.forEach((row,j)=>{if(workflowRows[i]&&j===0){const group=el('div','workflow-group');group.append(el('h4','',workflowGroupTitles[i]));if(i===0)group.append(el('p','','Answer these questions before starting other work.'));else if(i===7){const approach=p.workflowApproachLink||workflowApproachLink;if(approach)group.append(workflowLink(approach,'Quick AI Iteractions Approach'))}body.append(group)}if(workflowRows[i]&&j===workflowRows[i].length){const group=el('div','workflow-group raci-group');group.append(el('h4','','RACI responsibilities'));body.append(group)}const checked=hasTask(p,taskKey(i,j)),label=el('label','role-row'+(checked?' done':''));const check=el('input');check.type='checkbox';check.checked=checked;check.setAttribute('aria-label',(row.title||row.role)+': '+row.sentence);check.onchange=async()=>{check.disabled=true;const ok=await change(p.id,x=>toggleTask(x,i,j,check.checked),'Checklist updated');if(!ok){check.checked=!check.checked;check.disabled=false}};const main=el('div','role-main'),head=el('div','role-title');head.append(el('span','',row.title||row.role));if(row.ai)head.append(aiMark());for(const b of row.badges){const kind=b.toLowerCase().split(/\s|·/)[0];head.append(el('span','badge '+kind,b))}main.append(head,el('div','role-text',row.sentence));if(row.ai)main.append(aiGuidance(row.ai));const source=row.linkLabel&&(row.workflowKey!=='opening-questions'||p.workflowApproachLink||workflowApproachLink)&&(p.workflowLinks?.[row.workflowKey]||workflowLinks[row.workflowKey]);if(source)main.append(workflowLink(source,row.linkLabel));label.append(check,main);body.append(label)});for(const t of stageExtras(p,i)){const label=el('label','role-row portfolio-check-item'+(t.done?' done':'')),check=el('input');check.type='checkbox';check.checked=t.done;check.onchange=async()=>{check.disabled=true;if(!await change(p.id,x=>toggleExtra(x,i,t.id,check.checked),'Checklist updated')){check.checked=!check.checked;check.disabled=false}};label.append(check,el('span','role-main',t.text));body.append(label)}const actions=el('div','phase-actions'),all=el('button','btn',complete?'Uncheck stage':'Complete stage');all.type='button';all.onclick=()=>change(p.id,x=>{const next={...setTasks(x,s.rows.map((_,j)=>taskKey(i,j)),!complete),extraTasks:extras(x).map(t=>t.stage===i?{...t,done:!complete}:t)};return complete?next:advance(next,i)},complete?'Stage reopened':'Stage complete');actions.append(all);body.append(actions);d.append(body);list.append(d)})}
function openProject(id){const p=state.entries.find(x=>x.id===id);if(!p)return;if(isNoteCard(p)){openStandaloneNote(p);return}$('checklists').replaceChildren();selected=id;lastSelectedStage=stageOf(p);expanded=new Set([stageOf(p)===DONE?DONE-1:stageOf(p)===BACKLOG?0:p.stage]);renderProject();$('projectDialog').showModal();$('projectDialog').scrollTop=0}
const rail=$('projectDialog');let scrimDown=false;const outsideRail=e=>{const r=rail.getBoundingClientRect();return e.target===rail&&(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)};rail.addEventListener('pointerdown',e=>{scrimDown=outsideRail(e)});rail.addEventListener('pointercancel',()=>{scrimDown=false});rail.addEventListener('click',e=>{if(scrimDown&&outsideRail(e))rail.close();scrimDown=false});
$('projectDialog').addEventListener('close',()=>{selected=null;lastSelectedStage=null;expanded.clear();clearProjectNotes()});$('closeProject').onclick=()=>$('projectDialog').close();$('projectMove').onchange=()=>view==='todo'?moveTodo([selected],$('projectMove').value):move(selected,Number($('projectMove').value));$('autoAdvance').onchange=()=>change(selected,p=>({...p,auto:$('autoAdvance').checked}),'Auto-advance updated');
let standaloneTarget=null,standaloneView=null;
function makeStandaloneNote(id,noteId,body,workspace){
 // Retain the legacy project shape so older clients can still read the shared vault.
 return {id,name:'Note',description:'',stage:0,backlog:true,checked:[],auto:false,sample:false,blocked:false,noteCard:true,notes:[{id:noteId,text:body}],...(workspace==='portfolio'?{portfolio:true,items:[{stage:0,text:'Standalone note'}]}:workspace==='todo'?{todo:true}:{})}
}
function openStandaloneNote(p=null){
 standaloneTarget=p?.id||null;standaloneView=view;$('standaloneTitle').textContent=p?'Edit note':'Add note';
 $('standaloneText').value=p?projectNotes(p)[0].text:'';$('deleteStandalone').hidden=!p;$('standaloneError').hidden=true;
 $('standaloneDialog').showModal();$('standaloneText').focus();
}
$('addNoteButton').onclick=()=>openStandaloneNote();
$('cancelStandalone').onclick=()=>$('standaloneDialog').close();
$('standaloneDialog').addEventListener('close',()=>{standaloneTarget=null;standaloneView=null;$('standaloneText').value=''});
$('standaloneForm').onsubmit=async e=>{
 e.preventDefault();const body=$('standaloneText').value.trim(),id=standaloneTarget,workspace=standaloneView;if(!state||!body||busy)return;
 $('saveStandalone').disabled=true;$('standaloneError').hidden=true;
 try{const ok=id?await change(id,p=>({...p,notes:projectNotes(p).map((n,i)=>i===0?{...n,text:body}:n)}),'Note updated'):await commit([...state.entries,makeStandaloneNote(crypto.randomUUID(),crypto.randomUUID(),body,workspace)],'Note added');
 if(ok){$('standaloneDialog').close();if(!id){$('filter').value=view==='todo'?'active':'all';$('search').value='';render();scrollToStage(view==='todo'?'unsorted':BACKLOG)}}else{$('standaloneError').textContent='Could not save note. Your text is still here.';$('standaloneError').hidden=false}
 }finally{$('saveStandalone').disabled=false}
};
$('deleteStandalone').onclick=async()=>{const id=standaloneTarget;if(!id||!state||busy||!confirm('Delete this note?'))return;if(await commit(state.entries.filter(p=>!(p.id===id&&isNoteCard(p))),'Note deleted'))$('standaloneDialog').close()};
function openEntry(p=null,stage=BACKLOG,templateCadence=null){editing=p?.id||null;templateEditing=templateCadence||p?.todoTemplate?.cadence||null;$('templateTiming').hidden=templateEditing!=='yearly';$('templateMonth').value=String(p?.todoTemplate?.month||0);$('templateWeek').value=String(p?.todoTemplate?.week||0);$('templateWeek').disabled=$('templateMonth').value==='0';$('entryTitle').textContent=(p?'Edit ':'Add ')+(templateEditing?templateEditing+' template task':view==='todo'?'task':'project');$('todoFields').hidden=view!=='todo';$('todoChecklist').value=isTodo(p)&&isCustom(p)?p.customItems.map(t=>t.text).join('\n'):'';$('name').value=p?.name||'';$('description').value=p?.description||'';if(view==='todo')prepareEntryNotes(p);options($('stage'));$('stage').value=view==='todo'?(p?slotFor(p):validSlot(stage)?stage:'today'):String(p?stageOf(p):stage);$('portfolioFields').hidden=view!=='portfolio';$('portfolioChecklist').value=isPortfolio(p)?p.items.map(t=>({0:'Plan',8:'Build',9:'Review'}[t.stage]+': '+t.text)).join('\n'):'';$('portfolioBlocked').checked=!!p?.blocked;const creationOnly=view==='todo'&&(!!p||!!templateEditing);$('portfolioBlocked').closest('label').hidden=creationOnly;$('stageLabel').hidden=creationOnly;$('stage').hidden=creationOnly;$('saveEntry').textContent=templateEditing?'Save template task':view==='todo'?'Save task':'Save project';$('entryDialog').showModal();$('name').focus()}
$('addButton').onclick=()=>openEntry();$('editProject').onclick=()=>openEntry(state.entries.find(p=>p.id===selected));$('cancelEntry').onclick=()=>$('entryDialog').close();$('entryForm').onsubmit=async e=>{e.preventDefault();if(templateEditing){await saveTemplateTask();return}const name=$('name').value.trim(),description=$('description').value.trim(),stage=view==='todo'?$('stage').value:Number($('stage').value);if(!name||busy||view==='todo'&&!validSlot(stage))return;let id=editing;const wasEditingTodo=view==='todo'&&!!id;let ok;if(view==='todo'){
const lines=$('todoChecklist').value.split('\n').map(t=>t.trim()).filter(Boolean);
if(lines.length>250){toast('Use up to 250 checklist items.');return}
const customItems=lines.map(text=>({group:'Checklist',text})),blocked=$('portfolioBlocked').checked;
const editedNotes=normalizedNoteHtml(entryNotesEditor?.innerHTML||'');if(editedNotes.length>60000){toast('Notes are too long.');return}const notesChanged=editedNotes!==entryNotesInitial;const noteFields=notesChanged?{description:'',todoNotesHtml:editedNotes}:{};
if(id){ok=await change(id,p=>({...p,name,description,...noteFields,customItems,customChecked:remapChecks(p,customItems)}),'Task updated')}
else{id=crypto.randomUUID();ok=await commit([...state.entries,{...assignTodoSlot({stage:0,todo:true},stage),id,name,description:'',todoNotesHtml:editedNotes,todo:true,todoOrder:nextOrder(stage),customItems,customChecked:[],blocked,checked:[],auto:false,sample:false}],'Task added')}
}else if(view==='portfolio'){const items=$('portfolioChecklist').value.split('\n').map(t=>t.trim()).filter(Boolean).map(t=>{const m=t.match(/^(Plan|Build|Review):\s*(.+)$/i);return {stage:m?({plan:0,build:8,review:9}[m[1].toLowerCase()]):8,text:m?m[2]:t}});if(!items.length)items.push({stage:8,text:name});if(items.length>legacyTotal){toast('Use up to '+legacyTotal+' steps.');return}const blocked=$('portfolioBlocked').checked;if(id){ok=await change(id,p=>({...assignStage(p,stage),name,description,items,blocked,checked:items.flatMap((t,i)=>p.items.some((old,j)=>old.text===t.text&&old.stage===t.stage&&p.checked.includes(keys[j]))?[keys[i]]:[])}),'Project updated')}else{id=crypto.randomUUID();ok=await commit([...state.entries,{...assignStage({stage:0},stage),id,name,description,items,blocked,portfolio:true,checked:[],auto:true,sample:false}],'Project added')}}else if(id){ok=await change(id,p=>({...assignStage(p,stage),name,description,blocked:$('portfolioBlocked').checked}),'Project updated')}else{id=crypto.randomUUID();const p={...assignStage({stage:0},stage),id,name,description,checked:[],workflowChecks:[],workflowVersion:2,workflowDetailChecks:[],workflowDetailVersion:3,deliveryChecks:[],deliveryWorkflowVersion:1,auto:true,sample:false,blocked:$('portfolioBlocked').checked};ok=await commit([...state.entries,p],'Project added')}if(ok){$('entryDialog').close();if(wasEditingTodo){richDrafts.delete(id);noteEditorOpen.delete(id);renderTodo();return}if(!selected){$('filter').value=view==='todo'?'active':'all';$('search').value='';if(view==='todo'){revealSlot(stage);setExpanded('task:'+id,true)}render();scrollToStage(stage);if(view!=='todo')openProject(id)}}};
$('deleteProject').onclick=async()=>{const p=state.entries.find(t=>t.id===selected);if(p&&confirm('Delete “'+p.name+'”? You can restore it from recovery history.')&&await commit(state.entries.filter(x=>x.id!==p.id),'Project deleted'))$('projectDialog').close()};
$('search').oninput=()=>{todoSelected.clear();render()};$('filter').onchange=()=>{todoSelected.clear();render()};$('jump').onchange=()=>{if($('jump').value!=='')scrollToStage(view==='todo'?$('jump').value:Number($('jump').value));$('jump').value=''};
$('backupButton').onclick=()=>$('backupDialog').showModal();$('closeBackup').onclick=()=>$('backupDialog').close();$('closeHistory').onclick=()=>$('historyDialog').close();$('lockButton').onclick=()=>SharedVault.lock();
$('historyButton').onclick=()=>{$('backupDialog').close();$('historyList').replaceChildren();state.history.forEach(h=>{const b=el('button','btn',new Date(h.date).toLocaleString()+' · '+h.entries.length+' projects');b.onclick=async()=>{if(confirm('Restore this board version? Current projects will remain in recovery history.')&&await commit(clone(h.entries),'Board restored'))$('historyDialog').close()};$('historyList').append(b)});$('historyDialog').showModal()};
$('exportButton').onclick=async()=>{if(!state||!vaultKey)return;try{const raw=await SharedVault.seal(state,vaultKey,salt,'kanban'),url=URL.createObjectURL(new Blob([raw],{type:'application/json'})),a=el('a');a.href=url;a.download='kanban-encrypted-'+new Date().toISOString().slice(0,10)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}catch{toast('Unable to export backup')}};
function importFile(){const b=el('button','btn','Restore encrypted backup file');b.onclick=()=>$('backupInput').click();$('backupDialog').querySelector('.settings-list').append(b);$('backupInput').onchange=async e=>{const file=e.target.files[0];e.target.value='';if(!file||!vaultKey)return;try{const data=await SharedVault.unseal(await file.text(),vaultKey,'kanban');if(!validState(data))throw Error('Invalid backup');if(confirm('Restore this backup? Your current board will be kept in recovery history.')&&await commit(data.entries,'Backup restored'))$('backupDialog').close()}catch{toast('Could not unlock this backup with your shared passphrase')}}}
function lockView(){todoSelectionSlot=null;todoSelected.clear();richDrafts.clear();subtaskDrafts.clear();editSubDrafts.clear();noteEditorOpen.clear();workflowLinks={};workflowApproachLink='';configFetched=false;importComplete=false;state=null;vaultKey=null;salt=null;selected=null;$('board').replaceChildren();$('checklists').replaceChildren();clearProjectNotes();$('standaloneText').value='';document.querySelectorAll('dialog[open]').forEach(d=>d.close());$('unlockForm').reset()}
function portfolioToggle(p,j,checked){const set=new Set(p.checked);checked?set.add(keys[j]):set.delete(keys[j]);const next={...p,checked:[...set]};return checked?advancePortfolio(next,p.items[j].stage):next}
function customToggle(p,j,checked){const set=new Set(p.customChecked);checked?set.add(j):set.delete(j);const next={...p,customChecked:[...set].sort((a,b)=>a-b)};if(isTodo(p))return next;return p.auto&&!held(p)&&set.size===p.customItems.length?assignStage(next,DONE):next}
function renderCustomProject(p){
  $('projectTitle').textContent=p.name;$('projectSubtitle').textContent=p.description||(isTodo(p)?'Task checklist':'Custom project checklist');$('projectMove').value=isTodo(p)?slotFor(p):String(stageOf(p));$('autoAdvance').checked=p.auto;
  $('projectProgress').textContent=checkedCount(p)+' of '+taskTotal(p)+' tasks';$('projectStages').textContent=held(p)?'On hold':isTodo(p)?(stageOf(p)===DONE?'Complete · ':'')+slotLabel(slotFor(p)):'Custom checklist';$('projectBar').style.width=(checkedCount(p)/Math.max(1,taskTotal(p))*100)+'%';
  const list=$('checklists');const openGroups=new Set([...list.querySelectorAll('details[data-custom-group][open]')].map(n=>n.dataset.customGroup));const hadGroups=!!list.querySelector('details[data-custom-group]');list.replaceChildren();
  const groups=[...new Set(p.customItems.map(t=>t.group))];
  groups.forEach((group,i)=>{const items=p.customItems.map((t,j)=>({...t,j})).filter(t=>t.group===group);const done=items.filter(t=>p.customChecked.includes(t.j)).length;const d=el('details','phase'+(done===items.length?' phase-complete':''));d.dataset.customGroup=group;d.dataset.section=group;d.open=!hadGroups||openGroups.has(group);const summary=el('summary'),chev=icon('chevron');chev.classList.add('chev');summary.append(el('span','stage-no',done===items.length?'✓':String(i+1).padStart(2,'0')),el('h3','',group),phaseAdd(p,group,group,d),el('span','step-count',done+'/'+items.length),chev);d.append(summary);const body=el('div','phase-body');for(const t of items){const checked=p.customChecked.includes(t.j),label=el('label','role-row portfolio-check-item'+(checked?' done':'')),check=el('input');check.type='checkbox';check.checked=checked;check.onchange=async()=>{check.disabled=true;if(!await change(p.id,x=>customToggle(x,t.j,check.checked),'Checklist updated')){check.checked=!check.checked;check.disabled=false}};label.append(check,el('span','role-main',t.text));body.append(label)}d.append(body);list.append(d)})
}
function renderPortfolioProject(p){$('projectTitle').textContent=p.name;$('projectSubtitle').textContent=p.description||'Portfolio project checklist';$('projectMove').value=String(stageOf(p));$('autoAdvance').checked=p.auto;$('projectProgress').textContent=p.checked.length+' of '+p.items.length+' steps';$('projectStages').textContent=p.blocked?'On hold':portfolioNames[stageOf(p)];$('projectBar').style.width=(p.checked.length/p.items.length*100)+'%';const list=$('checklists'),openGroups=new Set([...list.querySelectorAll('details[data-section][open]')].map(d=>d.dataset.section)),hadGroups=!!list.querySelector('details[data-section]');list.replaceChildren();for(const s of [0,8,9]){const items=p.items.map((t,j)=>({...t,j})).filter(t=>t.stage===s);const done=items.filter(t=>p.checked.includes(keys[t.j])).length;const d=el('details','phase'+(stageOf(p)===s?' phase-current':'')+(items.length&&done===items.length?' phase-complete':''));d.dataset.section=String(s);d.open=!hadGroups||openGroups.has(String(s));const summary=el('summary');summary.append(el('span','stage-no',items.length&&done===items.length?'✓':String(portfolioStages.indexOf(s)).padStart(2,'0')),el('h3','',portfolioGroupName[s]),phaseAdd(p,s,portfolioGroupName[s],d),el('span','step-count',done+'/'+items.length),phaseChevron());d.append(summary);const body=el('div','phase-body');for(const t of items){const checked=p.checked.includes(keys[t.j]);const label=el('label','role-row portfolio-check-item'+(checked?' done':'')),check=el('input');check.type='checkbox';check.checked=checked;check.onchange=async()=>{check.disabled=true;if(!await change(p.id,x=>portfolioToggle(x,t.j,check.checked),'Checklist updated')){check.checked=!check.checked;check.disabled=false}};label.append(check,el('span','role-main',t.text));body.append(label)}d.append(body);list.append(d)}}
function setView(next){if(view!==next){todoSelected.clear();todoSelectionSlot=null}view=next;const port=view==='portfolio',todo=view==='todo';
for(const workspace of workspaces){const tab=$(workspace+'Tab');tab.setAttribute('aria-selected',String(workspace===view));tab.tabIndex=workspace===view?0:-1}
$('board').setAttribute('aria-labelledby',view+'Tab');$('board').classList.toggle('portfolio-board',port);$('board').classList.toggle('todo-board',todo);
$('boardHeading').textContent=todo?'To do list':'Projects';$('boardDescription').textContent=todo?'Plan your day, week, and the years ahead.':'Manage your product lifecycle from kickoff to post-launch.';
$('addButtonLabel').textContent=todo?'Add task':'Add project';$('entryNameLabel').textContent=todo?'Task name':'Project name';$('name').placeholder=todo?'e.g. Review next steps':'e.g. Account overview';$('name').maxLength=todo?250:100;$('description').placeholder=todo?'Add notes…':'Project context';$('descriptionLabel').textContent=todo?'Notes (optional)':'Description (optional)';const form=$('entryForm'),before=todo?$('entryActions'):$('todoFields');form.insertBefore($('descriptionLabel'),before);form.insertBefore($('description'),before);$('description').hidden=todo;$('entryRichNotes').hidden=!todo;$('descriptionLabel').htmlFor=todo?'entryNotesEditor':'description';if(todo)form.insertBefore($('entryRichNotes'),before);$('saveEntry').textContent=todo?'Save task':'Save project';$('stageLabel').textContent=todo?'Projected Start':'Starting stage';$('autoAdvanceLabel').textContent=todo?'Auto-complete':'Auto-advance';
$('deleteProjectLabel').textContent=todo?'Delete task':'Delete project';$('search').placeholder=todo?'Search tasks':'Search projects';$('search').setAttribute('aria-label',$('search').placeholder);$('filter').setAttribute('aria-label',todo?'Filter tasks':'Filter projects');$('filter').querySelector('[value="all"]').textContent=todo?'All tasks':'All projects';
$('boardHint').textContent=todo?'Drag cards or use Move. Expand a month to plan by week.':matchMedia('(hover: none) and (pointer: coarse)').matches?'Swipe between stages. Use Move to change a project’s stage.':port?'Drag projects between stages, or use Move. Open a project to complete its checklist.':'Drag projects between stages, or use the Move menu. Open a project to complete its RACI checklist.';
$('filter').value=todo?'active':'all';$('filter').querySelector('[value="active"]').textContent=todo?'Open tasks':'In progress';$('addYearButton').hidden=!todo;$('jumpControl').hidden=todo;$('filter').querySelector('[value="sample"]').hidden=port||todo;$('search').value='';for(const id of ['stage','projectMove'])options($(id));options($('jump'),true);render();$('board').scrollLeft=0;maybeImport()}
for(const workspace of workspaces){const tab=$(workspace+'Tab');tab.onclick=()=>setView(workspace);tab.onkeydown=e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();const index=workspaces.indexOf(view),next=e.key==='Home'?workspaces[0]:e.key==='End'?workspaces[workspaces.length-1]:workspaces[(index+(e.key==='ArrowLeft'?-1:1)+workspaces.length)%workspaces.length];setView(next);$(next+'Tab').focus()}}}
let importing=false,importComplete=false,upgrading=false;
let configFetched=false;
async function maybeUpgrade(){if(upgrading||busy||!state||SharedVault.status()!=='Synced across devices')return;upgrading=true;try{const cleaned=removeOriginalSamples(state.entries);if(cleaned.length!==state.entries.length){await commit(cleaned,'Original sample cards removed');return}if(!configFetched){const rows=await SharedVault.portfolioQueue();const config=rows.find(r=>r.batch===CONFIG_BATCH)?.payload?.[0];if(validWorkflowLinks(config?.links)&&Object.keys(config.links).length===2&&isFigmaLink(config.approach)){workflowLinks=config.links;workflowApproachLink=config.approach;configFetched=true}}if(!state||busy)return;const next=state.entries.map(p=>repairBacklog(upgradeWorkflow(p),state.history));if(next.some((p,i)=>p!==state.entries[i]))await commit(next,'Project workflow updated');else render()}catch(e){console.warn('Workflow configuration pending',e.message)}finally{upgrading=false}}
const EMPOWER_BATCH='kanban-empower-import-v1',PORTFOLIO_BATCH='kanban-portfolio-reconcile-v1';
const normalizeName=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function reconcileImports(entries,history,rows){
 const next=[...entries];let changed=0,portfolioFound=0,portfolioRemoved=0,portfolioExpected=0,daylistAdded=0;const pending=[];
 for(const row of rows){if(!validEntries(row.payload))throw Error('Invalid imported checklist');
  if(row.batch==='kanban-recurring-template-v1'){if(!row.payload.every(isTemplate))throw Error('Invalid template import');const known=new Set([...next,...history.flatMap(h=>h.entries)].map(p=>p.id));for(const t of row.payload){if(!known.has(t.id)){next.push(t);changed++;known.add(t.id)}}const bootstrap=applyExistingPeriods(next,history,row.payload.map(p=>p.id));if(bootstrap.changed){next.splice(0,next.length,...bootstrap.next);changed+=bootstrap.changed}continue}
  if(row.batch.startsWith('daylist-todo:')){
   if(row.payload.some(p=>!isTodo(p)||stageOf(p)!==UNSORTED||!p.id.startsWith('daylist-')))throw Error('Invalid Daylist import');
   for(const p of row.payload){if(next.some(x=>x.id===p.id)||history.some(h=>h.entries.some(x=>x.id===p.id)))continue;if(next.length>=MAX_BOARD_ENTRIES){pending.push(row.batch);break}next.push({...p,customItems:p.customItems?.length===1&&p.customItems[0].text==='Complete task'&&!p.customChecked.length?[]:p.customItems,auto:false});changed++;daylistAdded++}
   continue;
  }
  for(const incoming of row.payload){const empower=row.batch===EMPOWER_BATCH;if(isTodo(incoming)||isPortfolio(incoming)===empower)throw Error('Invalid imported workspace');
   const {importAliases,...p}=incoming;const names=new Set([p.name,...(Array.isArray(importAliases)?importAliases.filter(x=>typeof x==='string'):[])].map(normalizeName));
   const match=x=>!isNoteCard(x)&&workspaceOf(x)===workspaceOf(p)&&(x.id===p.id||(p.sourceUrl&&x.sourceUrl===p.sourceUrl)||names.has(normalizeName(x.name)));
   const index=next.findIndex(match);const audit=row.batch===PORTFOLIO_BATCH;if(audit)portfolioExpected++;
   if(index>=0){if(audit)portfolioFound++;if(empower&&!isCustom(p)&&!isCustom(next[index])){let existing=next[index];const target=stageOf(p);if(target===DONE){existing=assignStage({...existing,checked:[...keys],workflowVersion:2,workflowChecks:[...workflowKeys],workflowDetailVersion:3,workflowDetailChecks:[...detailKeys],deliveryChecks:[...deliveryKeys],deliveryWorkflowVersion:1},DONE)}else if(target===BACKLOG)existing=assignStage(existing,BACKLOG);
     if(!existing.sourceUrl&&p.sourceUrl)existing={...existing,sourceUrl:p.sourceUrl};if(JSON.stringify(existing)!==JSON.stringify(next[index])){next[index]=existing;changed++}}continue}
   if(history.some(h=>h.entries.some(match))){if(audit)portfolioRemoved++;continue}
   next.push(p);changed++;if(audit)portfolioFound++;
  }
 }
 return {next,changed,portfolioFound,portfolioRemoved,portfolioExpected,daylistAdded,pending};
}
async function maybeImport(){if(importing||!state||busy||SharedVault.status()!=='Synced across devices')return;importing=true;try{const rows=(await SharedVault.portfolioQueue()).filter(r=>r.batch!==CONFIG_BATCH);if(!state||busy||SharedVault.status()!=='Synced across devices')return;if(!rows.length){importComplete=true;return}
 const result=reconcileImports(state.entries,state.history,rows);if(result.changed){await commit(result.next,result.daylistAdded?result.daylistAdded+' Daylist task'+(result.daylistAdded===1?'':'s')+' added to Unsorted':rows.some(r=>r.batch==='kanban-recurring-template-v1')?'Recurring templates and scheduled tasks imported':'Figma projects imported');return}
 await SharedVault.ackPortfolio(rows.map(r=>r.batch).filter(b=>!result.pending.includes(b)));importComplete=!result.pending.length;if(result.portfolioExpected)toast('Portfolio: '+result.portfolioFound+'/'+result.portfolioExpected+' Figma cards accounted for'+(result.portfolioRemoved?' · '+result.portfolioRemoved+' previously removed':''));
 }catch(e){console.warn('Figma import pending',e.message)}finally{importing=false}}

function todoOptions(select,mode='destination',current=null){
 select.replaceChildren();const add=(parent,value,label)=>{const opt=el('option','',label);opt.value=value;opt.disabled=value===current;parent.append(opt)};
 if(mode==='move'||mode==='jump')add(select,'',mode==='jump'?'Jump to column':'Move…');
 for(const slot of quickSlots)add(select,slot,quickNames[slot]);
 for(const year of planningYears()){if(mode==='jump'){add(select,yearSlot(year),yearLabel(year));continue}const group=el('optgroup');group.label=yearLabel(year);add(group,yearSlot(year),'Any time this year');for(const [i,month] of planMonths.entries()){add(group,monthSlot(year,i+1),month+' · Any time');for(let w=1;w<=4;w++)add(group,weekSlot(year,i+1,w),month+' · Week '+w)}select.append(group)}
}
function todoComplete(p){return !isNoteCard(p)&&stageOf(p)===DONE}
function todoRank(p,i=0){return Number.isSafeInteger(p.todoOrder)?p.todoOrder:100000+i}
function ranked(entries,slot){return entries.map((p,i)=>({p,i})).filter(x=>isTodo(x.p)&&slotFor(x.p)===slot).sort((a,b)=>todoRank(a.p,a.i)-todoRank(b.p,b.i)||a.i-b.i).map(x=>x.p)}
function nextOrder(slot){return ranked(state?.entries||[],slot).reduce((n,p,i)=>Math.max(n,todoRank(p,i)),0)+1}
function remapChecks(p,items){const used=new Set();return items.flatMap((t,i)=>{const j=p.customItems.findIndex((old,j)=>!used.has(j)&&old.text===t.text);if(j<0)return [];used.add(j);return p.customChecked.includes(j)?[i]:[]})}
function selectionEligible(slot){return quickSlots.includes(slot)||/^[0-9]{4}-[0-9]{2}-w[1-4]$/.test(slot)}
function updateTodoSelection(){const ids=new Set(todoVisible.filter(p=>slotFor(p)===todoSelectionSlot).map(p=>p.id));for(const id of todoSelected)if(!ids.has(id))todoSelected.delete(id)}
function scopedSelection(slot,items){
 if(!selectionEligible(slot)||(!items.length&&todoSelectionSlot!==slot))return null;
 const active=todoSelectionSlot===slot,wrap=el('div','scoped-selection'),label=el('label','select-mode compact-select'),check=el('input');check.type='checkbox';check.checked=active;check.setAttribute('aria-label','Select cards in '+slotLabel(slot));label.append(check,document.createTextNode('Select'));check.onchange=()=>{todoSelected.clear();todoSelectionSlot=check.checked?slot:null;renderTodo()};wrap.append(label);
 if(!active)return wrap;
 const bar=el('div','todo-bulk local-bulk'),allLabel=el('label','select-mode compact-select'),all=el('input');all.type='checkbox';all.checked=items.length>0&&items.every(p=>todoSelected.has(p.id));all.indeterminate=todoSelected.size>0&&!all.checked;all.disabled=!items.length;all.onchange=()=>{todoSelected=all.checked?new Set(items.map(p=>p.id)):new Set();renderTodo()};allLabel.append(all,document.createTextNode('Select all'));const count=el('span','local-selected-count',todoSelected.size+' selected');count.setAttribute('role','status');
 const select=el('select','local-bulk-move');select.setAttribute('aria-label','Move selected cards');todoOptions(select,'move');select.value='';select.disabled=!todoSelected.size;select.onchange=()=>{if(select.value)moveTodo([...todoSelected],select.value)};
 const complete=inlineButton('Complete','btn'),del=inlineButton('Delete','btn danger'),cancel=inlineButton('Cancel','btn');complete.disabled=!items.some(p=>todoSelected.has(p.id)&&!isNoteCard(p)&&!todoComplete(p));complete.onclick=()=>completeTodo([...todoSelected]);del.disabled=!todoSelected.size;del.onclick=()=>deleteTodo([...todoSelected]);cancel.onclick=()=>{todoSelectionSlot=null;todoSelected.clear();renderTodo()};bar.append(allLabel,count,select,complete,del,cancel);wrap.append(bar);return wrap
}
function toggleTodoSelect(id,checked){checked?todoSelected.add(id):todoSelected.delete(id);renderTodo()}
function checkControl(p){const label=el('label','card-select');const input=el('input');input.type='checkbox';input.checked=todoSelected.has(p.id);input.setAttribute('aria-label','Select '+p.name);input.onchange=()=>toggleTodoSelect(p.id,input.checked);label.append(input);return label}
function relocateEntries(entries,ids,slot,target=null,after=false,group=null){
 const chosen=new Set(ids),moving=entries.filter(p=>isTodo(p)&&chosen.has(p.id));if(!moving.length||!validSlot(slot)||target&&chosen.has(target))return entries;
 const ordered=ranked(entries,slot).filter(p=>!chosen.has(p.id));const index=target?ordered.findIndex(p=>p.id===target):-1;
 const moved=moving.map(p=>({...assignTodoSlot(p,slot),...(group!==null?{todoGroup:group}:{})}));ordered.splice(index<0?ordered.length:index+(after?1:0),0,...moved);
 const byId=new Map(ordered.map((p,i)=>[p.id,{...p,todoOrder:i}]));return entries.map(p=>byId.get(p.id)||p)
}
async function moveTodo(ids,slot,target=null,after=false,group=null){if(!validSlot(slot)||!state||busy)return false;const chosen=new Set(ids);const moving=state.entries.filter(p=>isTodo(p)&&chosen.has(p.id));if(!moving.length)return false;
 const next=relocateEntries(state.entries,ids,slot,target,after,group);
 if(next===state.entries)return false;
 const ok=await commit(next,target?'Card reordered':moving.length+' '+(moving.length===1?'card':'cards')+' moved to '+slotLabel(slot));if(ok){todoSelected.clear();renderTodo()}return ok}
function setTodoComplete(p,complete){const slot=slotFor(p);return complete?{...assignStage(p,DONE),todoSlot:slot}:assignTodoSlot({...assignStage(p,0),todoSlot:slot},slot)}
async function completeTodo(ids){if(!state||busy)return;const chosen=new Set(ids);const targets=state.entries.filter(p=>isTodo(p)&&chosen.has(p.id)&&!isNoteCard(p)&&!todoComplete(p));if(!targets.length)return;const targetIds=new Set(targets.map(p=>p.id));if(await commit(state.entries.map(p=>targetIds.has(p.id)?setTodoComplete(p,true):p),targets.length+' '+(targets.length===1?'task':'tasks')+' completed')){todoSelected.clear();renderTodo()}}
async function deleteTodo(ids){if(!state||busy)return;const chosen=new Set(ids),targets=state.entries.filter(p=>isTodo(p)&&chosen.has(p.id));if(!targets.length||!confirm('Delete '+targets.length+' '+(targets.length===1?'card':'cards')+'? You can recover them from board history.'))return;if(await commit(state.entries.filter(p=>!isTodo(p)||!chosen.has(p.id)),targets.length+' deleted')){for(const p of targets){todoSelected.delete(p.id);richDrafts.delete(p.id);subtaskDrafts.delete(p.id)}renderTodo()}}
async function duplicateTodo(p){if(!state||busy)return;const id=crypto.randomUUID(),copy={...clone(p),id,name:(p.name+' (copy)').slice(0,100),todoOrder:nextOrder(slotFor(p))};revealSlot(slotFor(p));setExpanded('task:'+id,true);await commit([...state.entries,copy],'Card duplicated')}
function inlineButton(label,cls='todo-inline-btn'){const b=el('button',cls,label);b.type='button';return b}
function editSubtasks(p,items,checked,message){return change(p.id,x=>({...x,customItems:items,customChecked:checked}),message)}
function shiftSubtask(p,j,direction){const to=j+direction;if(to<0||to>=p.customItems.length)return;const positions=p.customItems.map((_,i)=>i);[positions[j],positions[to]]=[positions[to],positions[j]];return editSubtasks(p,positions.map(i=>p.customItems[i]),positions.flatMap((old,i)=>p.customChecked.includes(old)?[i]:[]),'Subtask reordered')}
function renderSubtasks(p){
 const section=el('div','task-subtasks'),items=p.customItems||[];
 for(const [i,item] of items.entries()){
  const row=el('div','subtask-row'),check=el('input');check.type='checkbox';check.checked=p.customChecked.includes(i);check.setAttribute('aria-label','Complete '+item.text);check.onchange=()=>change(p.id,x=>customToggle(x,i,check.checked),'Subtask updated');row.append(check);
  const label=el('span','subtask-label'+(check.checked?' done':''),item.text);row.append(label);
  const up=inlineButton('↑'),down=inlineButton('↓'),remove=inlineButton('×');up.title='Move subtask up';down.title='Move subtask down';remove.title='Remove subtask';up.disabled=i===0;down.disabled=i===items.length-1;up.onclick=()=>shiftSubtask(p,i,-1);down.onclick=()=>shiftSubtask(p,i,1);remove.onclick=()=>editSubtasks(p,items.filter((_,j)=>j!==i),p.customChecked.filter(j=>j!==i).map(j=>j>i?j-1:j),'Subtask removed');row.append(up,down,remove);section.append(row)
 }
 const add=el('form','subtask-add'),input=el('input');input.placeholder='Add subtask';input.setAttribute('aria-label','New subtask');input.value=subtaskDrafts.get(p.id)||'';input.maxLength=12000;input.oninput=()=>subtaskDrafts.set(p.id,input.value);const button=inlineButton('+');button.type='submit';button.setAttribute('aria-label','Add subtask');add.append(input,button);add.onsubmit=async e=>{e.preventDefault();const text=input.value.trim();if(!text||items.length>=250)return;if(await change(p.id,x=>({...x,customItems:[...x.customItems,{group:'Checklist',text}]}),'Subtask added')){subtaskDrafts.delete(p.id);renderTodo()}};section.append(add);return section
}
function safeNoteHtml(raw){
 const template=document.createElement('template');template.innerHTML=String(raw||'');const output=document.createElement('div');
 const allowed=new Set(['B','STRONG','I','EM','U','UL','OL','LI','P','DIV','BR','A','SPAN','FONT','H3','H4','H5']);
 const banned=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','IMG','VIDEO','AUDIO']);
 function copy(node,parent){if(node.nodeType===3){parent.append(document.createTextNode(node.textContent));return}if(node.nodeType!==1||banned.has(node.tagName))return;let dest=parent;if(allowed.has(node.tagName)){const tag=node.tagName==='FONT'?'span':node.tagName.toLowerCase();dest=document.createElement(tag);if(node.tagName==='A'){const h=node.getAttribute('href')||'';try{const url=new URL(h);if(['https:','http:','mailto:'].includes(url.protocol)){dest.setAttribute('href',url.href);dest.setAttribute('target','_blank');dest.setAttribute('rel','noopener noreferrer')}}catch{}}const size=node.tagName==='FONT'?({2:'12px',3:'15px',5:'20px'}[node.getAttribute('size')]):node.style?.fontSize;if(['12px','15px','20px','small','medium','large'].includes(size))dest.style.fontSize=size;parent.append(dest)}for(const c of node.childNodes)copy(c,dest)}
 for(const n of template.content.childNodes)copy(n,output);return output.innerHTML
}
function noteHtmlFor(p){return p.todoNotesHtml||''}
function normalizedNoteHtml(raw){const html=safeNoteHtml(raw),t=document.createElement('template');t.innerHTML=html;return t.content.textContent.replace(/[\u200b\u00a0]/g,' ').trim()?html:''}
function taskHasNotes(p){return !!(p.description?.trim()||projectNotes(p).some(n=>n.text.trim())||normalizedNoteHtml(noteHtmlFor(p))||normalizedNoteHtml(richDrafts.get(p.id)||'')||noteEditorOpen.has(p.id))}
function prepareEntryNotes(p){const host=$('entryRichNotes'),plain=el('div');if(p?.description)plain.textContent=p.description;let html=plain.innerHTML;if(html&&p?.todoNotesHtml)html='<div>'+html+'</div>';html+=p?.todoNotesHtml||'';entryNotesInitial=normalizedNoteHtml(html);const editor=richTextControl(entryNotesInitial,'Notes',()=>{});entryNotesEditor=editor.editor;entryNotesEditor.id='entryNotesEditor';host.replaceChildren(editor.bar,editor.editor)}
function renderRichNotes(p){
 const section=el('div','task-rich-notes'),legacy=projectNotes(p),html=richDrafts.has(p.id)?richDrafts.get(p.id):noteHtmlFor(p);const originalTexts=legacy.map(n=>n.text);if(p.description&&!originalTexts.some(t=>t===p.description||t.startsWith(p.description)))originalTexts.unshift(p.description);
 if(originalTexts.length){const original=el('div','legacy-task-notes task-notes-content');for(const text of originalTexts)original.append(el('div','',text));section.append(original)}
 const has=!!html;
 if(!has&&!noteEditorOpen.has(p.id)){const btn=inlineButton('+ Rich notes','todo-inline-btn note-open');btn.onclick=()=>{noteEditorOpen.add(p.id);renderTodo()};section.append(btn);return section}
 const {bar,editor}=richTextControl(html,'Rich text notes for '+p.name,value=>richDrafts.set(p.id,value));
 const save=inlineButton('Save notes','btn rich-save');save.onclick=async()=>{const clean=normalizedNoteHtml(editor.innerHTML);if(clean.length>60000){toast('Notes are too long.');return}if(await change(p.id,x=>({...x,todoNotesHtml:clean}),'Notes saved')){richDrafts.delete(p.id);noteEditorOpen.delete(p.id);renderTodo()}};
 section.append(bar,editor,save);return section
}
function richTextControl(html,label,onInput){
 const bar=el('div','rich-toolbar'),editor=el('div','rich-editor');editor.contentEditable='true';editor.setAttribute('role','textbox');editor.setAttribute('aria-multiline','true');editor.setAttribute('aria-label',label);editor.dataset.placeholder='Write notes…';editor.innerHTML=safeNoteHtml(html);
 const remember=()=>onInput(editor.innerHTML);editor.oninput=remember;
 const commands=[['S','fontSize','2','Small text'],['M','fontSize','3','Medium text'],['L','fontSize','5','Large text'],['B','bold',null,'Bold'],['I','italic',null,'Italic'],['U','underline',null,'Underline'],['•','insertUnorderedList',null,'Bulleted list'],['1.','insertOrderedList',null,'Numbered list'],['Link','createLink',null,'Insert link']];
 for(const [label,cmd,val,title] of commands){const btn=inlineButton(label,'rich-tool');btn.title=title;btn.setAttribute('aria-label',title);btn.onmousedown=e=>e.preventDefault();btn.onclick=()=>{editor.focus();let value=val;if(cmd==='createLink'){value=prompt('Link URL (https:// or mailto:)');if(!value)return;try{if(!['http:','https:','mailto:'].includes(new URL(value).protocol))return}catch{return}}document.execCommand(cmd,false,value);remember()};bar.append(btn)}
 editor.onpaste=e=>{e.preventDefault();const text=e.clipboardData.getData('text/plain');document.execCommand('insertText',false,text);remember()};
 return {bar,editor}
}
function taskSection(p,key,label,detail,body){
 const section=expandDetails('task-section:'+p.id+':'+key,false,'task-section');const summary=el('summary','task-section-summary');summary.append(el('span','task-section-label',label));if(detail)summary.append(el('span','task-section-detail',detail));summary.append(icon('chevron'));section.append(summary,body);return section
}
function taskIconButton(name,label,handler,cls=''){const b=inlineButton('','task-icon-button'+(cls?' '+cls:''));b.append(icon(name));b.title=label;b.setAttribute('aria-label',label);b.onclick=handler;return b}
function todoCard(p){
 const selecting=todoSelectionSlot===slotFor(p),note=isNoteCard(p),card=el('article','project todo-card'+(held(p)?' on-hold':'')+(todoComplete(p)?' todo-complete':'')+(todoSelected.has(p.id)?' todo-card-selected':''));card.dataset.project=p.id;card.draggable=!selecting&&!matchMedia('(hover: none) and (pointer: coarse)').matches;
 const expanded=getExpanded('task:'+p.id,false);
 const toggle=()=>{setExpanded('task:'+p.id,!expanded);renderTodo()};
 card.onclick=e=>{if(e.target.closest('button,select,a,input,label,textarea,[contenteditable],form,.task-section,.task-subtasks,.task-rich-notes,.task-header-actions')||dragging||Date.now()<suppressClickUntil)return;if(selecting)toggleTodoSelect(p.id,!todoSelected.has(p.id));else toggle()};
 card.ondragstart=e=>{if(selecting||e.target.closest('select,input,button,[contenteditable],form')){e.preventDefault();return}dragging=p.id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',p.id);card.classList.add('dragging')};
 card.ondragend=()=>{suppressClickUntil=Date.now()+250;dragging=null;document.querySelectorAll('.dragover,.dragging,.drop-before,.drop-after').forEach(n=>n.classList.remove('dragover','dragging','drop-before','drop-after'))};
 card.ondragover=e=>{if(!dragging||dragging===p.id)return;e.preventDefault();e.stopPropagation();const after=e.clientY>card.getBoundingClientRect().top+card.getBoundingClientRect().height/2;card.classList.toggle('drop-before',!after);card.classList.toggle('drop-after',after)};
 card.ondragleave=()=>card.classList.remove('drop-before','drop-after');
 card.ondrop=e=>{if(!dragging||dragging===p.id)return;e.preventDefault();e.stopPropagation();const after=e.clientY>card.getBoundingClientRect().top+card.getBoundingClientRect().height/2,id=dragging;dragging=null;card.classList.remove('drop-before','drop-after');suppressClickUntil=Date.now()+250;moveTodo([id],slotFor(p),p.id,after)};
 const titleRow=el('div','todo-card-title');
 if(selecting)titleRow.append(checkControl(p));
 const title=el('button','open-project',note?'Note':p.name);title.type='button';title.setAttribute('aria-expanded',String(expanded));title.onclick=()=>selecting?toggleTodoSelect(p.id,!todoSelected.has(p.id)):toggle();titleRow.append(title);
 if(!selecting){const actions=el('div','task-header-actions');if(expanded){if(!note){const done=todoComplete(p);actions.append(taskIconButton(done?'undo':'check',done?'Reopen task':'Complete task',()=>change(p.id,x=>setTodoComplete(x,!done),done?'Task reopened':'Task completed')))}actions.append(taskIconButton('edit','Edit '+(note?'note':'task'),()=>note?openStandaloneNote(p):openEntry(p)),taskIconButton('trash','Delete '+(note?'note':'task'),()=>deleteTodo([p.id]),'danger'))}const arrow=taskIconButton('chevron',(expanded?'Collapse ':'Expand ')+p.name,toggle,'task-expand');arrow.setAttribute('aria-expanded',String(expanded));actions.append(arrow);titleRow.append(actions)}
 card.append(titleRow);

 if(!expanded&&!selecting&&!note&&taskTotal(p)){const progress=el('div','progress'),bar=el('span');bar.style.width=(checkedCount(p)/taskTotal(p)*100)+'%';progress.append(bar);const meta=el('div','card-meta');meta.append(el('span','',checkedCount(p)+'/'+taskTotal(p)+' subtasks'));card.append(progress,meta)}
 if(expanded&&!selecting){
  if(!note){
   if(p.customItems?.length)card.append(taskSection(p,'subtasks','Subtasks',checkedCount(p)+'/'+taskTotal(p),renderSubtasks(p)));
   if(taskHasNotes(p))card.append(taskSection(p,'notes','Notes','',renderRichNotes(p)));
  }else{const body=el('div','task-notes-content');for(const n of projectNotes(p))body.append(el('div','',n.text));card.append(taskSection(p,'notes','Notes','',body))}
 }

 return card
}
function todoDrop(zone,slot,group=null){
 zone.ondragover=e=>{if(dragging){e.preventDefault();e.stopPropagation();e.dataTransfer.dropEffect='move';zone.classList.add('dragover')}};
 zone.ondragleave=e=>{if(!zone.contains(e.relatedTarget))zone.classList.remove('dragover')};
 zone.ondrop=e=>{if(!dragging)return;e.preventDefault();e.stopPropagation();zone.classList.remove('dragover');const id=dragging;dragging=null;suppressClickUntil=Date.now()+250;moveTodo([id],slot,null,false,group)};
}
function todoAdd(slot,label='Add task'){const add=el('button','add-col');add.type='button';add.append(icon('plus'),document.createTextNode(label));add.onclick=()=>openEntry(null,slot);return add}
function expandDetails(key,fallback,cls){const d=el('details',cls);d.dataset.expandKey=key;d.open=getExpanded(key,fallback);d.ontoggle=()=>{if(d.isConnected)setExpanded(key,d.open)};return d}
function expandableHeader(label,count,cls){const summary=el('summary',cls);summary.append(el('span','',label),el('span','month-count',String(count)),icon('chevron'));return summary}
function taskContainer(slot,items,label='Add task'){
 const area=el('div','task-container');area.dataset.slot=slot;todoDrop(area,slot);const controls=scopedSelection(slot,items);if(controls)area.append(controls);
 const list=el('div','cards');for(const p of items)list.append(todoCard(p));
 area.append(list);if(label!==null)area.append(todoAdd(slot,label));if(slot==='this-week'||/^\d{4}-\d{2}-w[1-4]$/.test(slot))area.append(applyTemplateButton('weekly',slot));if(slot.startsWith('month:')){area.append(applyTemplateButton('monthly',slot));const month=Number(slot.slice(-2));if((month-1)%3===0)area.append(applyTemplateButton('quarterly',slot))}return area
}
function renderTodo(){
 if(!state||view!=='todo')return;
 const filter=$('filter').value,query=$('search').value.trim().toLowerCase();
 todoVisible=state.entries.filter(p=>isTodo(p)&&!isTemplate(p)).filter(p=>(filter==='all'||filter==='active'&&!todoComplete(p)||filter==='complete'&&todoComplete(p))&&(!query||(p.name+' '+p.description+' '+(p.todoGroup||'')+' '+(p.todoNotesHtml||'')+' '+(p.customItems||[]).map(t=>t.text).join(' ')+' '+projectNotes(p).map(n=>n.text).join(' ')).toLowerCase().includes(query)));
 updateTodoSelection();const shown=new Set(todoVisible.map(p=>p.id)),bySlot=slot=>ranked(state.entries,slot).filter(p=>shown.has(p.id));
 const board=$('board'),left=board.scrollLeft,top=window.scrollY,pageLeft=window.scrollX;const boardEdge=board.getBoundingClientRect().left;const anchor=left>0?[...board.children].find(col=>col.getBoundingClientRect().right>boardEdge+1):null;const anchorSlot=anchor?.dataset.slot,anchorOffset=anchor?anchor.getBoundingClientRect().left-boardEdge:0;board.replaceChildren();
 for(const slot of quickSlots){
  const items=bySlot(slot),col=el('section','column todo-quick'+(slot==='today'?' today-column':''));col.dataset.slot=slot;col.setAttribute('aria-label',quickNames[slot]);todoDrop(col,slot);
  if(slot==='unsorted'&&items.length)unsortedOpen=false;
  const collapsed=slot==='unsorted'&&!items.length&&!unsortedOpen;col.classList.toggle('todo-unsorted-collapsed',collapsed);
  const header=el('header','col-head'),title=el('h2','col-title',quickNames[slot]);header.append(title,el('span','col-count',String(items.length)));
  if(slot==='unsorted'&&!items.length){const toggle=inlineButton('','todo-collapse');toggle.setAttribute('aria-label',(collapsed?'Expand':'Collapse')+' Unsorted');toggle.setAttribute('aria-expanded',String(!collapsed));toggle.append(icon(collapsed?'right':'left'));toggle.onclick=()=>{unsortedOpen=collapsed;renderTodo()};header.append(toggle)}
  col.append(header);
  if(!collapsed){if(!items.length&&slot==='today'){if(!wasTodayEmpty||!todayPhrase){const choices=todayPhrases.filter(x=>x!==todayPhrase);todayPhrase=choices[Math.floor(Math.random()*choices.length)]}wasTodayEmpty=true;const empty=el('div','today-empty');empty.append(el('span','today-empty-mark','✦'),el('strong','',query||filter==='complete'?'No matching tasks':todayPhrase));col.append(empty)}else if(slot==='today')wasTodayEmpty=false;col.append(taskContainer(slot,items))}
  board.append(col)
 }
 for(const year of planningYears()){
  const slot=yearSlot(year),direct=bySlot(slot),count=yearSlots(year).reduce((n,x)=>n+bySlot(x).length,0),col=el('section','column todo-year');col.dataset.slot=slot;col.setAttribute('aria-label',yearLabel(year));const detail=expandDetails(slot,year===2027,'year-details');
  const yearHeader=expandableHeader(yearLabel(year),count,'year-header');yearHeader.ondragenter=()=>{if(dragging){detail.open=true;setExpanded(slot,true)}};todoDrop(yearHeader,slot);detail.append(yearHeader,applyTemplateButton('yearly',slot));if(direct.length)detail.append(taskContainer(slot,direct,null));
  const months=el('div','calendar-months');
  for(const [i,month] of planMonths.entries()){
   const mslot=monthSlot(year,i+1),weeks=[1,2,3,4].map(w=>weekSlot(year,i+1,w)),monthItems=bySlot(mslot),count=monthItems.length+weeks.reduce((n,x)=>n+bySlot(x).length,0);
   const m=expandDetails(mslot,count>0,'calendar-month'),summary=expandableHeader(month,count,'month-header');summary.ondragenter=()=>{if(dragging){m.open=true;setExpanded(mslot,true)}};todoDrop(summary,mslot);m.append(summary,taskContainer(mslot,monthItems,'Add month task'));
   for(const [w,week] of weeks.entries()){const items=bySlot(week),d=expandDetails('week:'+week,items.length>0,'calendar-week'),summary=expandableHeader('Week '+(w+1),items.length,'week-head');summary.ondragenter=()=>{if(dragging){d.open=true;setExpanded('week:'+week,true)}};todoDrop(summary,week);d.append(summary,taskContainer(week,items));m.append(d)}
   months.append(m)
  }
  detail.append(months);col.append(detail);todoDrop(col,slot);board.append(col)
 }
 board.append(renderTemplateManager());
 const restored=anchorSlot?[...board.children].find(col=>col.dataset.slot===anchorSlot):null;board.scrollLeft=restored?board.scrollLeft+restored.getBoundingClientRect().left-board.getBoundingClientRect().left-anchorOffset:left;$('historyButton').disabled=!state.history.length;updateStatus();if(selected&&$('projectDialog').open)renderProject();window.scrollTo({left:pageLeft,top,behavior:'instant'})
}
$('addYearButton').onclick=()=>{const next=Math.max(...planningYears())+1;if(!validYear(next)){toast('The board supports years through 2100.');return}extraYears.add(next);saveTodoUI();for(const id of ['stage','projectMove'])options($(id));options($('jump'),true);renderTodo();scrollToStage(yearSlot(next))};

const templateCadences=['weekly','monthly','quarterly','yearly'],capFirst=x=>x[0].toUpperCase()+x.slice(1);
let templateEditing=null;
function isTemplate(p){return isTodo(p)&&!!p.todoTemplate}
function validTemplateMetadata(p){const t=p.todoTemplate,o=p.todoOrigin;if(t!==undefined&&(!isTodo(p)||!isCustom(p)||isNoteCard(p)||!templateCadences.includes(t?.cadence)||!Number.isInteger(t.month)||t.month<0||t.month>12||!Number.isInteger(t.week)||t.week<0||t.week>4||t.week&&!t.month||t.cadence!=='yearly'&&(t.month||t.week)||o!==undefined))return false;if(o!==undefined&&(!isTodo(p)||typeof o?.templateId!=='string'||o.templateId.length>100||typeof o.period!=='string'||o.period.length>40))return false;return true}
function canonicalWeek(slot,now=new Date()){if(slot!=='this-week')return slot;return weekSlot(now.getFullYear(),now.getMonth()+1,Math.min(4,Math.ceil(now.getDate()/7)))}
function periodKey(cadence,slot,now=new Date()){if(cadence==='weekly')return canonicalWeek(slot,now);if(cadence==='monthly')return slotMonth(slot);if(cadence==='quarterly'){const m=Number(slot.slice(-2));return slotYear(slot)+'-q'+Math.ceil(m/3)}return String(slotYear(slot))}
function occurrenceTarget(t,slot){if(t.todoTemplate.cadence!=='yearly')return slot;const y=slotYear(slot),{month,week}=t.todoTemplate;return month?(week?weekSlot(y,month,week):monthSlot(y,month)):yearSlot(y)}
function occurrenceId(t,period){return 'occ:'+t.id+':'+period}
function applyTemplateRecords(entries,history,cadence,slot,onlyIds=null,now=new Date()){
 const period=periodKey(cadence,slot,now),next=[...entries];let changed=0;
 const templates=entries.filter(p=>isTemplate(p)&&p.todoTemplate.cadence===cadence&&(!onlyIds||onlyIds.includes(p.id)));
 const historical=history.flatMap(h=>h.entries).filter(p=>isTodo(p)&&!isTemplate(p));
 const known=new Set([...entries,...historical].map(p=>p.id));
 for(const t of templates){const id=occurrenceId(t,period),target=occurrenceTarget(t,slot);if(!validSlot(target)||!period||known.has(id)||[...next,...historical].some(p=>p.todoOrigin?.templateId===t.id&&p.todoOrigin.period===period))continue;
  const match=p=>isTodo(p)&&!isTemplate(p)&&!p.todoOrigin&&slotFor(p)===target&&normalizeName(p.name)===normalizeName(t.name);
  const existing=next.findIndex(match);
  if(existing>=0){next[existing]={...next[existing],todoOrigin:{templateId:t.id,period}};changed++;continue}
  const prior=historical.find(match);if(prior){const i=next.findIndex(p=>p.id===prior.id&&!p.todoOrigin);if(i>=0){next[i]={...next[i],todoOrigin:{templateId:t.id,period}};changed++}continue}
  if(next.length>=MAX_BOARD_ENTRIES)throw Error('Board capacity reached; no partial template applied');
  const {todoTemplate,...content}=clone(t);const created={...assignTodoSlot(content,target),id,todoOrigin:{templateId:t.id,period},todoOrder:ranked(next,target).reduce((n,p,i)=>Math.max(n,todoRank(p,i)),0)+1,customChecked:[],checked:[],blocked:false,auto:false,sample:false};next.push(created);known.add(id);changed++;
 }
 return {next,changed};
}
function applyExistingPeriods(entries,history,onlyIds){let next=entries,changed=0;const apply=(cadence,slot)=>{const r=applyTemplateRecords(next,history,cadence,slot,onlyIds);next=r.next;changed+=r.changed};for(const year of yearsFor(entries)){apply('yearly',yearSlot(year));for(let month=1;month<=12;month++){const slot=monthSlot(year,month);apply('monthly',slot);if((month-1)%3===0)apply('quarterly',slot);for(let week=1;week<=4;week++)apply('weekly',weekSlot(year,month,week))}}return {next,changed}}
function applyTemplateButton(cadence,slot){const button=inlineButton('','template-apply');button.append(icon('copy'),document.createTextNode('Apply '+cadence+' template'));button.onclick=async()=>{if(busy||!state)return;try{const result=applyTemplateRecords(state.entries,state.history,cadence,slot);if(!result.changed){toast(state.entries.some(p=>isTemplate(p)&&p.todoTemplate.cadence===cadence)?'Template already applied':'Add tasks to the '+cadence+' template first');return}await commit(result.next,result.changed+' template task'+(result.changed===1?'':'s')+' applied')}catch(e){toast(e.message)}};return button}
function renderTemplateManager(){const col=el('section','column todo-year template-column');col.dataset.slot='templates';col.setAttribute('aria-label','Templates');const templates=state.entries.filter(isTemplate),details=expandDetails('template-manager',false,'year-details');details.append(expandableHeader('Templates',templates.length,'year-header'));const list=el('div','calendar-months');for(const cadence of templateCadences){const items=templates.filter(p=>p.todoTemplate.cadence===cadence),group=expandDetails('template-group:'+cadence,false,'calendar-month');group.append(expandableHeader(capFirst(cadence),items.length,'month-header'));const body=el('div','template-group-body');for(const t of items){const card=el('article','project todo-card template-card'),row=el('div','todo-card-title'),title=inlineButton(t.name,'open-project');title.onclick=()=>openEntry(t,0,cadence);const actions=el('div','task-header-actions');actions.append(taskIconButton('edit','Edit template task',()=>openEntry(t,0,cadence)),taskIconButton('trash','Delete template task',async()=>{if(confirm('Remove this template task? Existing scheduled tasks will stay intact.'))await commit(state.entries.filter(p=>p.id!==t.id),'Template task removed')},'danger'));row.append(title,actions);card.append(row);if(cadence==='yearly'){const timing=t.todoTemplate.month?planMonths[t.todoTemplate.month-1]+(t.todoTemplate.week?' · Week '+t.todoTemplate.week:''):'Any time this year';card.append(el('div','template-timing',timing))}if(t.customItems.length)card.append(el('div','template-timing',t.customItems.length+' subtasks'));body.append(card)}const add=inlineButton('','add-col');add.append(icon('plus'),document.createTextNode('Add template task'));add.onclick=()=>openEntry(null,0,cadence);body.append(add);group.append(body);list.append(group)}details.append(list);col.append(details);return col}
async function saveTemplateTask(){if(busy||!state||!templateCadences.includes(templateEditing))return;const name=$('name').value.trim(),lines=$('todoChecklist').value.split('\n').map(t=>t.trim()).filter(Boolean),notes=normalizedNoteHtml(entryNotesEditor?.innerHTML||'');if(!name||lines.length>250||notes.length>60000){toast('Check template task name, subtasks and notes');return}const cadence=templateEditing,month=cadence==='yearly'?Number($('templateMonth').value):0,week=month?Number($('templateWeek').value):0;const metadata={cadence,month,week},customItems=lines.map(text=>({group:'Checklist',text}));let ok;if(editing){ok=await change(editing,p=>({...p,name,description:notes===entryNotesInitial?p.description:'',todoNotesHtml:notes===entryNotesInitial?noteHtmlFor(p):notes,todoTemplate:metadata,customItems,customChecked:[]}),'Template task updated')}else{const id='tpl:'+crypto.randomUUID();ok=await commit([...state.entries,{id,name,description:'',todo:true,todoSlot:'unsorted',stage:0,checked:[],auto:false,sample:false,blocked:false,customItems,customChecked:[],todoNotesHtml:notes,todoTemplate:metadata}],'Template task added')}if(ok){$('entryDialog').close();templateEditing=null;renderTodo()}}
$('templateMonth').onchange=()=>{$('templateWeek').disabled=$('templateMonth').value==='0';if($('templateWeek').disabled)$('templateWeek').value='0'};

setView(view);
SharedVault.init({app:'kanban',empty,seed,valid:validState,toast,show:()=>{$('gate').hidden=true;$('app').hidden=false},publish:(data,k,s)=>{state=data;vaultKey=k;salt=s;const saved=data.entries.find(p=>!isPortfolio(p)&&validWorkflowLinks(p.workflowLinks)&&Object.keys(p.workflowLinks).length===2);if(saved&&!configFetched&&isFigmaLink(saved.workflowApproachLink)){workflowLinks=saved.workflowLinks;workflowApproachLink=saved.workflowApproachLink}render();maybeUpgrade().then(maybeImport)},status:updateStatus,lock:lockView});setTimeout(importFile,0);
if('serviceWorker'in navigator)navigator.serviceWorker.register('/kanban/sw.js').catch(()=>{});







