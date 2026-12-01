import fs from "node:fs";
import {announcement, roomSpread, icon, chatLink, contactNote, comparison, testimonials, faq, conversation, details, whatsappNumber} from "./editorial.mjs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const source = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(source);
const catalogue = JSON.parse(fs.readFileSync(path.join(source,"pieces.json"),"utf8").replace(/^\uFEFF/,""));

function navLinks(current, illustrated=false) {
 const links=[["Collection","index.html#collection","collection"],["Room studies","rooms.html","rooms"],["Studio","studio.html","studio"],["Buying guide","enquiries.html#guide","guide"]];
 return links.map(([name,href,key])=>`<a href="${href}"${key===current?' aria-current="page"':''}>${illustrated?icon({collection:"layout-grid",rooms:"armchair-2",studio:"palette",guide:"book-2"}[key]):""}<span>${name}</span></a>`).join("\n");
}

function header(current) {
 return `<a class="skip" href="#main">Skip to content</a>
<header class="mast"><a class="wordmark" href="index.html" aria-label="Rawasi home">Rawasi</a>
<nav class="wide-nav" aria-label="Main navigation">${navLinks(current)}</nav>
<div class="mast-tools"><a href="index.html#contact" class="mast-chat">Ask the studio</a><a class="bag" href="enquiries.html#selection"><span>Selection</span><span class="count" data-count>0</span></a>
<button class="menu-toggle" aria-controls="mobile-nav" aria-expanded="false"><span class="menu-glyph" aria-hidden="true"></span><span>Menu</span></button></div>
<nav class="mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden>${navLinks(current,true)}<div class="menu-utilities"><a href="index.html#contact">Ask the studio</a><a href="index.html#faq">Buyer questions</a></div></nav></header>`;
}

function footer(){
 return `<footer><div class="footer-top"><div><a class="wordmark" href="index.html" aria-label="Rawasi home">Rawasi</a><p>Furniture for living and dining.</p></div><nav aria-label="Explore"><h2>Explore</h2><a href="index.html#collection">Collection</a><a href="rooms.html">Room studies</a><a href="studio.html">About Rawasi</a><a href="index.html#comparison">Chair comparison</a></nav><nav aria-label="Buyer support"><h2>Buyer support</h2><a href="enquiries.html#selection">Your selection</a><a href="enquiries.html#guide">Buying guide</a><a href="index.html#faq">FAQ</a><a href="index.html#testimonials">Customer notes</a><a href="index.html#contact">WhatsApp enquiries</a></nav></div><div class="footer-base"><span>Rawasi · Soft Structure</span><a href="#top">Back to top</a></div></footer>`;
}

function page(title,desc,current,content) {
 return `<!doctype html>
<html lang="en" data-type="product"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f8f3e7"><meta name="page-type" content="product"><meta name="site-kind" content="other">
<title>${title} — Rawasi</title><meta name="description" content="${desc}">
<link rel="icon" href="assets/favicon.svg"><link rel="preload" as="font" type="font/ttf" href="assets/instrument-regular.ttf" crossorigin>
<link rel="stylesheet" href="collection.css"><link rel="stylesheet" href="atelier.css"><link rel="stylesheet" href="lookbook.css"><link rel="stylesheet" href="presence.css?v=2"><script defer src="collection.js?v=2"></script></head>
<body id="top" data-whatsapp="${whatsappNumber}">${header(current)}<main id="main">${content}</main>${footer()}
<script type="application/json" id="catalogue-data">${JSON.stringify(Object.fromEntries(Object.entries(catalogue).map(([id,p])=>[id,{name:p.name,price:p.price,amount:p.amount}])) )}</script>
</body></html>`;
}

function img(file,alt,cls="",priority="lazy") {return `<img src="assets/${file}.webp" alt="${alt}"${cls?` class="${cls}"`:""} ${priority==="high"?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;}

function card(id,from="collection"){
 const p=catalogue[id];return `<a class="piece" href="${id}.html?from=${from}"><div class="piece-photo">${img(id,"")}</div><div class="piece-label"><span>${p.name}</span><small>${p.price}</small></div></a>`;
}

function listPieces(ids,from) {
 return ids.map(id=>`<a class="inventory-row" href="${id}.html?from=${from}">${img(id,"")}<span>${catalogue[id].name}</span><small>${catalogue[id].price}</small></a>`).join("\n");
}

function home() {
 return `<section class="campaign" aria-labelledby="campaign-title"><picture><source media="(max-width: 680px)" srcset="assets/campaign-phone.webp">${img("campaign-wide","Olive velvet Fold chair in a terracotta room lit by a diagonal shaft of sunlight","","high")}</picture>
<div class="campaign-copy"><h1 id="campaign-title"><span class="line"><span>Soft</span></span> <span class="line"><em>Structure</em></span></h1><p>Four pieces for living and dining,<br>in velvet, stone and wood.</p><a class="button butter" href="#collection">Browse pieces</a></div></section>
${announcement()}
<section class="section collection" id="collection"><div class="section-head"><h2>Objects to <em>live with</em></h2><p>Four pieces, considered together or chosen one at a time.</p></div><div class="piece-grid">${Object.keys(catalogue).map(id=>card(id)).join("\n")}</div></section>
${roomSpread()}
<section class="studio-preview section" id="materials"><div class="studio-preview-image">${img("material-table","Velvet, wood and travertine samples arranged on a worktable")}</div><div class="studio-preview-copy"><h2>Made for the <em>way you live.</em></h2><p>Rawasi brings together furniture with inviting forms and expressive materials. Ask us about a finish, a measurement, or the pieces you have in mind.</p><a href="studio.html" class="button">Explore the studio</a></div></section>
${comparison()}
${testimonials()}
${faq()}
${conversation(catalogue)}`;
}

function rooms() {
 return `<div class="page-intro section"><h1>Room <em>studies</em></h1><p>Two settings for Soft Structure. Choose a room to see the pieces, their proportions and the surfaces they share.</p><div class="anchor-nav"><a href="#living">Living room</a><a href="#dining">Dining room</a></div></div>
${[{id:"living",title:"The living room",image:"living-room",alt:"Fold, Ledge and Span in a sunlit living room",copy:"The low seat and oval table leave a clear sightline to the sideboard. Pale stone picks up the light between the darker timber and velvet.",pieces:["fold","ledge","span"]},{id:"dining",title:"The dining room",image:"dining-room",alt:"Two curved Arc chairs at a stone dining table with the Span sideboard along an olive wall",copy:"Bent ash brings a curved line to the table. The walnut sideboard keeps the same warm register across the room.",pieces:["arc","span"]}].map(room=>`<section class="room-study section" id="${room.id}"><div class="room-large">${img(room.image,room.alt)}</div><div class="room-study-info"><div><h2>${room.title}</h2><p>${room.copy}</p></div><div class="room-inventory"><h3>Pieces in this room</h3>${listPieces(room.pieces,room.id)}${chatLink("Ask about this room","Hello Rawasi, I’m interested in the "+room.id+" room study, including "+room.pieces.map(id=>catalogue[id].name).join(", ")+". Could we discuss these pieces?","line-link room-chat")}</div></div></section>`).join("\n")}`;
}

function studio() {
 return `<section class="studio-opening section"><div><h1>About <em>Rawasi</em></h1><p>Rawasi brings low seating, sculptural tables and warm woods into one residential collection. In Soft Structure, olive velvet sits beside pale travertine, while walnut and bent ash bring two distinct grains to the room.</p><a class="button" href="#library">Explore materials</a></div>${img("material-table","Olive upholstery, stone and timber samples on the studio worktable","","high")}</section>
<section id="library" class="library section"><div class="section-head"><h2>Material library</h2><p>Choose a surface to see its detail and the piece it belongs to.</p></div>
<div class="library-layout"><div class="changing-photo" id="surface-photo">${img("fold-detail",catalogue.fold.detailAlt)}</div>
<div class="surface-list">${Object.entries(catalogue).map(([id,p],i)=>`<div class="surface"><h3><button aria-controls="surface-${id}" aria-expanded="${i===0}" data-material="${id}"><span>${p.surface}</span><span class="plus" aria-hidden="true"></span></button></h3><div class="surface-body" id="surface-${id}"${i?" hidden":""}><p>${p.detailAlt}.</p><a class="line-link" href="${id}.html?from=studio">Explore ${p.name}</a></div></div>`).join("\n")}</div></div></section>
<section class="help-band"><h2>Choosing a finish?</h2><p>Ask for a current swatch, stone sample or finish reference before settling on a piece.</p>${chatLink("Ask about finishes","Hello Rawasi, could you share a current finish sample?","button butter")}</section>`;
}

function product(id){
 const p=catalogue[id],rid=p.room==="Dining room"?"dining":"living";const detail=details[id];const [name,...kind]=p.name.split(" ");const views=[["Studio",id+"-campaign",p.wholeAlt],["Surface",id+"-detail",p.detailAlt],["In the room",rid+"-room",p.room+" setting featuring the "+p.name]];
 return `<div class="product-section section" data-product="${id}"><nav class="crumb" aria-label="Breadcrumb"><a id="return-link" href="index.html#collection">Collection</a><span aria-hidden="true">/</span><span>${p.name}</span></nav>
<div class="product-layout"><div class="gallery"><div class="gallery-stage"><div class="changing-photo" id="product-photo">${img(id+"-campaign",p.wholeAlt,"","high")}</div><button class="glass zoom-open" id="zoom-open" aria-haspopup="dialog" aria-label="Enlarge product photograph">Enlarge</button></div>
<div class="gallery-choices glass" role="group" aria-label="Photograph views">${views.map(([label,file,alt],i)=>`<button data-file="${file}" data-alt="${alt}" aria-pressed="${i===0}">${label}</button>`).join("")}</div></div>
<div class="product-copy"><h1><span>${name}</span> <em>${kind.join(" ")}</em></h1><p class="price">${p.price}</p><p class="description">${p.description}</p>
<div class="finish-sample">${img(id+"-detail","")}<div><strong>${detail.finish}</strong><span>${detail.base}</span></div></div>
<div class="purchase"><div class="purchase-controls"><label for="qty">Quantity</label><div class="stepper"><button data-step="-1" aria-label="Decrease quantity">−</button><input id="qty" autocomplete="off" required aria-describedby="save-message" type="number" inputmode="numeric" min="1" max="99" value="1"><button data-step="1" aria-label="Increase quantity">+</button></div></div>${chatLink("Ask on WhatsApp","Hello Rawasi, I’m interested in 1 × "+p.name+". Could you confirm price and availability?","button chat-button",'id="piece-chat"')}<p class="save-message" id="save-message" role="status"></p></div>
<div class="save-row"><button class="line-link" id="add-piece">Add to selection</button><small>${contactNote()}</small></div>
<details class="disclosure"><summary>Measurements & fit</summary><p>${p.fit} Ask for confirmed dimensions in your enquiry.</p></details>
<details class="disclosure"><summary>Price & availability</summary><p>This concept price is illustrative. Request a current quote, stock status and delivery estimate for your location.</p></details></div></div></div>
<dialog class="photo-viewer" id="photo-viewer" aria-label="${p.name} photo viewer"><div class="viewer-bar"><span>${p.name}</span><div class="viewer-tools"><button id="viewer-zoom" aria-pressed="false">Zoom in</button><button id="viewer-close" autofocus>Close</button></div></div><div class="viewer-image" tabindex="0" role="region" aria-label="Product photograph"></div><div class="viewer-controls glass"><button id="viewer-prev">Previous</button><span id="viewer-label" aria-live="polite">Studio</span><button id="viewer-next">Next</button></div></dialog>
<section class="material-portrait section"><div><h2>${detail.headline}</h2><p>${detail.story}</p>${chatLink("Ask about this finish","Hello Rawasi, could you share a current finish sample for the "+p.name+" in "+detail.finish+"?","line-link")}</div>${img(id+"-detail",p.detailAlt)}</section>
${id==="fold"?comparison():""}
<section class="related section"><div class="section-head"><h2>Alongside ${p.name.split(" ")[0]}</h2><a class="line-link" href="rooms.html#${rid}">See the ${rid} room</a></div><div class="piece-grid related-grid">${Object.keys(catalogue).filter(k=>k!==id).map(k=>card(k)).join("")}</div></section>`;
}

function enquiries(){
 return `<div class="enquiry-page section"><div class="page-heading"><h1>Your <em>enquiry</em></h1><p>Gather the pieces you like and prepare a brief for the seller.</p></div><div class="enquiry-layout">
<section id="selection" class="selection-area"><h2>Your selection</h2><div id="selected-list"></div><div id="subtotal" hidden></div><a class="line-link" href="index.html#collection">Browse collection</a></section>
<section id="draft" class="draft-area"><h2>Enquiry details</h2><form id="enquiry-form"><label for="enquiry-note">What would you like to know?</label><textarea id="enquiry-note" name="note" rows="4" maxlength="2000" placeholder="Measurements, finishes or questions about your room"></textarea>
<label for="delivery">Delivery location <span>(optional)</span></label><input id="delivery" name="location" type="text" maxlength="120" placeholder="City or region" autocomplete="address-level2">
<p class="form-note">Your WhatsApp draft includes the pieces, quantities, notes and delivery location. ${contactNote()}</p><div class="draft-actions"><button type="submit" name="action" value="whatsapp" class="button chat-button">Continue to WhatsApp</button><button type="submit" name="action" value="email" class="button outline">Open email draft</button><button type="submit" name="action" value="download" class="button outline">Download enquiry</button></div><p id="enquiry-status" role="status"></p></form></section></div></div>
<section class="guide section" id="guide"><div><h2>Buying <em>guide</em></h2><p>A few details to settle before you order.</p></div><div>${[["What should I measure?","Measure the space where the piece will sit and the narrowest point on its delivery route. Ask for the overall dimensions, clearance and packed size of each piece."],["How do I confirm a finish?","Include the piece name and finish in your notes. Ask the seller for a current material sample or an image in natural light."],["Are prices and availability confirmed?","This is a concept collection with illustrative USD prices. Ask the seller to confirm the price, available quantity and lead time for your selection."],["How do delivery and returns work?","Include your city or region and any access constraints. Request a written delivery estimate and the seller’s terms for damage, exchanges and returns before ordering."],["What happens to my enquiry?","Your selection is saved in this browser. Your notes stay in this tab. You can review the prepared message in WhatsApp or your email app before sending it."]].map(([q,a])=>`<details class="disclosure"><summary>${q}</summary><p>${a}</p></details>`).join("")}</div></section>`;
}

const pages = [
 ["index","Soft Structure","Discover four furniture pieces in velvet, travertine, walnut and ash.","",home()],
 ["rooms","Room studies","Explore two furnished rooms and the pieces shown in each.","rooms",rooms()],
 ["studio","The studio","Explore the material library behind the Soft Structure collection.","studio",studio()],
 ["enquiries","Your enquiry","Adjust quantities, prepare an enquiry and read the furniture buying guide.","",enquiries()],
 ...Object.entries(catalogue).map(([id,p])=>[id,p.name,p.description,"collection",product(id)])
];
for (const [slug,title,description,current,content] of pages) {
 fs.writeFileSync(path.join(root,slug+".html"),page(title,description,current,content));
}
