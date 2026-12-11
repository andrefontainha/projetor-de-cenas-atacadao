(async()=>{ await new Promise(r=>setTimeout(r,4000)); const sel=document.getElementById('cp-sel');
 const out={}; for(const k of ['fachaF','fachaQ']){ sel.value=k; sel.dispatchEvent(new Event('change')); await new Promise(r=>setTimeout(r,5000)); out[k]=window.__fachDbg(k==='fachaF'?'F':'Q'); }
 return out; })().catch(e=>({falha:String(e)}))
