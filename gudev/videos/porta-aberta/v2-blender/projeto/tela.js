const {chromium}=require('playwright');(async()=>{const S=process.argv[2];const b=await chromium.launch();
const p=await b.newPage({viewport:{width:1000,height:730},deviceScaleFactor:2});await p.goto('file:///home/user/Men-kent/sites/pecai/index.html');await p.waitForTimeout(3500);
await p.screenshot({path:S+'/tela/com.png'});
await p.addStyleTag({content:'#cubo3d{visibility:hidden!important}.foto{visibility:hidden!important}'});await p.waitForTimeout(500);await p.screenshot({path:S+'/tela/site.png'});await b.close()})()
