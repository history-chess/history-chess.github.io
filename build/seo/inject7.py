import re
for l in ['ru','en','de','it','hi','zh']:
    f=f'/home/claude/site/lang/{l}.js';s=open(f).read();n=open(f'/home/claude/build/seo/{l}.js').read().rstrip()
    s=re.sub(r"\n//@seo[\s\S]*?//@/seo",'',s).rstrip();assert s.endswith('}'),l
    s=s[:-1].rstrip()+f"\n//@seo\nwindow.LANG.{l}.seo={{\n{n}\n}};\n//@/seo\n}}\n"
    open(f,'w').write(s)
