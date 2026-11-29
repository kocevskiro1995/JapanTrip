(() => {
const $ = (s) => document.querySelector(s);
const KEY = "familyJapanTrip_v1";
let days = loadData();
let activeCity = "All";
let search = "";
let expanded = new Set(days.map(d => d.date));
const tripTodos = [
  "Confirm Korean spa for Dec 31",
  "Book Root for New Year's Eve (or Jan 2)",
  "Decide on New Year's Eve celebration",
  "Choose Seongsu-dong restaurants and bars",
  "Research Ikseon-dong restaurants and bars",
  "Research karaoke in Tokyo"
];
let checkedTodos = JSON.parse(localStorage.getItem("familyJapanTrip_todos") || "[]");

function loadData() {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {}
  return structuredClone(window.ITINERARY_SEED).map(day => ({
    ...day, id: crypto.randomUUID(),
    items: day.items.map(([type,title,category,status,notes]) => ({
      id: crypto.randomUUID(), type, title, category, status, notes, details: ""
    }))
  }));
}
function save() {
  localStorage.setItem(KEY, JSON.stringify(days));
  render();
}
function dateLabel(iso) {
  const d = new Date(iso + "T12:00:00");
  return {month:d.toLocaleDateString("en-US",{month:"short"}).toUpperCase(), num:d.getDate(), weekday:d.toLocaleDateString("en-US",{weekday:"long"})};
}
function safeText(s="") { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function linkify(s="") {
  const escaped = safeText(s);
  return escaped.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">Open link ↗</a>');
}
function render() {
  renderCities(); renderStats(); renderDays(); renderTodos();
}
function renderCities() {
  const cities = [
    ["🇯🇵","Tokyo","Dec 21–25 · 5 days"],
    ["🏯","Kyoto","Dec 26–29 · 4 days"],
    ["🇰🇷","Seoul","Dec 30–Jan 3 · 5 days"]
  ];
  $("#cityStrip").innerHTML = cities.map(([icon,name,dates]) => `<div class="city-card"><span class="city-icon">${icon}</span><div><b>${name}</b><small>${dates}</small></div></div>`).join("");
}
function renderStats() {
  const all = days.flatMap(d=>d.items);
  $("#totalCount").textContent = all.length;
  $("#confirmedCount").textContent = all.filter(x=>x.status==="Confirmed").length;
  $("#todoCount").textContent = all.filter(x=>x.status==="To Do").length;
}
function renderDays() {
  const filtered = days.filter(d => (activeCity==="All" || d.city===activeCity) &&
    (search==="" || [d.title,d.city,d.notes,...d.items.flatMap(i=>[i.title,i.notes,i.category,i.details])].join(" ").toLowerCase().includes(search)));
  if (!filtered.length) { $("#days").innerHTML = '<div class="empty">No itinerary items match that search.</div>'; return; }
  $("#days").innerHTML = filtered.map(day => {
    const dt = dateLabel(day.date);
    const isOpen = expanded.has(day.date);
    const items = day.items.filter(i => search==="" || [i.title,i.notes,i.category,i.details].join(" ").toLowerCase().includes(search));
    return `<article class="day-card ${isOpen?"":"collapsed"}">
      <div class="day-head" data-toggle="${day.date}">
        <div class="date-block"><b>${dt.num}</b><small>${dt.month}</small></div>
        <div class="day-title"><b>${safeText(day.title)}</b><small>${dt.weekday} · ${items.length} item${items.length===1?"":"s"}</small></div>
        <span class="city-tag">${day.city}</span><span class="chevron">${isOpen?"−":"＋"}</span>
      </div>
      <div class="day-body">
        ${items.map(item=>`<div class="item">
          <div class="item-type">${safeText(item.category || item.type)}</div>
          <div class="item-main"><b>${safeText(item.title)}</b>${item.details?`<p>${safeText(item.details)}</p>`:""}${item.notes?`<p>${linkify(item.notes)}</p>`:""}</div>
          <span class="status ${item.status.replace(" ","-")}">${safeText(item.status)}</span>
          <button class="edit-item" data-edit="${item.id}" aria-label="Edit ${safeText(item.title)}">Edit</button>
        </div>`).join("")}
        ${day.notes?`<div class="day-note">${safeText(day.notes)}</div>`:""}
        <div style="padding-top:10px"><button class="edit-item" data-addday="${day.date}">＋ Add to this day</button></div>
      </div></article>`;
  }).join("");
}
function renderTodos() {
  $("#tripTodos").innerHTML = tripTodos.map((t,i)=>`<label class="todo-row ${checkedTodos.includes(i)?"done":""}"><input type="checkbox" data-todo="${i}" ${checkedTodos.includes(i)?"checked":""}><span>${safeText(t)}</span></label>`).join("");
}
function openEditor(dayDate=null,item=null) {
  $("#itemForm").reset();
  $("#itemId").value = item?.id || "";
  $("#dialogTitle").textContent = item ? "Edit itinerary item" : "Add an item";
  $("#deleteBtn").style.display = item ? "inline" : "none";
  $("#itemDay").innerHTML = days.map(d=>`<option value="${d.date}">${dateLabel(d.date).weekday}, ${dateLabel(d.date).month} ${dateLabel(d.date).num} · ${d.city}</option>`).join("");
  $("#itemDay").value = dayDate || days[0].date;
  if(item) {
    $("#itemDay").value = days.find(d=>d.items.some(x=>x.id===item.id))?.date || dayDate;
    $("#itemTitle").value=item.title; $("#itemCategory").value=item.category || "Activity";
    $("#itemStatus").value=item.status; $("#itemDetails").value=item.details || ""; $("#itemNotes").value=item.notes || "";
  }
  $("#itemDialog").showModal();
}
$("#days").addEventListener("click", e=>{
  const toggle=e.target.closest("[data-toggle]");
  if(toggle){ const d=toggle.dataset.toggle; expanded.has(d)?expanded.delete(d):expanded.add(d); renderDays(); return; }
  const edit=e.target.closest("[data-edit]");
  if(edit){const item=days.flatMap(d=>d.items).find(x=>x.id===edit.dataset.edit); if(item)openEditor(null,item);return;}
  const add=e.target.closest("[data-addday]");
  if(add)openEditor(add.dataset.addday);
});
$("#cityFilters").addEventListener("click",e=>{
  const b=e.target.closest("[data-city]"); if(!b)return;
  activeCity=b.dataset.city; document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b)); renderDays();
});
$("#searchInput").addEventListener("input",e=>{search=e.target.value.toLowerCase().trim();renderDays();});
$("#addBtn").addEventListener("click",()=>openEditor(days.find(d=>d.city==="Tokyo")?.date));
$("#itemForm").addEventListener("submit",e=>{
  e.preventDefault();
  const id=$("#itemId").value;
  const value={id:id||crypto.randomUUID(),type:$("#itemCategory").value,title:$("#itemTitle").value.trim(),category:$("#itemCategory").value,status:$("#itemStatus").value,details:$("#itemDetails").value.trim(),notes:$("#itemNotes").value.trim()};
  const target=days.find(d=>d.date===$("#itemDay").value);
  if(id){
    days.forEach(d=>d.items=d.items.filter(x=>x.id!==id));
  }
  target.items.push(value);
  $("#itemDialog").close(); save();
});
$("#deleteBtn").addEventListener("click",()=>{
  const id=$("#itemId").value;
  if(!id || !confirm("Delete this itinerary item?"))return;
  days.forEach(d=>d.items=d.items.filter(x=>x.id!==id));
  $("#itemDialog").close();save();
});
$("#tripTodos").addEventListener("change",e=>{
  const i=Number(e.target.dataset.todo); if(!Number.isInteger(i))return;
  checkedTodos=e.target.checked?[...checkedTodos,i]:checkedTodos.filter(x=>x!==i);
  localStorage.setItem("familyJapanTrip_todos",JSON.stringify(checkedTodos));renderTodos();
});
$("#exportBtn").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify({days,todos:checkedTodos},null,2)],{type:"application/json"});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="japan-korea-trip-backup.json";a.click();URL.revokeObjectURL(a.href);
});
$("#importInput").addEventListener("change",async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    const imported=Array.isArray(parsed)?parsed:parsed.days;
    if(!Array.isArray(imported)||!imported.every(d=>d.date&&Array.isArray(d.items)))throw new Error("Invalid itinerary file");
    if(!confirm("Replace this browser's itinerary with the imported backup?"))return;
    days=imported;if(parsed.todos)checkedTodos=parsed.todos;save();localStorage.setItem("familyJapanTrip_todos",JSON.stringify(checkedTodos));renderTodos();
  }catch(err){alert("That file could not be imported. Please choose a backup exported from this app.");}
  e.target.value="";
});
render();
})();
