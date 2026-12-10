const buckets=[
{id:"0-30",label:"0–30 days",note:"Just billed",w:3,c:"#1F8A70",fg:"#fff",
 pts:["Confirm the clearinghouse accepted the claim and the payer acknowledged it.","Fix any rejections right away and resubmit.","Don’t call the payer yet. Most claims are still being processed."]},
{id:"31-60",label:"31–60 days",note:"First follow-up",w:3,c:"#E3A400",fg:"#14232B",
 pts:["Check claim status on the payer portal.","If there’s no status or no payment, call the payer.","Confirm receipt, processed date, and any denial reason."]},
{id:"61-90",label:"61–90 days",note:"Escalate",w:3,c:"#D2571F",fg:"#fff",
 pts:["Call the payer and request reprocessing, or file an appeal for denials.","Check how close the claim is to the payer’s timely filing and appeal deadlines.","Escalate to your team lead if the payer gives no clear answer."]},
{id:"90+",label:"90+ days",note:"Highest priority",w:4,c:"#B3261E",fg:"#fff",
 pts:["Work these first. Deadlines can end your right to payment.","Gather proof of timely filing and clinical records for appeals.","Get supervisor approval before any adjustment or write-off."]}];
const bar=document.getElementById("bar"),panel=document.getElementById("bucketPanel");
function pick(b){
 bar.querySelectorAll("button").forEach(x=>x.setAttribute("aria-selected",x.dataset.id===b.id));
 panel.style.setProperty("--c",b.c);
 panel.innerHTML=`<h3>${b.label}: ${b.note}</h3><ul>${b.pts.map(p=>`<li>${p}</li>`).join("")}</ul>`;
}
buckets.forEach(b=>{
 const el=document.createElement("button");
 el.type="button";el.role="tab";el.dataset.id=b.id;
 el.style.cssText=`--w:${b.w};--c:${b.c};--fg:${b.fg}`;
 el.innerHTML=`${b.label}<span>${b.note}</span>`;
 el.onclick=()=>pick(b);bar.appendChild(el);
});
pick(buckets[1]);

const calls={
"1":{ask:["What deductible amount was applied to this claim, and what is the plan’s deductible for this benefit year?","How much of the deductible has been met as of the date of service, and how much remains?","Did an earlier claim use up the deductible in a way that changes how this claim was processed?"],
 confirm:"Confirm the patient responsibility amount so it can be posted and moved to the patient."},
"4":{ask:["Which procedure code and modifier combination was rejected, and on which claim line?","Is the modifier invalid for that code, missing, or in conflict with another line?","Does the payer accept a corrected claim, or does it require a reconsideration or appeal?"],
 confirm:"Confirm the corrected claim deadline and how to submit it."},
"16":{ask:["Which exact field, document, or piece of information is missing or invalid?","Which remark codes (RARC) came with this denial?","Can the information be given by phone, or must it go as a corrected claim, fax, or portal upload?"],
 confirm:"Confirm where to send the information and the deadline."},
"18":{ask:["Which original claim number and processed date does the payer treat this as a duplicate of?","What is the status of that original claim: paid, denied, or pending?","If the original was denied, what was the reason, and can it be reconsidered?"],
 confirm:"Confirm whether this claim can be closed as a duplicate or needs the original reopened."},
"22":{ask:["Which payer is on file as primary for this member on the date of service, and from what date?","When was the coordination of benefits record last updated, and how?","Can you give the other payer’s name, address, and member ID?","Does this payer need the primary EOB before it will process the claim?"],
 confirm:"Confirm the correct billing order and what to attach when billing the secondary."},
"27":{ask:["What are the member’s coverage effective and termination dates?","Is there a reinstatement or retroactive eligibility update pending?","Is other active coverage or a new member ID on file for the date of service?"],
 confirm:"Confirm the eligibility dates and the correct member ID."},
"29":{ask:["What is the timely filing limit for this plan and claim type, and is it counted from the date of service or the discharge date?","On what date did the payer receive the original claim?","Which proof of timely filing do you accept (clearinghouse acceptance report, payer acknowledgment, earlier denial)?","What is the deadline and process for a timely filing appeal?"],
 confirm:"Confirm the appeal address or portal and the deadline."},
"45":{ask:["What allowed amount was applied to this claim line, and which fee schedule or contract rate was used?","Is this a contractual write-off with no patient liability for the difference?","If the allowed amount looks wrong, what is the dispute or contract review process?"],
 confirm:"Confirm the allowed amount so the contractual adjustment can be posted correctly."},
"50":{ask:["Which medical policy or criteria was used for this denial?","Which diagnosis or clinical information did the reviewer expect to see?","Can this be appealed, and which records must be attached?","Is a peer-to-peer review available, and by what date?"],
 confirm:"Confirm the appeal deadline and where to send it."},
"96":{ask:["Which service or charge line is treated as non-covered?","Which plan exclusion or benefit rule applies?","Can you send the benefit details or policy wording?","Is there an appeal option, or another coverage to bill?"],
 confirm:"Confirm whether the balance can be billed to the patient under the contract."},
"97":{ask:["Which procedure was this service bundled with, and on which claim line?","Which payer edit or bundling rule applied?","Would a modifier or supporting records allow separate payment?"],
 confirm:"Confirm whether a corrected claim or an appeal is needed, and the deadline."},
"109":{ask:["Which payer or contractor is responsible for this member and plan on the date of service?","What are the correct payer ID, claims address, and filing limit?","Is this plan delegated or carved out to another entity?"],
 confirm:"Confirm the payer name and ID to bill, and the filing limit that now applies."},
"119":{ask:["What is the benefit maximum for this service, and does it apply per calendar year, benefit year, or lifetime?","How many visits or dollars have been used, and which dates of service were counted?","Can the accumulator be reviewed if earlier claims were counted incorrectly?"],
 confirm:"Confirm whether the denial stands and who is responsible for the balance."},
"151":{ask:["Which level of service did the payer approve, and which billed level was it reduced from?","What documentation does the reviewer need to support the billed level?","Is there a reconsideration or appeal process, and which records must be attached?"],
 confirm:"Confirm the appeal deadline and submission method."},
"197":{ask:["Was authorization required for this service, place of service, and date?","Is an authorization on file, and do its number, dates, units, and provider match this claim?","If none is on file, will the payer accept retro-authorization or an appeal, and by what date?","Which department handles authorization appeals, and how do I reach them?"],
 confirm:"Confirm the authorization number, if any, and the deadline for retro-authorization or appeal."},
"204":{ask:["Which plan exclusion or benefit makes this service not covered?","What plan and benefits were in effect on the date of service?","Is there an exception or appeal process, and can the benefit details be sent in writing?"],
 confirm:"Confirm whether the patient can be billed under the contract."},
"B7":{ask:["What provider enrollment or certification issue does the payer have on file for the rendering or billing provider?","Which NPI, taxonomy, and service location does the payer have on record?","What must be corrected, and does this claim need to be resubmitted afterward?"],
 confirm:"Confirm which team corrects the enrollment and whether the claim can be corrected and resubmitted."}};
function callTemplate(d){
 const c=calls[d.code]||{ask:["What is the exact reason for this denial?","What is needed to correct, reprocess, or appeal?"],confirm:"Confirm the next step and the deadline."};
 return `CALL TEMPLATE: CARC ${d.code} (${d.title})
Payer: 
Claim #: 
DOS: 
Spoke with: 
Call ref #: 

Opening
"I’m calling about claim # ___ for date of service ___. The remittance shows denial code ${d.code}: ${d.title}. I need to review this denial with you."

Ask the payer
${c.ask.map(x=>"- "+x).join("\n")}

Before you end the call
- ${c.confirm}
- Get the call reference number.

Outcome: 
Action taken: 
Next follow-up date: `;
}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const searchInput=document.getElementById("search"),result=document.getElementById("denialResult"),msg=document.getElementById("searchMessage"),rows=document.getElementById("denialRows");
const normCode=v=>v.toUpperCase().replace(/\s/g,"").replace(/^(CARC-?)?(CO|PR|OA|PI|CR)?-?/,"");
function renderRows(list){
 rows.innerHTML=list.map(d=>`<tr><td><button type="button" class="codebtn" data-code="${esc(d.code)}">${esc(d.code)}</button></td><td>${esc(d.title)}</td><td>${esc(d.action[0])}</td></tr>`).join("");
}
function renderResult(d){
 const li=a=>a.map(x=>`<li>${esc(x)}</li>`).join("");
 result.innerHTML=`<p class="pill">CARC ${esc(d.code)}</p><h3>${esc(d.title)}</h3>
 <p><b>Denial reason:</b> ${esc(d.reason)}</p>
 <div class="grid2"><div class="detail"><h4>Corrective action</h4><ul>${li(d.action)}</ul></div>
 <div class="detail"><h4>Preventive action</h4><ul>${li(d.prevent)}</ul></div></div>
 <div class="detail"><h4>Payer call template</h4><pre id="callText">${esc(callTemplate(d))}</pre>
 <button type="button" id="copyCall">Copy call template</button><span id="copiedCall" role="status"></span></div>
 <p class="notice">This is general training guidance. Review the full CARC and remark code combination, payer policy, contract, deadlines, and your client’s SOP before acting.</p>`;
 result.classList.add("show");
 result.scrollIntoView({block:"nearest"});
}
function searchDenial(v){
 const q=v.trim();
 result.classList.remove("show");msg.textContent="";
 if(!q){msg.textContent="Enter a denial code or keyword.";return;}
 const n=normCode(q);
 let found=n&&denialData.find(d=>d.code.toUpperCase()===n);
 if(!found){
  const words=q.toLowerCase().split(/[\s,-]+/).filter(w=>w.length>1);
  const hits=denialData.map(d=>{const t=(d.code+" "+d.title+" "+d.reason+" "+d.terms).toLowerCase();return{d,s:words.filter(w=>t.includes(w)).length};})
   .filter(x=>x.s).sort((a,b)=>b.s-a.s);
  if(hits.length&&(hits.length===1||hits[0].s>hits[1].s))found=hits[0].d;
  else if(hits.length){msg.textContent="Several codes match. Select one from the list below, or use a more specific keyword.";renderRows(hits.map(x=>x.d));return;}
 }
 renderRows(denialData);
 if(found){msg.textContent=`Showing details for code ${found.code}.`;renderResult(found);}
 else msg.textContent="No matching code in this reference. Check the code and its remark codes, or consult the payer or an official code list.";
}
document.getElementById("denialForm").addEventListener("submit",e=>{e.preventDefault();searchDenial(searchInput.value);});
rows.addEventListener("click",e=>{const b=e.target.closest("button[data-code]");if(b){searchInput.value=b.dataset.code;searchDenial(b.dataset.code);}});
result.addEventListener("click",async e=>{
 if(e.target.id!=="copyCall")return;
 const m=document.getElementById("copiedCall");
 try{await navigator.clipboard.writeText(document.getElementById("callText").textContent);m.textContent=" Copied";}
 catch{m.textContent=" Copy failed. Select the text and copy it manually.";}
});
renderRows(denialData);

document.getElementById("copy").onclick=async()=>{
 const m=document.getElementById("copied");
 try{await navigator.clipboard.writeText(document.getElementById("note").textContent);m.textContent=" Copied";}
 catch{m.textContent=" Copy failed. Select the text and copy it manually.";}
};

const quiz=[
{q:"A claim was billed 25 days ago and shows no payer response. What do you do first?",
 o:["Call the payer right away","Check the clearinghouse report and payer portal","Write off the balance","Rebill the claim"],a:1,
 e:"At 25 days the claim is usually still processing. Confirm it was accepted and received before calling."},
{q:"A remittance shows CO-45. What is the correct action?",
 o:["Bill the patient the difference","Appeal the denial","Apply a contractual adjustment","Send a corrected claim"],a:2,
 e:"CO-45 is the amount above the contracted rate. It’s adjusted off, not billed to the patient."},
{q:"A claim is denied CO-29. What do you look for first?",
 o:["Proof of timely filing","The patient’s phone number","A new authorization","The fee schedule"],a:0,
 e:"Timely filing appeals depend on proof of the original submission, such as the clearinghouse acceptance report."},
{q:"Which item must be in every call note?",
 o:["The rep’s opinion of the claim","A call reference number and next follow-up date","The payer’s phone menu options","The patient’s address"],a:1,
 e:"The reference number proves the call happened, and the follow-up date keeps the account moving."}];
let i=0,score=0;const box=document.getElementById("quizBox");
function show(){
 if(i>=quiz.length){box.innerHTML=`<p><b>You scored ${score} out of ${quiz.length}.</b></p><button class="next" type="button" id="again">Try again</button>`;
  document.getElementById("again").onclick=()=>{i=0;score=0;show();};return;}
 const k=quiz[i];
 box.innerHTML=`<p><b>Question ${i+1} of ${quiz.length}</b></p><p>${k.q}</p>`+
  k.o.map((t,n)=>`<button class="opt" type="button" data-n="${n}">${t}</button>`).join("")+`<p class="fb" role="status"></p>`;
 box.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
  const n=+b.dataset.n;if(n===k.a)score++;
  box.querySelectorAll(".opt").forEach(x=>{x.disabled=true;if(+x.dataset.n===k.a)x.classList.add("right");});
  if(n!==k.a)b.classList.add("wrong");
  box.querySelector(".fb").innerHTML=(n===k.a?"Correct. ":"Not quite. ")+k.e+` <button class="next" type="button" id="nx">${i+1<quiz.length?"Next question":"See score"}</button>`;
  document.getElementById("nx").onclick=()=>{i++;show();};
 });
}
show();

const motionBtn=document.getElementById("motion");
motionBtn.addEventListener("click",()=>{
 const still=document.body.classList.toggle("still");
 motionBtn.setAttribute("aria-pressed",String(still));
 motionBtn.textContent=still?"Play background":"Pause background";
});

/* Nature background: your photos first, built-in scenes if none are found */
const photos=["images/nature1.jpg","images/nature2.jpg","images/nature3.jpg","images/nature4.jpg","images/nature5.jpg"];
function scene(sky1,sky2,sun,far,mid,near){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky1}"/><stop offset="1" stop-color="${sky2}"/></linearGradient></defs><rect width="1600" height="900" fill="url(#g)"/><circle cx="1150" cy="330" r="90" fill="${sun}" opacity=".9"/><path d="M0 560L200 380 360 500 560 330 800 520 1000 400 1250 540 1450 420 1600 520V900H0Z" fill="${far}"/><path d="M0 650C300 520 500 720 800 630 1100 540 1300 710 1600 610V900H0Z" fill="${mid}"/><path d="M0 770C400 690 700 830 1100 750 1350 700 1500 770 1600 740V900H0Z" fill="${near}"/></svg>`;
 return "data:image/svg+xml,"+encodeURIComponent(svg);
}
const scenes=[
 scene("#9fd3e6","#e9f4df","#fff3c4","#7a9fb0","#4f8a6b","#2c5e47"),
 scene("#f6c28b","#fde8c8","#fff6dc","#9a8aa6","#6b7f5c","#3d5a3c"),
 scene("#7fb8d6","#d6ecf2","#ffffff","#6f93ad","#5d9a8a","#2f6a5e"),
 scene("#c9b3d9","#f7d6c4","#fff0d0","#8b7aa0","#5e7a66","#34503f")];
const layers=[...document.querySelectorAll(".live-bg .layer")];
const loadOk=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(src);i.onerror=()=>r(null);i.src=src;});
(async()=>{
 const found=(await Promise.all(photos.map(loadOk))).filter(Boolean);
 const list=found.length?found:scenes;
 let n=0,top=0;
 const show=src=>{layers[top].style.backgroundImage=`url("${src}")`;layers[top].classList.add("on");layers[1-top].classList.remove("on");top=1-top;};
 show(list[0]);
 if(list.length>1&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  setInterval(()=>{if(document.body.classList.contains("still")||document.hidden)return;n=(n+1)%list.length;show(list[n]);},12000);
 }
})();
