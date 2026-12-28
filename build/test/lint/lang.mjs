// Словари: неизвестные имена внутри фраз
import {ESLint} from 'eslint';import globals from 'globals';
const e=new ESLint({overrideConfigFile:true,cwd:'/',overrideConfig:[{files:['**/*.js'],languageOptions:{ecmaVersion:2025,sourceType:'script',globals:{...globals.browser,LANG:'writable',LINES:'writable',HELP:'writable'}},rules:{'no-undef':'error','no-dupe-keys':'error','no-unused-vars':['error',{args:'none'}],'no-template-curly-in-string':'error','no-const-assign':'error','no-constant-binary-expression':'error','no-self-compare':'error','no-unreachable':'error'}}]});
const R=await e.lintFiles(['/home/claude/site/lang/*.js','/home/claude/site/data/*.js']);let n=0;
for(const r of R)for(const m of r.messages){n++;console.log(r.filePath.split('/').slice(-2).join('/')+':'+m.line+':'+m.column,m.ruleId,m.message.slice(0,120))}console.log('замечаний',n,'файлов',R.length);
