const catalogue = JSON.parse(document.getElementById("catalogue-data").textContent);
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const selectionKey = "rawasi-soft-structure-quantities-v2";
const noteKey = "rawasi-soft-structure-notes-v1";
const deliveryKey = "rawasi-soft-structure-location-v1";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const motionAllowed = () => !reduced.matches || document.body.classList.contains("motion-enabled");
const params = new URLSearchParams(location.search);
function whatsappUrl(message) {
  return "https://wa.me/"+document.body.dataset.whatsapp+"?text="+encodeURIComponent(message);
}

function validQuantity(value) {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 99;
}
function readSelection() {
  try {
    let records = JSON.parse(localStorage.getItem(selectionKey));
    if (records === null) {
      const previous = JSON.parse(localStorage.getItem("rawasi-soft-structure-selection-v1"));
      if (Array.isArray(previous)) records = Object.fromEntries(previous.map(id => [id,1]));
    }
    return Object.fromEntries(Object.entries(records || {}).filter(([id,qty]) =>
      Object.hasOwn(catalogue,id) && validQuantity(qty)).map(([id,qty])=>[id,Number(qty)]));
  } catch { return {}; }
}
let selection = readSelection();
function updateCount() {
  const count = Object.values(selection).reduce((total,qty)=>total+qty,0);
  $$("[data-count]").forEach(el=>{el.textContent=count});
  $(".bag").setAttribute("aria-label", "Selection, " + count + (count===1?" item":" items"));
}
function saveQuantity(id,qty) {
  const latest = storageAvailable ? readSelection() : {...selection};
  if (qty) latest[id]=qty;
  else delete latest[id];
  selection=latest;
  try { localStorage.setItem(selectionKey,JSON.stringify(selection)); }
  catch { storageAvailable=false; }
  updateCount();
}
let storageAvailable = true;
const menu = $(".menu-toggle");
const mobileNav = $("#mobile-nav");
function setMenu(open) {
  menu.setAttribute("aria-expanded",open);
  menu.lastElementChild.textContent=open?"Close":"Menu";
  mobileNav.hidden=!open;
}
menu.onclick=()=>setMenu(mobileNav.hidden);
mobileNav.addEventListener("click",()=>setMenu(false));
$(".mast").addEventListener("focusout", event => {
  if (!mobileNav.hidden && !event.currentTarget.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener("click",e=>{if(!mobileNav.hidden&&!e.target.closest(".mast")) setMenu(false)});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!mobileNav.hidden){setMenu(false);menu.focus()}});
matchMedia("(min-width:901px)").addEventListener("change",()=>setMenu(false));

function swapImage(stage,file,alt) {
  const previous=stage.lastElementChild;
  const src="assets/"+file+".webp";
  stage.dataset.target=src;
  if(previous?.getAttribute("src")===src) return;
  const img=new Image();img.alt=alt;img.src=src;
  const commit=()=>{
    if(stage.dataset.target!==src)return;
    if(reduced.matches||!previous){stage.replaceChildren(img);return}
    stage.replaceChildren(previous,img);
    const animation=img.animate([{clipPath:"inset(0 100% 0 0)",transform:"scale(1.035)"},{clipPath:"inset(0)",transform:"scale(1)"}],{duration:520,easing:"cubic-bezier(.2,.79,.17,1)"});
    animation.onfinish=()=>{if(img.parentNode===stage)previous.remove()};
  };
  img.decode().then(commit).catch(()=>{if(stage.dataset.target===src&&img.naturalWidth)commit()});
}
$$("[data-material]").forEach(button=>{
  button.onclick=()=>{
    const active=button.getAttribute("aria-expanded")==="true";
    $$("[data-material]").forEach(b=>{
      const on=b===button&&!active;b.setAttribute("aria-expanded",on);
      document.getElementById(b.getAttribute("aria-controls")).hidden=!on;
    });
    if(!active){
      const panel=document.getElementById(button.getAttribute("aria-controls"));
      swapImage($("#surface-photo"),button.dataset.material+"-detail",panel.querySelector("p").textContent);
    }
  };
});
const initialSurface=$$("[data-material]").find(button=>button.dataset.material===params.get("material"));
if(initialSurface&&initialSurface.getAttribute("aria-expanded")==="false")initialSurface.click();
const product=$("[data-product]");
const productId=product?.dataset.product;
let lastSavedQuantity=selection[productId]||1;
const quantityPrompt="Enter a whole quantity from 1 to 99.";
function syncProduct() {
  if(!product)return;
  const qty=Number($("#qty").value),saved=selection[productId];
  $("#add-piece").textContent= saved===qty ? "View selection" : saved ? "Update selection" : "Add to selection";
  const chat=$("#piece-chat");
  if(validQuantity(qty)){
    chat.href=whatsappUrl("Hello Rawasi, I’m interested in "+qty+" × "+catalogue[productId].name+". Could you confirm price and availability?");
    chat.removeAttribute("aria-disabled");
  }else{
    chat.removeAttribute("href");chat.setAttribute("aria-disabled","true");
  }
  $("[data-step='-1']").disabled=qty<=1;
  $("[data-step='1']").disabled=qty>=99;
}
if(product){
  const headingHeight=$(".mast").offsetHeight;
  const visibility=new IntersectionObserver(([entry])=>{
    product.classList.toggle("past-product",!entry.isIntersecting);
  },{rootMargin:"-"+headingHeight+"px 0px 0px"});
  visibility.observe(product);
  const origins={
    living:["Living room","rooms.html#living"],dining:["Dining room","rooms.html#dining"],
    studio:["Material library","studio.html?material="+productId+"#library"],"home-room":["Room studies","index.html#rooms"],
    "home-room-living":["Room studies","index.html?room=living#rooms"],"home-room-dining":["Room studies","index.html?room=dining#rooms"],
    selection:["Your selection","enquiries.html#selection"]
  };
  const origin=origins[params.get("from")];
  if(Array.isArray(origin)){ $("#return-link").textContent=origin[0];$("#return-link").href=origin[1]; }
  const quantity=$("#qty");
  quantity.value=selection[productId]||1;
  quantity.oninput=()=>{
    syncProduct();
    quantity.setAttribute("aria-invalid",!validQuantity(quantity.value));
    $("#save-message").textContent=validQuantity(quantity.value)?"":quantityPrompt;
  };
  $$("[data-step]").forEach(button=>{button.onclick=()=>{
    quantity.value=Math.max(1,Math.min(99,Number(quantity.value||1)+Number(button.dataset.step)));
    quantity.oninput();
  }});
  $$("[data-file]").forEach(button=>{button.onclick=()=>{
    $$("[data-file]").forEach(b=>b.setAttribute("aria-pressed",b===button));
    swapImage($("#product-photo"),button.dataset.file,button.dataset.alt);
  }});
  $("#piece-chat").onclick=event=>{
    if(validQuantity(quantity.value))return;
    event.preventDefault();quantity.focus();$("#save-message").textContent=quantityPrompt;
  };
  const viewer=$("#photo-viewer"),views=$$("[data-file]");
  const imageRegion=$(".viewer-image"),zoomControl=$("#viewer-zoom");
  function setZoom(on){
    const photo=imageRegion.querySelector("img");
    if(!photo || (on && !photo.naturalWidth))return;
    zoomControl.setAttribute("aria-pressed",on);
    zoomControl.textContent=on?"Fit image":"Zoom in";
    imageRegion.classList.toggle("is-zoomed",on);
    if(!on){
      photo.style.width="";photo.style.height="";
      imageRegion.scrollTo(0,0);return;
    }
    const fit=Math.min(imageRegion.clientWidth/photo.naturalWidth,imageRegion.clientHeight/photo.naturalHeight);
    const scale=Math.max(1,fit*2);
    photo.style.width=Math.round(photo.naturalWidth*scale)+"px";
    photo.style.height=Math.round(photo.naturalHeight*scale)+"px";
    imageRegion.scrollTo((imageRegion.scrollWidth-imageRegion.clientWidth)/2,(imageRegion.scrollHeight-imageRegion.clientHeight)/2);
    imageRegion.focus({preventScroll:true});
  }
  zoomControl.onclick=()=>setZoom(zoomControl.getAttribute("aria-pressed")==="false");
  imageRegion.ondblclick=zoomControl.onclick;
  let drag=null;
  imageRegion.addEventListener("pointerdown",e=>{
    if(e.pointerType!=="mouse" || e.button!==0 || !imageRegion.classList.contains("is-zoomed"))return;
    drag={x:e.clientX,y:e.clientY,left:imageRegion.scrollLeft,top:imageRegion.scrollTop};
    imageRegion.setPointerCapture(e.pointerId);e.preventDefault();
  });
  imageRegion.addEventListener("pointermove",e=>{
    if(drag)imageRegion.scrollTo(drag.left+drag.x-e.clientX,drag.top+drag.y-e.clientY);
  });
  imageRegion.addEventListener("lostpointercapture",()=>{drag=null});
  function displayView(index){
    const view=views[(index+views.length)%views.length];
    view.click();
    const photo=new Image();photo.src="assets/"+view.dataset.file+".webp";photo.alt=view.dataset.alt;photo.draggable=false;
    imageRegion.replaceChildren(photo);setZoom(false);
    $("#viewer-label").textContent=view.textContent;
  }
  function activeView(){return views.findIndex(button=>button.getAttribute("aria-pressed")==="true")}
  $("#zoom-open").onclick=()=>{displayView(activeView());viewer.showModal()};
  $("#viewer-close").onclick=()=>viewer.close();
  $("#viewer-prev").onclick=()=>displayView(activeView()-1);
  $("#viewer-next").onclick=()=>displayView(activeView()+1);
  viewer.addEventListener("keydown",e=>{
    if(imageRegion.classList.contains("is-zoomed") && e.target===imageRegion)return;
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();displayView(activeView()+(e.key==="ArrowRight"?1:-1))}
  });
  viewer.addEventListener("close",()=>$("#zoom-open").focus({preventScroll:true}));
  $("#add-piece").onclick=()=>{
    if(!validQuantity(quantity.value)){
      $("#save-message").textContent=quantityPrompt;
      quantity.setAttribute("aria-invalid","true");quantity.focus();return;
    }
    const qty=Number(quantity.value);
    if(selection[productId]===qty){location.href="enquiries.html#selection";return}
    saveQuantity(productId,qty);
    lastSavedQuantity=qty;
    $("#save-message").textContent=qty+" × "+catalogue[productId].name+" saved.";
    syncProduct();
  };
}
function make(tag,cls,text) {
  const el=document.createElement(tag);
  if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;
}
function money(n) {return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD",maximumFractionDigits:0}).format(n)}
function selectionTotal(){return Object.entries(selection).reduce((sum,[id,qty])=>sum+catalogue[id].amount*qty,0)}
function updateTotal(){
  const el=$("#subtotal");
  el.hidden=!Object.keys(selection).length;
  el.replaceChildren(make("span","","Illustrative subtotal"),make("strong","",money(selectionTotal())));
}
function updateRow(row,id,n) {
  if(!validQuantity(n))return;
  saveQuantity(id,Number(n));
  row.querySelector("input").value=n;
  row.querySelector("input").removeAttribute("aria-invalid");
  row.querySelector(".quantity-error").textContent="";
  row.querySelector("[data-minus]").disabled=n<=1;
  row.querySelector("[data-plus]").disabled=n>=99;
  updateTotal();
}
function renderSelection() {
  const list=$("#selected-list");
  if(!list)return;
  list.replaceChildren();
  if(!Object.keys(selection).length)list.append(make("p","empty","Your selection is empty. Browse the collection to add pieces, or write a question in Enquiry details."));
  for(const [id,qty] of Object.entries(selection)){
    const item=catalogue[id];
    const row=make("div","selected-row");
    const photo=new Image();photo.src="assets/"+id+".webp";photo.alt="";
    const copy=make("div");const name=make("a","line-name",item.name);name.href=id+".html?from=selection";
    copy.append(name,make("small","",item.price+" each"));
    const controls=make("div","row-controls"),stepper=make("div","stepper");
    const minus=make("button","","−"),plus=make("button","","+"),input=make("input");
    minus.dataset.minus="";plus.dataset.plus="";
    minus.setAttribute("aria-label","Decrease "+item.name+" quantity");plus.setAttribute("aria-label","Increase "+item.name+" quantity");
    input.type="number";input.inputMode="numeric";input.min=1;input.max=99;input.value=qty;input.setAttribute("aria-label",item.name+" quantity");
    minus.disabled=qty<=1;plus.disabled=qty>=99;
    minus.onclick=()=>updateRow(row,id,selection[id]-1);plus.onclick=()=>updateRow(row,id,selection[id]+1);
    input.required=true;
    const error=make("p","quantity-error");
    error.id="error-"+id;error.setAttribute("role","status");input.setAttribute("aria-describedby",error.id);
    input.oninput=()=>{
      const valid=validQuantity(input.value);
      input.setAttribute("aria-invalid",!valid);
      error.textContent=valid?"":quantityPrompt;
    };
    input.onchange=()=>{if(validQuantity(input.value))updateRow(row,id,Number(input.value))};
    const remove=make("button","remove","Remove");
    remove.setAttribute("aria-label","Remove "+item.name);remove.onclick=()=>{
      saveQuantity(id,0);renderSelection();
      ($("#selected-list .line-name")||$(".selection-area .line-link")).focus();
      $("#enquiry-status").textContent=item.name+" removed.";
    };
    stepper.append(minus,input,plus);controls.append(stepper,remove);row.append(photo,copy,controls,error);list.append(row);
  }
  updateTotal();
}
const enquiryForm=$("#enquiry-form");
if(enquiryForm){
  const note=$("#enquiry-note"),delivery=$("#delivery"),status=$("#enquiry-status");
  try{note.value=sessionStorage.getItem(noteKey)||"";delivery.value=sessionStorage.getItem(deliveryKey)||""}catch{}
  if(!note.value&&params.get("topic")==="finish")note.value="Please send current finish or material samples for ";
  enquiryForm.addEventListener("input",()=>{
    note.setCustomValidity("");status.textContent="";
    try{sessionStorage.setItem(noteKey,note.value);sessionStorage.setItem(deliveryKey,delivery.value)}catch{}
  });
  enquiryForm.onsubmit=e=>{
    e.preventDefault();
    const invalid=$$("#selected-list input").find(input=>!validQuantity(input.value));
    if(invalid){invalid.focus();invalid.reportValidity();return}
    const items=Object.entries(selection);
    if(!items.length&&!note.value.trim()){note.setCustomValidity("Add a piece or write your question here.");note.reportValidity();return}
    const lines=["Rawasi — Soft Structure","Furniture enquiry","",...items.map(([id,n])=>n+" × "+catalogue[id].name+" — "+money(n*catalogue[id].amount))];
    if(items.length)lines.push("Illustrative subtotal: "+money(selectionTotal()),"Please confirm current price and availability.");
    if(note.value.trim())lines.push("",note.value.trim());
    if(delivery.value.trim())lines.push("","Delivery location: "+delivery.value.trim());
    const body=lines.join("\r\n");
    if(e.submitter?.value==="whatsapp"){
      window.open(whatsappUrl(body),"_blank","noopener");
      status.textContent="Your message is ready to review in WhatsApp.";
    }else if(e.submitter?.value==="download"){
      const url=URL.createObjectURL(new Blob([body],{type:"text/plain;charset=utf-8"}));
      const link=make("a");link.href=url;link.download="Rawasi furniture enquiry.txt";
      document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
      status.textContent="Enquiry downloaded.";
    }else{
      location.href="mailto:?subject="+encodeURIComponent("Rawasi furniture enquiry")+"&body="+encodeURIComponent(body);
      status.textContent="Choose your seller as the recipient in your email app. You can also download this enquiry.";
    }
  };
}
function refresh(){
  if(storageAvailable)selection=readSelection();
  if(product){
    const field=$("#qty");
    const latest=selection[productId]||1;
    if(Number(field.value)===lastSavedQuantity)field.value=latest;
    if(latest!==lastSavedQuantity)$("#save-message").textContent="";
    lastSavedQuantity=latest;
  }
  updateCount();syncProduct();renderSelection();
}
window.addEventListener("pageshow",event=>{
  refresh();
  const traversal=event.persisted || performance.getEntriesByType("navigation")[0]?.type==="back_forward";
  if(product && traversal){
    // History traversal can restore a prior form value after pageshow.
    setTimeout(()=>{
      $("#qty").value=selection[productId]||1;
      $("#qty").removeAttribute("aria-invalid");
      $("#save-message").textContent="";
      syncProduct();
    },0);
  }
});
window.addEventListener("storage",e=>{if(e.key===selectionKey||e.key===null)refresh()});
refresh();

const studioPiece = $("#studio-piece");
if (studioPiece) {
  const question = $("#studio-question");
  const chat = $("#topic-chat");
  function refreshDraft() {
    const greeting = "Hello Rawasi, I’m interested in " + studioPiece.value + ".";
    chat.href = whatsappUrl([greeting, question.value.trim()].filter(Boolean).join(" "));
  }
  function refreshPiece() {
    const photo = studioPiece.selectedOptions[0].dataset.photo;
    $("#studio-photo").src = "assets/" + photo + ".webp";
    refreshDraft();
  }
  studioPiece.addEventListener("change", refreshPiece);
  question.addEventListener("input", refreshDraft);
  window.addEventListener("pageshow", refreshPiece);
  refreshDraft();
}
$$(".segments,.gallery-choices").forEach(group=>{
  const buttons=[...group.querySelectorAll("button")];
  function syncTabs(){buttons.forEach(b=>{b.tabIndex=b.getAttribute("aria-pressed")==="true"?0:-1})}
  syncTabs();group.addEventListener("click",syncTabs);
  group.addEventListener("keydown",event=>{
    const index=buttons.indexOf(document.activeElement);
    if(index<0)return;
    const where={Home:0,End:buttons.length-1,ArrowLeft:(index+buttons.length-1)%buttons.length,ArrowRight:(index+1)%buttons.length};
    if(!Object.hasOwn(where,event.key))return;
    event.preventDefault();const next=buttons[where[event.key]];next.focus();next.click();
  });
});
const ribbon = $(".notice-ribbon");
if (ribbon) {
  const toggle = ribbon.querySelector(".ribbon-toggle");
  const motionToggle = ribbon.querySelector(".motion-toggle");
  function updateMotionControl() {
    motionToggle.hidden = !reduced.matches;
    motionToggle.textContent = document.body.classList.contains("motion-enabled") ? "Reduce animations" : "Play animations";
  }
  motionToggle.addEventListener("click", () => {
    document.body.classList.toggle("motion-enabled");
    updateMotionControl();
    document.dispatchEvent(new Event("motion-preference-change"));
  });
  reduced.addEventListener("change", updateMotionControl);
  updateMotionControl();
  toggle.hidden = false;
  ribbon.classList.add("is-ready");
  toggle.addEventListener("click", () => {
    const paused = ribbon.classList.toggle("is-paused");
    toggle.setAttribute("aria-label", paused ? "Resume announcements" : "Pause announcements");
    toggle.querySelector("img").src = "assets/tabler/player-" + (paused ? "play" : "pause") + ".svg";
  });
}

const deck = $(".note-deck");
if (deck) {
  const cards = [...deck.querySelectorAll(".note-card")];
  const controls = $(".note-tools");
  const counter = controls.querySelector(".note-count");
  let current = 0;
  let touchStart = null;
  let playing = !reduced.matches;
  let visible = false;
  let timer;
  const pauseButton = controls.querySelector(".note-pause");
  const noteSection = $("#testimonials");

  function updatePlayback() {
    clearInterval(timer);
    pauseButton.textContent = playing ? "Pause" : "Play";
    pauseButton.setAttribute("aria-label", playing ? "Pause customer notes" : "Play customer notes");
    counter.setAttribute("aria-live", playing ? "off" : "polite");
    if (playing && visible) timer = setInterval(() => showNote(1), 4500);
  }
  function pauseNotes() {
    if (!playing) return;
    playing = false;
    updatePlayback();
  }
  let playbackBeforePointer;
  pauseButton.addEventListener("pointerdown", () => { playbackBeforePointer = playing; });
  pauseButton.addEventListener("click", event => {
    playing = event.detail > 0 ? !playbackBeforePointer : !playing;
    updatePlayback();
  });
  noteSection.addEventListener("focusin", pauseNotes);
  noteSection.addEventListener("mouseenter", pauseNotes);
  const deckObserver = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    updatePlayback();
  }, { threshold: .3 });
  deckObserver.observe(noteSection);
  reduced.addEventListener("change", event => {
    if (event.matches && !motionAllowed()) pauseNotes();
  });
  document.addEventListener("motion-preference-change", () => {
    playing = motionAllowed();
    updatePlayback();
  });

  function showNote(direction) {
    const previous = cards[current];
    current = (current + direction + cards.length) % cards.length;
    cards.forEach((card, index) => {
      const depth = (index - current + cards.length) % cards.length;
      card.getAnimations().forEach(animation => animation.cancel());
      card.dataset.depth = String(depth);
      card.inert = depth !== 0;
      card.setAttribute("aria-hidden", String(depth !== 0));
    });
    const active = cards[current];
    counter.textContent = (current + 1) + " of " + cards.length;
    if (direction && motionAllowed()) {
      previous.animate([
        { zIndex: 4, transform: "translateX(0) rotate(0)", opacity: 1 },
        { zIndex: 4, transform: "translateX(" + (-direction * 30) + "%) rotate(" + (-direction * 7) + "deg) scale(.92)", opacity: 0 }
      ], { duration: 620, easing: "cubic-bezier(.4,0,.2,1)" });
      active.animate([
        { transform: "translateX(" + (direction * 8) + "%) rotate(" + (direction * 5) + "deg) scale(.94)" },
        { transform: "translateX(0) rotate(0) scale(1)" }
      ], { duration: 720, easing: "cubic-bezier(.16,1,.3,1)" });
    }
  }

  controls.hidden = false;
  deck.classList.add("is-ready");
  showNote(0);
  controls.querySelector(".note-prev").onclick = () => { pauseNotes(); showNote(-1); };
  controls.querySelector(".note-next").onclick = () => { pauseNotes(); showNote(1); };
  controls.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    pauseNotes();
    showNote(event.key === "ArrowRight" ? 1 : -1);
  });
  deck.addEventListener("touchstart", event => {
    touchStart = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  deck.addEventListener("touchcancel", () => { touchStart = null; });
  deck.addEventListener("touchend", event => {
    if (!touchStart) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - touchStart.clientX;
    const dy = touch.clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      pauseNotes();
      showNote(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

/* Motion is an enhancement: the page remains fully visible without script. */
if ("IntersectionObserver" in window && !reduced.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const element = entry.target;
      element.animate([
        { opacity: 0, transform: "translateY(26px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 760, easing: "cubic-bezier(.2,.7,.2,1)" });
      observer.unobserve(element);
    });
  }, { threshold: 0.12 });
  $$(".collection .section-head, .collection .piece-label, .room-folio h2, .plate-caption, .studio-preview-copy, .study-intro, .note-intro, .home-faq h2").forEach(element => revealObserver.observe(element));
}
if ("IntersectionObserver" in window && !reduced.matches) {
  const photoObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.animate([
        { clipPath: "inset(0 0 100% 0)", transform: "scale(1.04)" },
        { clipPath: "inset(0)", transform: "scale(1)" }
      ], { duration: 1000, easing: "cubic-bezier(.2,.7,.2,1)" });
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  $$(".room-folio .plate-photo img, .studio-preview-image img").forEach(image => photoObserver.observe(image));
}
