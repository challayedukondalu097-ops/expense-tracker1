const $ = id => document.getElementById(id);
let transactions = [], currentType = "expense", categoryChart, cashflowChart;
const categories = {
  expense: ["Food","Transport","Education","Shopping","Entertainment","Health","Bills","Other"],
  income: ["Allowance","Freelancing","Scholarship","Salary","Business","Other"]
};
const money = n => "₹" + Number(n).toLocaleString("en-IN", {maximumFractionDigits:2});
const icons = {Food:"🍜",Transport:"🚌",Education:"📚",Shopping:"🛍️",Entertainment:"🎬",Health:"💊",Bills:"📱",Other:"✦",Allowance:"💰",Freelancing:"💻",Scholarship:"🎓",Salary:"💼",Business:"🏪"};
async function api(url, options={}) {
  const res = await fetch(url, {headers:{"Content-Type":"application/json"}, ...options});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
function toast(message) { const el=$("toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2400); }
async function load() {
  [transactions, summary, analytics] = await Promise.all([api("/api/transactions"),api("/api/summary"),api("/api/analytics")]);
  $("balance").textContent=money(summary.balance); $("income").textContent=money(summary.income);
  $("expenses").textContent=money(summary.expenses); $("savings").textContent=summary.savingsRate.toFixed(1)+"%";
  $("chartTotal").textContent=money(summary.expenses);
  renderTransactions(); renderCharts(analytics);
  const allCats=[...new Set(transactions.map(x=>x.category))].sort();
  $("categoryFilter").innerHTML='<option value="all">All categories</option>'+allCats.map(c=>`<option>${c}</option>`).join("");
}
function renderTransactions() {
  const q=$("search").value.toLowerCase(), type=$("typeFilter").value, cat=$("categoryFilter").value;
  const filtered=transactions.filter(x=>(type==="all"||x.type===type)&&(cat==="all"||x.category===cat)&&(`${x.description} ${x.category}`.toLowerCase().includes(q)));
  $("transactionRows").innerHTML=filtered.length?filtered.map(x=>`<tr>
    <td><span class="category-icon">${icons[x.category]||"✦"}</span>${escapeHtml(x.description)}</td>
    <td>${escapeHtml(x.category)}</td><td>${new Date(x.date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td>
    <td><span class="type-badge ${x.type}">${x.type==="income"?"Income":"Expense"}</span></td>
    <td class="amount ${x.type}">${x.type==="income"?"+":"−"} ${money(x.amount)}</td>
    <td><button class="action-btn" title="Edit" data-edit="${x.id}">✎</button><button class="action-btn" title="Delete" data-delete="${x.id}">⌫</button></td></tr>`).join(""):'<tr><td colspan="6" class="empty">No transactions match your search.</td></tr>';
  $("rowCount").textContent=`Showing ${filtered.length} of ${transactions.length} transactions`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderCharts(data) {
  const labels=Object.keys(data.categories), values=Object.values(data.categories);
  const palette=["#23966b","#e8a15e","#8e7bc6","#5b9bc2","#d77f82","#91b58a","#d4bd6c","#9ca9a2"];
  if(categoryChart)categoryChart.destroy();
  categoryChart=new Chart($("categoryChart"),{type:"doughnut",data:{labels,datasets:[{data:values,backgroundColor:palette,borderWidth:0,hoverOffset:5}]},options:{responsive:true,maintainAspectRatio:false,cutout:"76%",plugins:{legend:{display:false}}}});
  $("categoryLegend").innerHTML=labels.map((l,i)=>`<span class="legend-item"><i style="background:${palette[i%palette.length]}"></i>${escapeHtml(l)}</span>`).join("");
  const monthKeys=Object.keys(data.months).sort();
  if(cashflowChart)cashflowChart.destroy();
  cashflowChart=new Chart($("cashflowChart"),{type:"bar",data:{labels:monthKeys.map(k=>new Date(k+"-01T00:00:00").toLocaleDateString("en-IN",{month:"short",year:"2-digit"})),datasets:[{label:"Income",data:monthKeys.map(k=>data.months[k].income),backgroundColor:"#269b70",borderRadius:5},{label:"Expenses",data:monthKeys.map(k=>data.months[k].expenses),backgroundColor:"#edaa68",borderRadius:5}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{display:false},ticks:{font:{size:10}}},y:{beginAtZero:true,grid:{color:"#eff2f0"},ticks:{font:{size:9},callback:v=>"₹"+v.toLocaleString("en-IN")}}}}});
}
function populateCategories(type, selected) {$("category").innerHTML=categories[type].map(c=>`<option ${c===selected?"selected":""}>${c}</option>`).join("");}
function setType(type){currentType=type;document.querySelectorAll(".type-option").forEach(b=>b.classList.toggle("selected",b.dataset.type===type));populateCategories(type);}
function openModal(item) {
  $("formError").textContent="";
  $("modalTitle").textContent=item?"Edit transaction":"Add transaction";
  $("transactionId").value=item?.id||"";
  $("description").value=item?.description||"";
  $("amount").value=item?.amount||"";
  $("date").value=item?.date||new Date().toISOString().slice(0,10);
  setType(item?.type||"expense"); if(item)populateCategories(item.type,item.category);
  $("modalBackdrop").classList.add("show");
}
function closeModal(){$("modalBackdrop").classList.remove("show");}
document.querySelectorAll(".type-option").forEach(b=>b.addEventListener("click",()=>setType(b.dataset.type)));
["addTop"].forEach(id=>$(id).addEventListener("click",()=>openModal()));
$("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal();});
$("transactionForm").addEventListener("submit",async e=>{
  e.preventDefault();const id=$("transactionId").value;
  const payload={type:currentType,description:$("description").value,amount:Number($("amount").value),date:$("date").value,category:$("category").value};
  try{await api(id?`/api/transactions/${id}`:"/api/transactions",{method:id?"PUT":"POST",body:JSON.stringify(payload)});closeModal();await load();toast(id?"Transaction updated":"Transaction added");}
  catch(err){$("formError").textContent=err.message;}
});
$("transactionRows").addEventListener("click",async e=>{
  const edit=e.target.closest("[data-edit]"), del=e.target.closest("[data-delete]");
  if(edit){const item=transactions.find(x=>x.id===Number(edit.dataset.edit));openModal(item);}
  if(del&&confirm("Delete this transaction?")){try{await api(`/api/transactions/${del.dataset.delete}`,{method:"DELETE"});await load();toast("Transaction deleted");}catch(err){toast(err.message);}}
});
["search","typeFilter","categoryFilter"].forEach(id=>$(id).addEventListener(id==="search"?"input":"change",renderTransactions));
$("resetBtn").addEventListener("click",async()=>{if(confirm("Restore the original sample transactions? Your current demo changes will be replaced.")){await api("/api/reset-demo",{method:"POST"});await load();toast("Sample data restored");}});
load().catch(err=>{console.error(err);toast("Could not load app. Please restart the server.");});
