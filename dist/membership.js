// Display-only until UGX checkout and learner provisioning are available.
const membershipPlans = [
  {name:'Individual', seats:1, monthly:12000, termly:30000, yearly:90000},
  {name:'Family 3', seats:3, monthly:28000, termly:72000, yearly:216000},
  {name:'Family 4', seats:4, monthly:35000, termly:90000, yearly:270000},
  {name:'Institutional', minimum:100, monthly:6000, termly:18000, yearly:54000}
];
const ugx = amount => 'UGX ' + amount.toLocaleString('en-UG');
function membershipCards(period) {
  return membershipPlans.map((p,i)=>{
    const school=!!p.minimum;
    const unit=period==='yearly'?'three terms':period==='monthly'?'month':'term';
    return `<article class="panel price-card">
      <h2>${p.name}</h2><p>${school?'Per learner · proposed minimum '+p.minimum:p.seats+(p.seats===1?' learner':' learners')}</p>
      <strong>${ugx(p[period])}</strong>
      <p>per ${unit}${school&&period==='monthly'?' equivalent':''}</p>
      ${school?`<small>Billed termly at ${ugx(p.termly)} per learner. ${p.minimum} learners cost ${ugx(p.termly*p.minimum)} per term or ${ugx(p.yearly*p.minimum)} for three terms.</small>`:''}
      <button class="secondary" data-plan-choice="${i}">${school?'Prepare enquiry':'Select '+p.name}</button>
    </article>`;
  }).join('');
}
function membershipPage(){
  return `<h1>Membership</h1><p>All plans include Learn, Practical Lab, Study Space and dictation. Usage limits and service availability apply.</p>
    <div class="actions" role="group" aria-label="Billing period">
    ${['Monthly','Termly','Yearly'].map(p=>`<button class="chip" data-period="${p.toLowerCase()}" aria-pressed="${p==='Termly'}">${p}</button>`).join('')}</div>
    <p class="notice">Yearly covers three academic terms. Schools pay termly only.</p>
    <section class="prices" id="prices">${membershipCards('termly')}</section>
    <div id="plan-choice" role="status" tabindex="-1"></div>
    <p>Payments and multi-learner setup are unavailable. No charges will be made.</p>
    <section class="panel"><h2>Account access</h2><div id="membership-status"></div>
    <div id="trial-membership-status"></div><div id="payment-verification" role="status"></div>
    <button class="secondary" id="refresh-membership">Check access</button></section>`;
}
document.addEventListener('click', e=>{
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.period){
    document.querySelectorAll('[data-period]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    $('#prices').innerHTML=membershipCards(b.dataset.period);
    $('#plan-choice').innerHTML='';
  }
  const p=membershipPlans[b.dataset.planChoice];
  if(!p)return;
  const out=$('#plan-choice');
  out.innerHTML=p.minimum?`<div class="panel"><label for="enquiry">Copy this enquiry to share with the project team. Nothing is sent automatically.</label>
    <textarea id="enquiry" rows="3">Please send institutional licensing details for my school. We are interested in ___ learner accounts at ${ugx(p.termly)} each per term.</textarea></div>`:
    `<p class="panel">${p.name} selected. Checkout is unavailable. ${p.seats>1?'Separate learner profiles are pending. Keep passwords private.':''} No access has changed.</p>`;
  out.focus();
});
async function mountMembership(){
  const s=await getGuardianSession(true), status=$('#membership-status');
  if(!status)return;
  mountTrialMembership(s);
  status.innerHTML=s.unavailable?'':s.signedIn?'Signed in':'';
  for(const feature of ['lab','dictation']){
    if(s.paidEntitlements?.[feature])status.innerHTML+=`<p id="plan-status-${feature}">Existing ${feature} access active. <button class="secondary" data-cancel-subscription="${feature}">Cancel renewal</button></p>`;
  }
  const transactionId=queryValue('transaction_id'),txRef=queryValue('tx_ref');
  if(transactionId&&txRef&&s.signedIn){
    const out=$('#payment-verification');
    try{await servicePost('/api/billing/verify',{transactionId,txRef});out.textContent='Payment verified. Check access to refresh.'}
    catch(e){out.textContent=e.message}
  }
}
