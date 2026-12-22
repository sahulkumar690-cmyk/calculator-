const $=id=>document.getElementById(id);
let auth=null,db=null,user=null,transactions={},mode="login",ref=null,listener=null;
const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR"}).format(Number(n)||0);
function msg(id,s){$(id).textContent=s||""}
function showAuth(){ $("authView").classList.remove("hidden");$("appView").classList.add("hidden");}
function showApp(){ $("authView").classList.add("hidden");$("appView").classList.remove("hidden");}
function setMode(next){mode=next;$("loginTab").classList.toggle("active",mode==="login");$("signupTab").classList.toggle("active",mode==="signup");$("nameWrap").classList.toggle("hidden",mode!=="signup");$("authSubmit").textContent=mode==="login"?"Login":"Create account";msg("authMessage","");}
function loadConfig(){try{return window.FIREBASE_CONFIG||JSON.parse(localStorage.getItem("km_budget_firebase_config")||"null")}catch(e){return null}}
function connect(config){
 if(!config||!config.apiKey||!config.authDomain||!config.databaseURL||!config.projectId||!config.appId)throw Error("Config is incomplete. Please paste all Firebase Web App config values.");
 if(firebase.apps.length){firebase.apps.forEach(a=>{if(a.name==="budgetApp")a.delete()})}
 const app=firebase.initializeApp(config,"budgetApp");auth=app.auth();db=app.database();
 auth.onAuthStateChanged(u=>{user=u;if(!u){showAuth();return;}showApp();$("welcome").textContent="Welcome, "+(u.displayName||u.email);startUserData();});
}
function startUserData(){
 if(listener&&ref)ref.off("value",listener);
 ref=db.ref("users/"+user.uid+"/transactions");
 listener=snap=>{transactions=snap.val()||{};render();$("syncStatus").textContent="Cloud sync active · "+user.email;};
 ref.on("value",listener,e=>{$("syncStatus").textContent="Database error: "+e.message;});
}
function render(){
 const list=Object.entries(transactions).map(([id,t])=>({...t,id})).sort((a,b)=>(b.date||"").localeCompare(a.date||""));
 const income=list.filter(t=>t.type==="income").reduce((s,t)=>s+Number(t.amount||0),0);
 const expense=list.filter(t=>t.type==="expense").reduce((s,t)=>s+Number(t.amount||0),0);
 $("incomeTotal").textContent=money(income);$("expenseTotal").textContent=money(expense);$("balanceTotal").textContent=money(income-expense);
 const q=$("search").value.toLowerCase();const shown=list.filter(t=>(t.category+" "+(t.note||"")).toLowerCase().includes(q));
 $("txRows").innerHTML=shown.map(t=>`<tr><td>${escapeHtml(t.date||"")}</td><td>${escapeHtml(t.type)}</td><td>${escapeHtml(t.category)}</td><td>${escapeHtml(t.note||"")}</td><td class="${t.type==="income"?"amount-in":"amount-out"}">${t.type==="income"?"+":"−"}${money(t.amount)}</td><td><button class="delete" data-delete="${t.id}">Delete</button></td></tr>`).join("");
 $("empty").classList.toggle("hidden",shown.length>0);
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("loginTab").onclick=()=>setMode("login");$("signupTab").onclick=()=>setMode("signup");
$("authSubmit").onclick=async()=>{
 msg("authMessage","");if(!auth){msg("authMessage","Firebase is not connected. Open Firebase setup first.");return;}
 const email=$("email").value.trim(),password=$("password").value,name=$("fullName").value.trim();
 if(!email||!password){msg("authMessage","Enter email and password.");return;}
 try{if(mode==="signup"){if(!name)throw Error("Enter your full name.");const cred=await auth.createUserWithEmailAndPassword(email,password);await cred.user.updateProfile({displayName:name});}
 else await auth.signInWithEmailAndPassword(email,password);
 }catch(e){msg("authMessage",friendly(e));}
};
$("forgotBtn").onclick=async()=>{try{if(!auth)throw Error("Connect Firebase first.");const email=$("email").value.trim();if(!email)throw Error("Enter your email address first.");await auth.sendPasswordResetEmail(email);msg("authMessage","Password reset email sent.");}catch(e){msg("authMessage",friendly(e));}};
function friendly(e){const c=e.code||"";if(c.includes("api-key-not-valid"))return "Firebase API key is invalid. Copy the Web App config from the correct Firebase project and save it in Firebase setup.";if(c.includes("operation-not-allowed"))return "Email/Password sign-in is not enabled. Enable it in Firebase Authentication → Sign-in method.";if(c.includes("network-request-failed"))return "Network error. Check internet and try again.";return e.message||"Something went wrong.";}
$("addTx").onclick=async()=>{
 msg("txMessage","");const amount=Number($("txAmount").value),category=$("txCategory").value.trim(),date=$("txDate").value;
 if(!user){msg("txMessage","Please login first.");return;}if(!(amount>0)||!category||!date){msg("txMessage","Enter a valid amount, category and date.");return;}
 const record={type:$("txType").value,amount,category,date,note:$("txNote").value.trim(),createdAt:Date.now()};
 try{await ref.push(record);$("txAmount").value="";$("txCategory").value="";$("txNote").value="";msg("txMessage","Transaction saved.");}catch(e){msg("txMessage",e.message);}
};
$("txRows").onclick=async e=>{const id=e.target.dataset.delete;if(id&&user&&confirm("Delete this transaction?")){try{await ref.child(id).remove()}catch(err){alert(err.message)}}};
$("search").oninput=render;
$("logoutBtn").onclick=()=>auth&&auth.signOut();
$("exportBtn").onclick=()=>{
 const rows=[["Date","Type","Category","Note","Amount"],...Object.values(transactions).map(t=>[t.date,t.type,t.category,t.note||"",t.amount])];
 const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(",")).join("\n");
 const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="krizz-mart-budget-transactions.csv";a.click();URL.revokeObjectURL(a.href);
};
$("configBtn").onclick=()=>{$("configDialog").showModal();const c=loadConfig();if(c)$("configJson").value=JSON.stringify(c,null,2);};
$("saveConfig").onclick=()=>{
 try{const c=JSON.parse($("configJson").value);if(!c.apiKey||!c.authDomain||!c.databaseURL||!c.projectId||!c.appId)throw Error("Required fields: apiKey, authDomain, databaseURL, projectId, appId.");localStorage.setItem("km_budget_firebase_config",JSON.stringify(c));connect(c);msg("configMessage","Firebase config saved. You can now create an account or login.");}
 catch(e){msg("configMessage",e.message);}
};
$("txDate").value=new Date().toISOString().slice(0,10);
try{const cfg=loadConfig();if(cfg)connect(cfg);else{$("configDialog").showModal();msg("configMessage","First setup: paste your Firebase Web App config below.");}}catch(e){$("configDialog").showModal();msg("configMessage",e.message);}
