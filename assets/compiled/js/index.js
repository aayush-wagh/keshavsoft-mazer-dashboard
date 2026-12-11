var w=Object.defineProperty,y=Object.defineProperties;var $=Object.getOwnPropertyDescriptors;var b=Object.getOwnPropertySymbols;var k=Object.prototype.hasOwnProperty,L=Object.prototype.propertyIsEnumerable;var h=(a,e,t)=>e in a?w(a,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):a[e]=t,u=(a,e)=>{for(var t in e||(e={}))k.call(e,t)&&h(a,t,e[t]);if(b)for(var t of b(e))L.call(e,t)&&h(a,t,e[t]);return a},m=(a,e)=>y(a,$(e));import{f as T,p as C,e as o,a as M,b as d,s as A,c as E,d as v,g as I}from"./format.js";/* empty css   *//* empty css        */const n=a=>document.getElementById(a),D=window.matchMedia("(prefers-reduced-motion: reduce)").matches,O=()=>document.documentElement.getAttribute("data-bs-theme")==="dark",H={"7d":"last 7 days","30d":"last 30 days","12m":"last 12 months"};let l=null;function R(a){n("kpis").innerHTML=a.map(e=>{const t=C(e.value,e.previous),s=t>=0;return`
      <div class="col-12 col-sm-6 col-xxl-3">
        <div class="card kpi-card">
          <div class="card-body px-4 py-4">
            <div class="d-flex align-items-center gap-3">
              <div class="stats-icon ${o(e.color)} flex-shrink-0"><i class="bi bi-${o(e.icon)}" aria-hidden="true"></i></div>
              <div class="min-w-0">
                <h6 class="text-muted font-semibold mb-1">${o(e.label)}</h6>
                <p class="kpi-value mb-0">${M(e.value,e.format)}</p>
              </div>
            </div>
            ${t===null?"":`<p class="mb-0 mt-3 small">
                    <span class="badge bg-light-${s?"success":"danger"}">
                      <i class="bi bi-arrow-${s?"up":"down"}-short" aria-hidden="true"></i><span class="visually-hidden">${s?"Up":"Down"} </span>${Math.abs(t)}%
                    </span>
                    <span class="text-muted">vs last period</span>
                  </p>`}
          </div>
        </div>
      </div>`}).join("")}function p(){const a=O();return{theme:{mode:a?"dark":"light"},colors:[a?"#4f80ec":"#2357d9"],grid:{borderColor:a?"#2c2c3d":"#eef0f4"},chart:{background:"transparent"}}}function f(a,e){const{labels:t,values:s}=a[e];n("revenue-total").textContent=`${d(s.reduce((i,x)=>i+x,0))} in the ${H[e]}`;const r=[{name:"Revenue",data:s}];if(l){l.updateOptions({series:r,xaxis:{categories:t}});return}const c=n("chart-revenue");c.innerHTML="",c.classList.remove("placeholder-glow"),l=new window.ApexCharts(c,m(u({},p()),{chart:m(u({},p().chart),{type:"area",height:320,fontFamily:"inherit",toolbar:{show:!1},zoom:{enabled:!1},animations:{enabled:!D,easing:"easeinout",speed:400}}),series:r,dataLabels:{enabled:!1},stroke:{curve:"smooth",width:2},fill:{type:"gradient",gradient:{shadeIntensity:1,opacityFrom:.28,opacityTo:0,stops:[0,95]}},markers:{size:0,hover:{size:5}},xaxis:{categories:t,tickAmount:8,axisBorder:{show:!1},axisTicks:{show:!1},labels:{rotate:0,hideOverlappingLabels:!0},tooltip:{enabled:!1}},yaxis:{labels:{formatter:i=>d(i,{compact:!0})}},tooltip:{y:{formatter:i=>d(i)}},responsive:[{breakpoint:576,options:{xaxis:{tickAmount:4}}}]})),l.render()}function j(a){const e=a.reduce((s,r)=>s+r.value,0),t=n("categories");t.classList.remove("placeholder-glow"),t.innerHTML=[...a].sort((s,r)=>r.value-s.value).map(s=>{const r=Math.round(s.value/e*100);return`
      <li>
        <div class="d-flex justify-content-between gap-2 mb-1">
          <span>${o(s.name)}</span>
          <span class="tabular"><span class="fw-bold">${d(s.value,{compact:!0})}</span>
            <span class="text-muted">· ${r}%</span></span>
        </div>
        <div class="progress meter" role="progressbar" aria-label="${o(s.name)} share"
             aria-valuenow="${r}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-bar" style="width:${r}%"></div>
        </div>
      </li>`}).join("")}function F(a){const e=n("recent-orders");e.classList.remove("placeholder-glow"),e.innerHTML=A(a,"date","desc").slice(0,6).map(t=>`
      <tr>
        <td><a href="invoices.html?q=${encodeURIComponent(t.id)}" class="fw-bold text-nowrap">${o(t.id)}</a>
            <small class="d-block d-sm-none text-muted">${o(t.customer)}</small></td>
        <td class="d-none d-sm-table-cell">${o(t.customer)}</td>
        <td class="d-none d-md-table-cell text-nowrap">${E(t.date)}</td>
        <td class="text-end tabular text-nowrap">${d(t.amount)}
            <span class="d-block d-sm-none mt-1">${v(t.status)}</span></td>
        <td class="d-none d-sm-table-cell">${v(t.status)}</td>
      </tr>`).join("")}function S(a){const e=n("top-products");e.classList.remove("placeholder-glow"),e.innerHTML=a.map(t=>`
      <tr>
        <td><span class="d-block fw-semibold">${o(t.name)}</span>
            <small class="text-muted">${o(t.sku)}</small></td>
        <td class="text-end tabular">${I(t.units)}</td>
        <td class="text-end tabular text-nowrap">${d(t.revenue,{compact:!0})}</td>
      </tr>`).join("")}function B(a){const e=new Intl.DateTimeFormat("en-IN",{dateStyle:"medium",timeStyle:"short",timeZone:"Asia/Kolkata"}).format(new Date(a));n("updated-at").textContent=`Updated ${e} IST`}async function g(){const a=n("retry");a.disabled=!0,n("load-error").classList.add("d-none");try{const e=await T();B(e.generatedAt),R(e.kpis),j(e.salesByCategory),F(e.orders),S(e.topProducts);const t=()=>document.querySelector('input[name="period"]:checked').value;f(e.revenue,t()),document.querySelectorAll('input[name="period"]').forEach(s=>s.addEventListener("change",()=>f(e.revenue,t())))}catch(e){console.error(e),n("updated-at").textContent="Figures unavailable",n("load-error-text").textContent="Couldn’t load the latest figures. Check your connection and try again.",n("load-error").classList.remove("d-none")}finally{a.disabled=!1}}new MutationObserver(()=>l==null?void 0:l.updateOptions(p())).observe(document.documentElement,{attributes:!0,attributeFilter:["data-bs-theme"]});n("retry").addEventListener("click",g);g();
