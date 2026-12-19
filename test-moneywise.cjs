const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'MoneyWise/index.html','utf8');
const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const idMatches=Array.from(html.matchAll(/<([a-zA-Z][\w-]*)\b[^>]*\bid="([^"]+)"[^>]*>/g));
const idMap=new Map(idMatches.map(m=>[m[2],m[1]]));
const storage=new Map();let canSave=true;
function makeRuntime(){
  class El{
    constructor(tag='div'){this.tagName=tag;this.value='';this.textContent='';this.innerHTML='';this.style={};this.open=false;this.hidden=false;this.dataset={};this.firstChild={textContent:''};this.events={};this.children=[];const classes=new Set();this.classList={add:x=>classes.add(x),remove:x=>classes.delete(x),toggle:(x,force)=>{const yes=force??!classes.has(x);yes?classes.add(x):classes.delete(x);return yes;},contains:x=>classes.has(x)};}
    addEventListener(k,fn){(this.events[k]??=[]).push(fn)}
    dispatch(k,event={}){for(const f of this.events[k]||[])f({preventDefault(){},target:this,...event})}
    showModal(){this.open=true}close(){this.open=false}focus(){}click(){this.dispatch('click');this.onclick?.()}
    setAttribute(k,v){this[k]=v}append(child){this.children.push(child)}replaceChildren(){this.children=[];this.innerHTML=''}
    reset(){}querySelector(){return new El('button')}
  }
  const els=Object.fromEntries(Array.from(idMap).map(([id,tag])=>[id,new El(tag)]));let radio='income';
  const radioIn=new El('input'),radioOut=new El('input');
  Object.defineProperty(radioIn,'checked',{get:()=>radio==='income',set:x=>{if(x)radio='income'}});
  Object.defineProperty(radioOut,'checked',{get:()=>radio==='expense',set:x=>{if(x)radio='expense'}});
  radioIn.value='income';radioOut.value='expense';
  const days=[7,30,90].map(n=>{let e=new El('button');e.dataset.days=n.toString();return e;});
  const topics=['auto','goal','spending','budget'].map(n=>{let e=new El('button');e.dataset.topic=n;return e;});
  const callbacks={};
  const doc={body:new El('body'),getElementById:id=>{if(!els[id])throw Error('Missing element '+id);return els[id]},querySelector(q){if(q.includes('name="type"')&&q.includes(':checked'))return radio==='income'?radioIn:radioOut;if(q.includes('value="income"'))return radioIn;if(q.includes('value="expense"'))return radioOut;return new El()},querySelectorAll(q){return q==='[data-days]'?days:q==='[data-topic]'?topics:q.includes('name="type"')?[radioIn,radioOut]:[]},createElement:t=>new El(t),addEventListener(k,cb){callbacks[k]=cb}};
  const ctx=vm.createContext({document:doc,window:{addEventListener(){}},navigator:{},location:{protocol:'file:'},localStorage:{getItem:k=>storage.get(k)??null,setItem(k,v){if(!canSave)throw Error('Blocked storage');storage.set(k,v)}},console:{error(){},log:console.log},setTimeout:()=>0,clearTimeout(){},Blob,URL,crypto:require('crypto').webcrypto});
  vm.runInContext(code,ctx);
  callbacks.DOMContentLoaded();
  return {els,ctx,run:expr=>vm.runInContext(expr,ctx),topics,days,radioIn,radioOut};
}
const tests=[];function test(name,fn){fn();tests.push(name);console.log('PASS',name)}
let r=makeRuntime(),e=r.els;
const date=r.run('todayISO()');const future=r.run('localDateOffset(20)');
function goalForm(name,target,deadline){e['goal-name'].value=name;e['goal-target'].value=String(target);e['goal-date'].value=deadline;}
function add(type,amount,category,day=date,note=''){r.run('editingId=null');(type==='income'?r.radioIn:r.radioOut).checked=true;e['transaction-date'].value=day;e['transaction-amount'].value=String(amount);e['transaction-category'].value=category;e['transaction-note'].value=note;e['save-transaction'].click();}
test('F1: invalid blank/negative/fractional amount and future date rejected',()=>{
  add('income','', 'Pocket money');add('income',-1,'Pocket money');add('income',.001,'Pocket money');add('income',10,'Pocket money',future);assert.equal(r.run('transactions.length'),0);
});
test('F1: add income and expense; correct totals',()=>{
  add('income',1000,'Pocket money',date,'Allowance');add('expense',45,'Food and snacks',date,'Snack');add('expense',55,'Travel',date,'Bus');
  assert.equal(r.run('transactions.length'),3);assert.equal(r.run('totals().balance'),900);assert.match(e['balance-value'].textContent,/900/);assert.match(e['expense-value'].textContent,/100/);
});
test('F5: save goal via actual click handler; ₹55/day for 20 days',()=>{
  goalForm('Headphones',2000,future);e['save-goal'].click();
  assert.equal(r.run('goal.name'),'Headphones');assert.equal(r.run('goal.target'),2000);assert.equal(e['summary-progress'].style.width,'45%');
  assert.match(e['smart-alerts'].innerHTML,/₹55\.00 a day/);assert.match(e['smart-alerts'].innerHTML,/20 days/);assert.equal(e['notice-dialog'].open,true);
  e['done-notice'].click();
});
test('F5: invalid target and past date show useful errors; saved goal preserved',()=>{
  goalForm('Bad',0,future);e['save-goal'].click();assert.match(e['goal-error'].textContent,/positive target/);
  goalForm('Bad',2000,r.run('localDateOffset(-1)'));e['save-goal'].click();assert.match(e['goal-error'].textContent,/future/);assert.equal(r.run('goal.name'),'Headphones');
});
test('F6: category share = 55%; persistent smart alert and notifications pop-up',()=>{
  assert.match(e['smart-alerts'].innerHTML,/Travel is 55%/);e['open-notifications'].click();assert.equal(e['notice-dialog'].open,true);assert.match(e['notice-body'].innerHTML,/Travel is 55%/);e['done-notice'].click();
});
test('F2: simulate browser reload from saved localStorage',()=>{
  r=makeRuntime();e=r.els;assert.equal(r.run('transactions.length'),3);assert.equal(r.run('goal.name'),'Headphones');assert.equal(e['goal-target'].value,2000);assert.match(e['balance-value'].textContent,/900/);
});
test('F3: edit expense; dashboard, chart and alerts recalculate',()=>{
  r.run('openDialog(transactions.find(t=>t.category==="Travel").id)');
  e['transaction-date'].value=date;r.radioOut.checked=true;e['transaction-category'].value='Travel';e['transaction-amount'].value='100';e['transaction-note'].value='Bus updated';e['save-transaction'].click();
  assert.equal(r.run('transactions.length'),3);assert.equal(r.run('totals().balance'),855);assert.match(e['smart-alerts'].innerHTML,/Travel is 69%/);
});
test('F4: text search, category and date filters; clear',()=>{
  e['search-input'].value='Bus updated';e['search-input'].dispatch('input');assert.match(e['result-count'].textContent,/1 of 3/);
  e['search-input'].value='';e['category-filter'].value='Food and snacks';e['category-filter'].dispatch('change');assert.match(e['result-count'].textContent,/1 of 3/);
  e['clear-filters'].click();assert.match(e['result-count'].textContent,/3 of 3/);
  e['date-from'].value=future;e['date-to'].value=date;e['date-to'].dispatch('change');assert.match(e['filter-error'].textContent,/Start date/);
  e['clear-filters'].click();
});
test('F3: deletion asks for confirmation and undo restores record',()=>{
  const id=r.run('transactions.find(t=>t.category==="Travel").id');
  e['transaction-rows'].dispatch('click',{target:{closest:s=>s==='[data-delete]'?{dataset:{delete:id}}:null}});
  assert.equal(e['confirm-dialog'].open,true);e['confirm-accept'].click();assert.equal(r.run('transactions.length'),2);assert.equal(r.run('totals().balance'),955);
  e['toast-action'].click();assert.equal(r.run('transactions.length'),3);assert.equal(r.run('totals().balance'),855);
});
test('F6: exact 7-day range includes today and six preceding days',()=>{
  add('expense',7,'Books and stationery',r.run('localDateOffset(-6)'));
  add('expense',9,'Books and stationery',r.run('localDateOffset(-7)'));
  assert.match(e['week-expense'].textContent,/152/);
  assert.equal((e['weekly-trend'].innerHTML.match(/trend-day/g)||[]).length,7);
});
test('Budget notification after threshold crossed',()=>{
  r.run('monthlyBudget=200;saveData();renderAll()');
  add('expense',200,'Shopping',date,'Sample');assert.equal(e['notice-dialog'].open,true);assert.match(e['notice-title'].textContent,/Spending limit/);e['done-notice'].click();
});
test('Coach changes topic and uses current goal and spending',()=>{
  r.topics[1].click();assert.match(e['coach-message'].innerHTML,/Headphones/);r.topics[2].click();assert.match(e['coach-message'].innerHTML,/Shopping/);
});
test('Storage failure rolls goal back, leaves form error',()=>{
  const old=r.run('goal.name');canSave=false;goalForm('New target',3000,future);e['save-goal'].click();assert.equal(r.run('goal.name'),old);assert.match(e['goal-error'].textContent,/not saved/);canSave=true;
});
test('An expense today resets streak; no misleading zero-day blanks',()=>{assert.equal(r.run('getNoSpendStreak()'),0)});
test('F2: reset requires confirmation; persistence and UI cleared',()=>{
  e['reset-data'].click();assert.equal(e['confirm-dialog'].open,true);e['confirm-accept'].click();assert.equal(r.run('transactions.length'),0);assert.equal(r.run('goal'),null);assert.equal(JSON.parse(storage.get('moneywise_v1')).transactions.length,0);
});
test('Fictional demo loads all mandatory charts and alerts',()=>{e['demo-top'].click();assert.equal(r.run('transactions.length'),7);assert.equal(r.run('goal.name'),'New headphones');assert.equal(r.run('monthlyBudget'),600);assert.match(e['smart-alerts'].innerHTML,/Food and snacks|Books and stationery/)});
console.log('Completed '+tests.length+' tests of JavaScript event handlers, persistence and mocked DOM (not real-browser layout).');
