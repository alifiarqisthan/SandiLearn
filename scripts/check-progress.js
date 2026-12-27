// Exercise actual UI scoring and draft logic without opening the user's database.
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.join(__dirname, '../public')
const browser = vm.createContext({
  window: { addEventListener() {} },
  document: {
    addEventListener() {},
    querySelector() {
      return {}
    },
  },
  data: require('../public/content.json'),
  assert,
})
for (const file of ['studio.js', 'app.js']) {
  const source = fs.readFileSync(path.join(root, file), 'utf8').replace(/\bboot\(\);?\s*$/, '')
  vm.runInContext(source, browser)
}
vm.runInContext(
  `
state.data=data
const seed=(kind,id,body)=>state.records.set(kind+':'+id,{kind,id,body})
const sample=data.lessons[2]
assert.equal(complete(),0)
seed('attempt','v2-D03',{correct:2,total:3,submitted:true})
assert.match(progress(),/67<em>%/)
seed('reading','D03',{done:[0,1],pos:'1'})
assert.equal(readCount(sample),2)
assert.equal(complete(),0)
seed('bookmark','last',{day:3})
assert.equal(next().id,'D03')
seed('attempt','v3-D03',{answers:{one:'a'},submitted:false})
assert.match(draftStatus(sample),/Draf 1/)
assert.match(progress(),/67<em>%/)
seed('attempt','v3-D03',{correct:4,total:5,submitted:true})
assert.match(progress(),/80<em>%/)
assert.equal(complete(),0)
seed('progress','D03',{completedAt:'sample'})
assert.equal(complete(),1)
assert.match(progress(),/80<em>%/)
seed('settings','tryout',{size:14})
assert.equal(limitFor(data.lessons[87]),14)
`,
  browser,
)
console.log('OK · posisi, bagian, draf, nilai lama, penggantian nilai, ukuran tryout')
