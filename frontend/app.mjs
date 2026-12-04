import {parseEdges,histogram,loadEvents} from './histogram.mjs';
const $ = id => document.getElementById(id);
const format = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1});
const money = n => `${format.format(n)} ₽`;
const defaults = '500, 1000, 2000, 5000';
let edges = parseEdges(defaults), prices = null;
const label = b => Number.isFinite(b.upper) ? `${format.format(b.lower)}–${format.format(b.upper-1)}` : `от ${format.format(b.lower)}`;
function node(name, attrs, text){const el=document.createElementNS('http://www.w3.org/2000/svg',name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);if(text!==undefined)el.textContent=text;return el;}
function draw(bins){
  const width=Math.max(650,bins.length*108+75), height=310, left=55, bottom=253, top=24, available=width-left-16;
  const max=Math.max(0,...bins.map(b=>b.count));const step=Math.max(1,Math.ceil(max/5)),limit=step*5;
  const svg=node('svg',{viewBox:`0 0 ${width} ${height}`,'aria-hidden':'true'});
  for(let i=0;i<=5;i++){const val=i*step,y=bottom-(bottom-top)*val/limit;svg.append(node('line',{x1:left,y1:y,x2:width-16,y2:y,stroke:'#dbe5e1'}),node('text',{x:left-9,y:y+4,'text-anchor':'end','font-size':12,fill:'#526761'},val));}
  const slot=available/bins.length;
  bins.forEach((b,i)=>{const x=left+i*slot+5,w=slot-10,h=(bottom-top)*b.count/limit;const bar=node('rect',{x,y:bottom-h,width:w,height:h,rx:3,fill:'#19836a'});bar.append(node('title',{},`${label(b)} ₽: ${b.count}`));svg.append(bar,node('text',{x:x+w/2,y:bottom-h-7,'text-anchor':'middle','font-size':13,'font-weight':700,fill:'#146b56'},b.count),node('text',{x:x+w/2,y:bottom+21,'text-anchor':'middle','font-size':11,fill:'#526761'},label(b)));});
  svg.append(node('text',{x:width/2,y:302,'text-anchor':'middle','font-size':12,fill:'#526761'},'Стоимость одного билета, ₽'));
  $('chart').replaceChildren(svg);
  $('chart').setAttribute('aria-label',bins.map(b=>`${label(b)} рублей: ${b.count} мероприятий`).join('; '));
}
function render(){if(prices===null)return;const n=prices.length;let sum=0,min=Infinity,max=-Infinity;for(const p of prices){sum+=p;min=Math.min(min,p);max=Math.max(max,p);}$('total').textContent=format.format(n);$('mean').textContent=n?money(sum/n):'—';$('min').textContent=n?money(min):'—';$('max').textContent=n?money(max):'—';$('empty').hidden=n!==0;const bins=histogram(prices,edges);draw(bins);$('rows').replaceChildren(...bins.map(b=>{const tr=document.createElement('tr');for(const val of [label(b),format.format(b.count),`${format.format(n?100*b.count/n:0)} %`]){const td=document.createElement('td');td.textContent=val;tr.append(td);}return tr;}));}
$('settings').addEventListener('submit',e=>{e.preventDefault();try{edges=parseEdges($('edges').value);$('error').textContent='';render();}catch(err){$('error').textContent=err.message;}});
$('reset').addEventListener('click',()=>{$('edges').value=defaults;edges=parseEdges(defaults);$('error').textContent='';render();});
async function refresh(){ $('reload').disabled=true;$('status').className='';$('status').textContent='Загрузка мероприятий…';try{prices=await loadEvents();render();$('status').textContent=`Данные получены из API · ${format.format(prices.length)} мероприятий`;}catch(err){$('status').className='fail';$('status').textContent=`Не удалось получить данные: ${err.message}. ${prices===null?'Проверьте готовность сервера.':'Показаны ранее загруженные данные.'} Нажмите «Обновить данные».`;if(prices===null)$('chart').textContent='Нет данных от сервера.';}finally{$('reload').disabled=false;}}
$('reload').addEventListener('click',refresh);refresh();
