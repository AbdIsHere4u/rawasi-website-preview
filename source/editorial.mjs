import fs from "node:fs";

const contact = JSON.parse(fs.readFileSync(new URL("./contact.json", import.meta.url),"utf8").replace(/^\uFEFF/,""));
export const whatsappNumber = String(contact.whatsappNumber || "").replace(/[\s()+-]/g,"");
if (whatsappNumber && !/^[1-9]\d{6,14}$/.test(whatsappNumber)) throw new Error("Use a WhatsApp number in international format.");

export function chatLink(label,message,classes="button chat-button",attributes="") {
  const href="https://wa.me/"+whatsappNumber+"?text="+encodeURIComponent(message);
  return `<a class="${classes}" href="${href}" target="_blank" rel="noopener" ${attributes}>${label}</a>`;
}
export function contactNote(){
  return whatsappNumber?"Review your message in WhatsApp before sending.":"Preview mode. Choose a recipient in WhatsApp.";
}
export function icon(name) {
  return `<img class="outline-icon" src="assets/tabler/${name}.svg" width="24" height="24" alt="" aria-hidden="true">`;
}

export function announcement() {
  const items = ["Soft Structure is on view", "Explore two furnished room studies", "Ask the studio about finish samples"];
  const run = `<span class="ribbon-run">${items.map(item=>`<span>${item}</span>`).join("")}</span>`;
  return `<aside class="notice-ribbon" aria-label="Studio announcements">
    <span class="sr-only">${items.join(". ")}.</span>
    <div class="ribbon-window" aria-hidden="true"><div class="ribbon-track">${run.repeat(6)}</div></div>
    <span class="ribbon-static" aria-hidden="true">${items.map(item=>`<span>${item}</span>`).join("")}</span>
    <button type="button" class="motion-toggle" hidden>Play animations</button>
    <button type="button" class="ribbon-toggle" aria-label="Pause announcements" hidden>${icon("player-pause")}</button>
  </aside>`;
}

export function roomSpread() {
  const settings = [
    {id:"living",title:"The low lounge",link:"Explore the living room",alt:"Olive velvet seating and a pale stone coffee table in a sunlit lounge",copy:"Fold and Ledge keep the centre of the room low, with walnut along the wall."},
    {id:"dining",title:"Dinner for two",link:"Explore the dining room",alt:"A pair of curved ash chairs drawn up to a stone dining table",copy:"A pair of Arc chairs draws a warm curve around the stone tabletop."}
  ];
  return `<section class="room-folio section" id="rooms" aria-labelledby="rooms-title">
    <h2 id="rooms-title">Room <em>studies</em></h2>
    <div id="room-spread">${settings.map(room=>`<a class="room-plate" href="rooms.html#${room.id}">
      <div class="plate-photo"><img src="assets/${room.id}-room.webp" alt="${room.alt}" loading="lazy"></div>
      <div class="plate-caption"><h3>${room.title}</h3><p>${room.copy}</p><span>${room.link}</span></div>
    </a>`).join("")}</div></section>`;
}

export function comparison(){
 const rows = [
   ["Seat","Foam or fibre inside a fitted cover","A sheet of fabric or leather under tension"],
   ["Support","A padded shell or cushions","An exposed frame carries the sling"],
   ["Feel","Cushioning around the body","A seat that gives with your weight"],
   ["Fit check","Seat depth and arm height","Sling tension and frame clearance"]
 ];
 return `<section id="comparison" class="chair-study section" aria-labelledby="chair-title">
   <header class="study-intro"><h2 id="chair-title">Compare <em>lounge chairs</em></h2><p>A closer look at two ways to build a seat.</p></header>
   <table class="chair-matrix"><caption class="sr-only">Construction and fit of upholstered and sling lounge chairs</caption>
     <colgroup><col class="feature-column"><col><col></colgroup>
     <thead><tr><td></td>${[["upholstered","Upholstered"],["sling","Sling"]].map(([id,label])=>`<th scope="col"><span class="chair-photo ${id}"><img src="assets/lounge-comparison.webp" alt="" loading="lazy"></span><span>${label}</span></th>`).join("")}</tr></thead>
     <tbody>${rows.map(([label,left,right])=>`<tr><th scope="row">${label}</th><td>${left}</td><td>${right}</td></tr>`).join("")}</tbody>
   </table></section>`;
}

export function testimonials(){
 const notes = [
   ["Maya","Fold lounge chair","fold","Seeing Fold beside the coffee table helped me judge how low I wanted the seating to feel."],
   ["Samir","Arc dining chair","arc","The close-up of the ash answered my first question. The next was how many chairs would fit at our table."],
   ["Nour","Ledge coffee table","ledge","It was the edge of the table that caught my eye. I wanted to see how the stone bands ran through the top."]
 ];
 return `<section class="note-section section" id="testimonials" aria-labelledby="notes-title" aria-roledescription="carousel">
   <div class="note-intro"><h2 id="notes-title">Customer <em>notes</em></h2><p>Illustrative customer stories.</p>
     <div class="note-tools" hidden><button class="note-pause" type="button" aria-label="Pause customer notes">Pause</button><button class="note-prev" type="button" aria-label="Previous note">${icon("chevron-left")}</button>
       <span class="note-count" aria-live="polite" aria-atomic="true">1 of ${notes.length}</span>
       <button class="note-next" type="button" aria-label="Next note">${icon("chevron-right")}</button></div></div>
   <div class="note-deck">${notes.map(([name,piece,id,quote],i)=>`<figure class="note-card" role="group" aria-roledescription="slide" aria-label="${i+1} of ${notes.length}">
     <blockquote>“${quote}”</blockquote><figcaption><img src="assets/${id}-detail.webp" alt="" loading="lazy">
     <span><strong>${name}</strong>${piece}</span></figcaption></figure>`).join("")}</div></section>`;
}
export function faq(){
 const questions = [
   ["fold", "Will Fold get around my hallway corner?", "Measure the clear doorway width, then the distance to the wall opposite. Send both measurements and a photo of the turn so the studio can check them against Fold’s packed dimensions."],
   ["ledge", "Will my Ledge table have these exact stone bands?", "Travertine varies from slab to slab. Ask for a photograph of the actual top and both supports if you want to match the grain to your room."],
   ["arc", "How many Arc chairs will fit at my table?", "Measure between the table legs as well as along the tabletop. Share both lengths and the number of seats you need. Ask the studio to confirm Arc’s widest point and the clearance for pulling each chair out."],
   ["span", "Can I get a delivered price for Span?", "Send your city, floor and lift access. Ask for the current cabinet price, delivery charge and lead time together."]
 ];
 return `<section class="home-faq section" id="faq" aria-labelledby="faq-title">
   <div><h2 id="faq-title">Before you <br><em>choose</em></h2></div>
   <div class="buyer-questions">${questions.map(([id,question,answer],i)=>`<details class="buyer-question" name="buyer-question" ${i===0?"open":""}>
     <summary><span class="question-symbol">${icon({fold:"ruler-measure",ledge:"layers-intersect",arc:"armchair",span:"truck-delivery"}[id])}</span><span>${question}</span></summary>
     <p>${answer}</p></details>`).join("")}</div></section>`;
}
export function conversation(catalogue){
 const defaultQuestion = "Could you confirm the current price and availability?";
 const firstPiece = Object.values(catalogue)[0].name;
 return `<section class="studio-contact" id="contact" aria-labelledby="contact-title">
   <div class="contact-image"><img id="studio-photo" src="assets/fold-campaign.webp" alt="" loading="lazy"></div>
   <div class="contact-desk">
     <h2 id="contact-title">Ask the <em>studio</em></h2>
     <div class="composer">
       <label for="studio-piece">Which piece?</label>
       <select class="form-select" id="studio-piece">${Object.entries(catalogue).map(([id,p])=>`<option data-photo="${id}-campaign">${p.name}</option>`).join("")}<option data-photo="material-table">Soft Structure collection</option></select>
       <label for="studio-question">Your question</label>
       <textarea id="studio-question" rows="2" maxlength="1500">${defaultQuestion}</textarea>
       ${chatLink("Open WhatsApp",`Hello Rawasi, I’m interested in ${firstPiece}. ${defaultQuestion}`,"button chat-button",'id="topic-chat"')}
       <p class="contact-note">${contactNote()}</p>
     </div>
   </div></section>`;
}
export const details={
 fold:{headline:"Where velvet turns the corner",story:"The double seam follows the arm in one unbroken curve. Below it, dark ash runners draw a fine line between the chair and the floor.",finish:"Olive velvet",base:"Dark ash runners"},
 ledge:{headline:"A soft edge in solid stone",story:"The rounded top reveals a second drawing along its edge. Pale bands continue down the twin supports, giving the low table its weight.",finish:"Ivory travertine",base:"Twin stone supports"},
 span:{headline:"A line across three doors",story:"The uninterrupted face lets the walnut do the drawing. A recessed plinth gives the long cabinet a fine shadow line at floor level.",finish:"Natural walnut",base:"Recessed plinth"},
 arc:{headline:"The curve behind the seat",story:"Light follows the grain around the backrest. The open space below brings a little air to the outline when several chairs sit together.",finish:"Red-brown ash",base:"Curved timber legs"}
};
