// печатает описания ходов: node say.js ru [fen uci | game]
const fs=require('fs'),vm=require('vm');const S0='/home/claude/site/';const l=process.argv[2];
const ctx={console,performance,setTimeout,clearTimeout,localStorage:{getItem:()=>null,setItem(){}},navigator:{language:'ru'},location:{hash:'',pathname:'/',search:''},innerWidth:1000};ctx.window=ctx;ctx.self=ctx;
ctx.document={documentElement:{style:{},classList:{add(){},toggle(){}},dataset:{}},addEventListener(){},querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>({style:{},setAttribute(){},append(){}}),head:{append(){}},body:{}};ctx.addEventListener=()=>{};ctx.matchMedia=()=>({matches:false,addEventListener(){}});
vm.createContext(ctx);const html=fs.readFileSync(S0+'index.html','utf8'),L=[...html.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1].split('?')[0]);
let code='';for(const f of L)if(!/nav\.js|home\.js|ads\.js|stats\.js|banners\.js|ref\.js/.test(f)&&fs.existsSync(S0+f))code+=`\n;/*${f}*/\n`+fs.readFileSync(S0+f,'utf8');
code+=fs.readFileSync(S0+`lang/${l}.js`,'utf8')+`\n;vary(LANG.${l});T=LANG.${l};S.lang='${l}';`+fs.readFileSync(process.argv[3],'utf8');
try{vm.runInContext(code,ctx,{filename:'all.js'})}catch(e){console.log(String(e.stack).slice(0,600));console.log(L.join(' '))}
