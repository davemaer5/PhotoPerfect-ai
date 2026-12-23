const $=id=>document.getElementById(id);
let photo=null, mode="precision";
const input=$("photoInput"), preview=$("sourcePreview"), promptBox=$("prompt");
input.addEventListener("change",()=>{const f=input.files?.[0];if(!f)return;if(!f.type.startsWith("image/"))return showError("Please choose an image file.");photo=f;preview.src=URL.createObjectURL(f);preview.hidden=false;$("uploadPrompt").hidden=true;$("photoMeta").hidden=false;$("photoMeta").textContent=`${f.name} · ${(f.size/1024/1024).toFixed(1)} MB`;$("removePhoto").hidden=false;$("generate").disabled=false;hideError();});
$("removePhoto").addEventListener("click",()=>{photo=null;input.value="";preview.hidden=true;preview.removeAttribute("src");$("uploadPrompt").hidden=false;$("photoMeta").hidden=true;$("removePhoto").hidden=true;$("generate").disabled=true;});
document.querySelectorAll(".mode").forEach(btn=>btn.addEventListener("click",()=>{mode=btn.dataset.mode;document.querySelectorAll(".mode").forEach(b=>{const active=b===btn;b.classList.toggle("selected",active);b.setAttribute("aria-pressed",String(active));});}));
document.querySelectorAll("[data-prompt]").forEach(b=>b.addEventListener("click",()=>{promptBox.value=b.dataset.prompt;promptBox.focus();}));
$("strength").addEventListener("input",e=>$("strengthValue").textContent=e.target.value+"%");
$("variations").addEventListener("input",e=>$("variationValue").textContent=e.target.value+" image"+(e.target.value==="1"?"":"s"));
function showError(msg){$("error").textContent=msg;$("error").hidden=false}
function hideError(){$("error").hidden=true}
$("generate").addEventListener("click",async()=>{
 hideError();if(!photo)return showError("Upload a photo first.");if(!promptBox.value.trim())return showError("Describe what you want changed.");
 const btn=$("generate");btn.disabled=true;$("busy").hidden=false;$("results").hidden=true;
 try{
  const fd=new FormData();fd.append("image",photo);fd.append("prompt",promptBox.value.trim());fd.append("mode",mode);fd.append("strength",$("strength").value);fd.append("variations",$("variations").value);fd.append("preserve_details",$("preserve").checked);fd.append("photorealism",$("realism").checked);
  const res=await fetch("/api/generate",{method:"POST",body:fd});let data={};try{data=await res.json()}catch{}
  if(!res.ok)throw new Error(data.detail||"Generation failed. Check the server configuration and try again.");
  const grid=$("resultGrid");grid.replaceChildren();
  (data.images||[]).forEach((src,i)=>{const card=document.createElement("div");card.className="result-card";const img=document.createElement("img");img.src=src;img.alt=`Generated variation ${i+1}`;const link=document.createElement("a");link.href=src;link.download=`photoperfect-${i+1}.png`;link.textContent="↓ Save image";card.append(img,link);grid.append(card);});
  if(!data.images?.length)throw new Error("The server returned no images.");
  $("resultCount").textContent=`${data.images.length} variation(s)`;$("results").hidden=false;
 }catch(err){showError(err.message||"Something went wrong.");}
 finally{$("busy").hidden=true;btn.disabled=!photo;}
});
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));