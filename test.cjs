const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const src=fs.readFileSync('loo9.html','utf8').split('<script>')[1].split('</script>')[0]
function page(){
 const els={},el=()=>({value:'',append(){},replaceChildren(){},insertAdjacentHTML(){},add(){}})
 const get=id=>els[id]??=el()
 const ctx=vm.createContext({document:{getElementById:get,createElement:el,querySelectorAll:()=>[]},Option:class{},AbortController,setTimeout,clearTimeout,fetch:async()=>({ok:true,json:async()=>({message:{content:'mock'}})})})
 ;[6,8,7].forEach((v,i)=>get('w'+i).value=v)
 get('mode').value='manual';get('goal').value='test';get('issue').value='0'
 vm.runInContext(src,ctx)
 return get
}
async function test(){
 let g=page(),click=id=>g(id).onclick()
 click('demo')
 for(let i=0;i<3;i++){await click('run');click('next')}
 assert.match(g('draft').textContent,/four consecutive/)
 click('done');assert.equal(g('title').textContent,'Accepted')
 g=page();click('run')
 for(let i=0;i<3;i++){
 if(i)assert.match(g('prompt').value,/fix this/)
 for(let j=0;j<3;j++){g('reply').value='text';click('next')}
 if(i<2){g('note').value='fix this';click('again')}
 if(!i)assert.match(g('turn').textContent,/Clarity/)
 }
 assert(g('again').disabled);click('end')
 g=page();g('mode').value='local';g('model').value='mock';click('run');await click('run')
 assert.equal(g('reply').value,'mock')
 let request=click('run');click('end');await request
 assert.equal(g('title').textContent,'Stopped')
 console.log('passed')
}
test()
