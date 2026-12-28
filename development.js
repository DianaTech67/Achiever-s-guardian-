// Injected only by the loopback server. This file is outside the Worker asset tree.
if(location.origin==='http://127.0.0.1:4173'||location.origin==='http://localhost:4173'){
  lab=()=>'<p role="status">Opening Practical Lab…</p>';
  enterPremium=async function(feature){
    if(feature!=='lab')return;
    const visit=++premiumVisit;
    try{
      for(const file of LAB_SCRIPTS){
        await premiumScript(file);
        if(visit!==premiumVisit)return;
      }
      document.querySelector('#main').innerHTML=virtualLab();
      mountVirtualLab();
      mountInlineVoice();
    }catch(error){
      if(visit!==premiumVisit)return;
      console.error(error);
      document.querySelector('#main').innerHTML='<p role="alert">Local lab files failed to load. Refresh to retry.</p>';
    }
  };
  inlineVoiceAccess=async function(){
    await premiumScript('voice.js');
    return Infinity;
  };
}
