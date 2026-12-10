(function(){
  "use strict";
  const KEY="diszkertek-munkaber-belepes",form=document.getElementById("loginForm"),status=document.getElementById("loginStatus"),pinLabel=document.getElementById("pinLabel");
  function unlock(name){document.getElementById("loginView").hidden=true;document.getElementById("appShell").hidden=false;document.querySelector(".brand span").textContent=`Munkabér · ${name}`}
  const names=["Tamás","Ági"];
  const shell=document.getElementById("appShell"),view=document.getElementById("loginView");
  const manager=form.elements.manager,pin=form.elements.pin,submit=form.querySelector('button[type="submit"]');
  function remembered(name){return names.includes(name)&&PayrollStorage.hasDeviceFor(name)}
  function showPin(){
    pinLabel.hidden=remembered(manager.value);
    pin.required=!pinLabel.hidden;
  }
  function showLogin(message=""){
    localStorage.removeItem(KEY);
    sessionStorage.removeItem(KEY);
    shell.hidden=true;
    view.hidden=false;
    pin.value="";
    showPin();
    status.textContent=message;
  }
  function forgetDevice(){
    PayrollStorage.clearDevice();
    showLogin("Az eszközengedély lejárt. Add meg a PIN-kódot.");
  }
  async function signIn(name,allowNewDevice){
    if(submit.disabled||!names.includes(name))return;
    submit.disabled=true;
    status.textContent="Kapcsolódás…";
    try{
      if(remembered(name)){
        if(await PayrollStorage.validate()!==name) return forgetDevice();
      }else if(allowNewDevice){
        await PayrollStorage.connect(name,pin.value);
      }else{
        return showLogin();
      }
      localStorage.setItem(KEY,name);
      pin.value="";
      status.textContent="";
      unlock(name);
      PayrollStorage.startSync(data=>window.applyPayrollSync?.(data));
    }catch(error){
      if(error.status===401&&remembered(name))forgetDevice();
      else status.textContent=error.message;
    }finally{
      submit.disabled=false;
    }
  }
  manager.addEventListener("change",()=>{pin.value="";showPin()});
  form.addEventListener("submit",event=>{event.preventDefault();signIn(manager.value,true)});
  document.getElementById("logoutButton").addEventListener("click",()=>showLogin());
  addEventListener("payroll-device-rejected",forgetDevice);
  document.getElementById("refreshButton").addEventListener("click",async event=>{const button=event.currentTarget,original=button.textContent;if(button.disabled)return;button.disabled=true;button.classList.add("working");button.textContent="↻ Frissítés…";try{await PayrollStorage.refreshNow();if("serviceWorker" in navigator){const registration=await navigator.serviceWorker.getRegistration();if(registration)await registration.update()}button.classList.remove("working");button.classList.add("refreshed");button.textContent="✓ Frissítve";window.showPayrollToast?.("Az adatok frissítve.");setTimeout(()=>location.reload(),900)}catch(error){button.classList.remove("working");button.classList.add("refresh-error");button.textContent="Nem sikerült";window.showPayrollToast?.(error.message);setTimeout(()=>{button.disabled=false;button.classList.remove("refresh-error");button.textContent=original},1800)}});
  const saved=localStorage.getItem(KEY)||sessionStorage.getItem(KEY);
  if(names.includes(saved))manager.value=saved;
  showPin();
  if(remembered(saved))signIn(saved,false);
}());
