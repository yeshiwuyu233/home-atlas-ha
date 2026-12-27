const metrics = {temperature:['温度','#e9a65c'],humidity:['湿度','#59b7db'],pm25:['PM2.5','#83bd86']};
export function environmentKind(state) {
  const kind=state?.attributes?.device_class;
  if(metrics[kind])return kind;
  if(/pm.?2[._]?5/i.test(state?.entity_id||''))return 'pm25';
  return null;
}
class AtlasEnvironmentHistory extends HTMLElement {
  constructor(){super();this.attachShadow({mode:'open'});this.hours=24;this.cards=[];}
  set hass(value){this._hass=value;for(const card of this.cards)card.hass=value;}
  configure(ids){
    const key=ids.join('|');if(key===this.key)return;
    this.key=key;this.ids=ids;this.render();
  }
  async render(){
    const generation=this.generation=(this.generation||0)+1;
    this.cards=[];
    this.shadowRoot.innerHTML=`<style>:host{display:block;margin:20px 0;min-width:0}*{box-sizing:border-box}nav{display:flex;gap:4px;margin-bottom:12px}button{min-height:44px;padding:0 16px;border:1px solid #88958c55;border-radius:22px;background:transparent;color:inherit;font:inherit;cursor:pointer}button[aria-pressed=true]{background:#839e8733}section{min-width:0;margin-bottom:12px;--ha-card-background:transparent;--ha-card-box-shadow:none;--ha-card-border-width:0}p{font-size:12px;opacity:.7}</style><nav aria-label="环境曲线时间范围">${[6,24,168].map(h=>`<button data-hours="${h}" aria-pressed="${h===this.hours}">${h===168?'7 天':h+' 小时'}</button>`).join('')}</nav><div class="graphs"></div>`;
    const nav=this.shadowRoot.querySelector('nav');
    nav.style.flexWrap='wrap';
    nav.innerHTML=[[24,'24 小时'],[168,'7 天'],[720,'1 个月'],[8760,'1 年']].map(([h,label])=>`<button data-hours="${h}" aria-pressed="${h===this.hours}">${label}</button>`).join('');
    nav.onclick=e=>{const b=e.target.closest('button');if(b){this.hours=Number(b.dataset.hours);this.render();}};
    try{
      const helpers=await window.loadCardHelpers();
      if(generation!==this.generation)return;
      for(const [kind,[title,color]] of Object.entries(metrics)){
        const ids=this.ids.filter(id=>{
          const state=this._hass?.states[id];
          return environmentKind(state)===kind&&Number.isFinite(Number(state?.state));
        });
        for(let start=0;start<ids.length;start+=8){
          const section=document.createElement('section');
          const series=ids.slice(start,start+8).map(entity=>({
            entity,name:this._hass.states[entity]?.attributes?.friendly_name||entity,color,
            type:'line',curve:'smooth',stroke_width:2,extend_to:false,
            ...(this.hours>168?{group_by:{duration:this.hours>720?'1d':'1h',func:'avg',fill:'null'}}:{})
          }));
          const config={
            type:'custom:apexcharts-card',graph_span:`${this.hours}h`,
            header:{show:true,title,show_states:false,colorize_states:true},
            apex_config:{chart:{animations:{enabled:true,speed:350}},stroke:{curve:'smooth',lineCap:'round'},legend:{show:series.length>1}},
            series
          };
          const card=helpers.createCardElement(config);
          card.hass=this._hass;section.append(card);this.cards.push(card);
          this.shadowRoot.querySelector('.graphs').append(section);
        }
      }
      if(!this.cards.length)this.shadowRoot.querySelector('.graphs').textContent='本房间未绑定环境传感器';
    }catch(_){if(generation===this.generation)this.shadowRoot.querySelector('.graphs').textContent='历史曲线加载失败，请重新打开房间';}
  }
}
if(!customElements.get('atlas-environment-history'))customElements.define('atlas-environment-history',AtlasEnvironmentHistory);
