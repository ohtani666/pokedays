const $ = id => document.getElementById(id)
const day = 86400000
const names = ['百變怪','皮卡丘','伊布','波克比','傑尼龜','妙蛙種子','小火龍','胖丁','卡比獸','夢幻']
const colors = ['#ccacee','#ffd881','#dfa676','#ffefa8','#88d6ed','#87dfb4','#ff986e','#ffbad7','#91b4ce','#ef97cf']
const rarity = i => i < 5 ? '普通' : i < 8 ? '稀有' : '超稀有'
const local = t => new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16)
const time = ms => [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60]
  .map(x=>String(x).padStart(2,'0')).join(' : ')

function read(){
  const raw = localStorage.getItem('pokedays')
  if(raw === null){
    const now = Date.now()
    return {name:'我的小旅行',start:now,end:now+10*day,claimed:0,dex:[]}
  }
  const data = JSON.parse(raw)
  if(!Array.isArray(data.dex) || !(data.end>data.start)) throw Error('Invalid save')
  return data
}
let state
try {
  state = read()
  if(localStorage.getItem('pokedays')===null) localStorage.pokedays = JSON.stringify(state)
} catch {
  alert('無法讀取或建立存檔，請檢查瀏覽器儲存設定。')
  throw Error('Storage unavailable')
}

function update(change){
  const write = () => {
    try {
      const next = read()
      change(next)
      localStorage.pokedays = JSON.stringify(next)
      state = next
      render()
      return true
    } catch {
      alert('無法更新存檔，請檢查裝置儲存空間。')
      return false
    }
  }
  return navigator.locks ? navigator.locks.request('pokedays',write) : Promise.resolve(write())
}

function spirit(i, shiny=false){
  const color = shiny ? '#fff277' : colors[i]
  const w = 28 + i%3*4, h = 26 + i%4*2
  const crest = ['M38 32Q12 5 46 21L50 31','M38 31L49 5L60 31','M36 35Q20 -9 51 29Q82 -9 64 35','M28 32L27 10L45 21L54 6L62 24L76 15L70 38','M32 30Q50 -12 68 30','M50 31Q9 16 25 7Q49 6 50 31Q56 0 80 9Q75 29 50 31','M39 29Q34 17 53 2Q51 14 63 27','M30 33Q11 6 50 21Q89 6 70 33','M21 48Q2 8 40 28M79 48Q98 8 60 28','M50 1L56 13L72 14L61 23L64 36L50 29L36 36L39 23L28 14L44 13Z'][i]
  return `<svg viewBox="0 0 100 100" aria-hidden="true" fill="${color}" stroke="#403d50" stroke-width="3" stroke-linejoin="round">
    <ellipse cx="50" cy="91" rx="32" ry="5" fill="#28494222" stroke="none"/>
    <ellipse cx="32" cy="82" rx="11" ry="7"/><ellipse cx="68" cy="82" rx="11" ry="7"/>
    <path d="${crest}Z"/><ellipse cx="50" cy="54" rx="${w}" ry="${h}"/>
    <path d="M32 39q6-7 15-7" stroke="#ffffff99" stroke-linecap="round" fill="none"/>
    <g fill="#403d50"><circle cx="38" cy="52" r="2"/><circle cx="62" cy="52" r="2"/></g>
    <path d="M45 57q5 8 10 0" fill="none" stroke-linecap="round"/>
    <g fill="#f58688" stroke="none"><ellipse cx="30" cy="60" rx="6" ry="3"/><ellipse cx="70" cy="60" rx="6" ry="3"/></g></svg>`
}

function eggs(s,t){
  const elapsed = Math.floor((Math.min(t,s.end)-s.start)/day)
  const due = s.start+(s.claimed+1)*day
  const count = Math.max(0,elapsed-s.claimed)
  const ready = !s.starterUsed || count>0
  return {count,ready, due, progress:ready?1:due>s.end?0:Math.max(0,1-(due-t)/day)}
}
let busy=false
function tick(){
  const now = new Date(), t = +now
  document.body.classList.toggle('night',now.getHours()<6 || now.getHours()>=18)
  $('date').textContent = now.toLocaleDateString('zh-TW',{month:'short',day:'numeric',weekday:'short'})
  const left = Math.max(0,state.end-t)
  const days = left ? Math.floor(left/day)+' 天' : '抵達啦！'
  if($('days').textContent!==days){
    $('days').textContent=days
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('days').animate([{transform:'perspective(200px) rotateX(-80deg)'},{transform:'none'}],430)
  }
  $('clock').textContent=time(left%day)
  const p=Math.max(0,Math.min(1,(t-state.start)/(state.end-state.start)))
  $('pct').textContent=Math.floor(p*100)+'%'
  Array.from($('balls').children).forEach((el,i)=>el.classList.toggle('off',i>=Math.floor(p*10)))
  const {count,ready,due,progress}=eggs(state,t)
  const label = !state.starterUsed?'免費新手蛋':count?'每日蛋 × '+count:'每日蛋'
  $('shortcut').textContent = ready ? label+'  ·  立即孵化  ›':'查看孵蛋進度  ›'
  $('kind').textContent=label
  $('progress').value=progress
  $('percent').textContent=Math.floor(progress*100)+'%'
  $('remaining').textContent=ready?'可以孵化了！':due>state.end?'旅程內已無下一顆蛋':'距離孵化 '+time(due-t)
  $('hatch').disabled=busy||!ready
}

function render(){
  $('name').textContent=state.name
  $('target').textContent='目標日  '+local(state.end).slice(0,10).replaceAll('-',' / ')
  const counts=names.map(name=>state.dex.filter(n=>n===name).length)
  $('summary').textContent='已收集 '+counts.filter(Boolean).length+' / 10 種　共 '+state.dex.length+' 位'
  $('dex').innerHTML=names.map((name,i)=>{
    const shiny=state.shiny?.[name]||0
    return `<button data-index="${i}" ${counts[i]?'':'disabled'}><small>#${String(i+1).padStart(3,'0')} · ${rarity(i)}</small>
    ${spirit(i,shiny)}<b>${counts[i]?name:'未解鎖'}</b> × ${counts[i]}
    ${shiny?'<div>✦ 異色 × '+Number(shiny)+'</div>':''}</button>`
  }).join('')
  const i=names.indexOf(state.pet??state.dex.at(-1))
  $('pet').innerHTML=i<0?'':spirit(i,state.petShiny)
  $('pet').hidden=i<0
  $('msg').textContent=i<0?'每過一天，就離目標更近一點。':names[i]+'正在湖邊等你，點點看！'
  tick()
}

function show(page){
  document.querySelectorAll('section').forEach(el=>el.hidden=el.id!==page)
  document.querySelectorAll('nav button').forEach(el=>el.setAttribute('aria-current',el.dataset.page===page?'page':'false'))
  if(page==='settings'){
    $('title').value=state.name
    for(const key of ['start','end']) $(key).value=local(state[key])
  }
  window.scrollTo(0,0)
}
document.querySelector('nav').onclick=e=>{
  const button=e.target.closest('button')
  if(button) show(button.dataset.page)
}
$('shortcut').onclick=()=>show('nest')
$('dex').onclick=async e=>{
  const button=e.target.closest('button')
  if(!button||button.disabled)return
  const name=names[button.dataset.index]
  if(await update(s=>{s.pet=name;s.petShiny=!!s.shiny?.[name]})) show('home')
}
$('pet').onclick=()=>{
  $('msg').textContent=(state.pet??state.dex.at(-1))+'：一起去湖邊散步吧！ ♡'
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    $('pet').animate([{transform:'none'},{transform:'translateY(-18px)'},{transform:'none'}],430)
}

$('hatch').onclick=async()=>{
  if(busy)return
  busy=true
  $('hatch').disabled=true
  let reward
  const saved=await update(s=>{
    if(!eggs(s,Date.now()).ready)return
    if(!s.starterUsed)s.starterUsed=true
    else s.claimed++
    const roll=Math.random(), [base,size]=roll<.7?[0,5]:roll<.95?[5,3]:[8,2]
    const i=base+Math.floor(Math.random()*size)
    const name=names[i], shiny=Math.random()<.05
    s.dex.push(name)
    s.pet=name
    s.petShiny=shiny
    if(shiny){
      s.shiny??={}
      s.shiny[name]=(s.shiny[name]||0)+1
    }
    reward={i,name,shiny}
  })
  if(saved&&reward){
    const {i,name,shiny}=reward
    $('stage').className=''
    $('result').textContent=''
    $('baby').innerHTML=spirit(i,shiny)
    void $('stage').offsetWidth
    $('stage').className='opening'
    await new Promise(resolve=>setTimeout(resolve,matchMedia('(prefers-reduced-motion: reduce)').matches?10:1550))
    $('result').textContent=(shiny?'✦ 異色 ':'')+name+' · '+rarity(i)
  }
  busy=false
  tick()
}

document.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const value=key=>$(key).value===local(state[key])?state[key]:+new Date($(key).value)
  const start=value('start'),end=value('end'),name=$('title').value.trim()
  if(!name||!(end>start))return alert('請填寫名稱，目標時間須晚於開始時間')
  if(await update(s=>{
    if(start!==s.start)s.claimed=0
    Object.assign(s,{name,start,end})
  }))show('home')
}
$('balls').innerHTML='<i class="ball"></i>'.repeat(10)
window.onstorage=e=>{if(e.key==='pokedays'&&e.newValue){state=read();render()}}
show('home')
render()
setInterval(()=>{if(!document.hidden)tick()},1000)
document.onvisibilitychange=()=>{if(!document.hidden)tick()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(console.error)
