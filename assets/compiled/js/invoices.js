import{s as y,h as v,b as i,e as n,c as f,d as u,f as g}from"./format.js";/* empty css   *//* empty css        */const a=e=>document.getElementById(e),d=a("search"),c=a("status"),p=document.querySelectorAll("th[data-key]"),s={orders:[],key:"date",dir:"desc"};var m;d.value=(m=new URLSearchParams(location.search).get("q"))!=null?m:"";function l(){const e=y(v(s.orders,{query:d.value,status:c.value}),s.key,s.dir),r=e.reduce((t,o)=>t+o.amount,0);a("result-count").textContent=`${e.length} of ${s.orders.length} · ${i(r)}`,p.forEach(t=>{const o=t.dataset.key===s.key;t.setAttribute("aria-sort",o?s.dir==="asc"?"ascending":"descending":"none"),t.querySelector(".sort-btn").toggleAttribute("data-active",o),t.querySelector(".bi").className=`bi bi-${o?s.dir==="asc"?"sort-up":"sort-down":"arrow-down-up"}`}),a("rows").innerHTML=e.length?e.map(t=>`
      <tr>
        <td><span class="fw-bold text-nowrap">${n(t.id)}</span>
            <small class="d-block d-sm-none text-muted">${n(t.customer)}</small></td>
        <td class="d-none d-sm-table-cell">${n(t.customer)}</td>
        <td class="d-none d-md-table-cell text-nowrap">${f(t.date)}</td>
        <td class="d-none d-lg-table-cell">${n(t.paymentMode)}</td>
        <td class="text-end tabular text-nowrap">${i(t.amount)}
            <span class="d-block d-sm-none mt-1">${u(t.status)}</span></td>
        <td class="d-none d-sm-table-cell">${u(t.status)}</td>
      </tr>`).join(""):`<tr><td colspan="6" class="text-center text-muted py-5">
         No invoices match these filters.
         <button type="button" class="btn btn-link p-0 align-baseline" id="clear">Clear filters</button>
       </td></tr>`}async function b(){a("load-error").classList.add("d-none");try{const{orders:e}=await g();s.orders=e;const r=[...new Set(e.map(t=>t.status))].sort();c.innerHTML='<option value="all">All statuses</option>'+r.map(t=>`<option value="${n(t)}">${n(t)}</option>`).join(""),a("rows").classList.remove("placeholder-glow"),l()}catch(e){console.error(e),a("load-error").classList.remove("d-none")}}d.addEventListener("input",l);c.addEventListener("change",l);p.forEach(e=>e.querySelector(".sort-btn").addEventListener("click",()=>{const r=e.dataset.key;s.dir=s.key===r&&s.dir==="asc"?"desc":"asc",s.key=r,l()}));a("rows").addEventListener("click",e=>{e.target.id==="clear"&&(d.value="",c.value="all",l(),d.focus())});a("retry").addEventListener("click",b);b();
