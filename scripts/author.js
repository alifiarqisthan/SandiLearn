const fs=require('node:fs'),path=require('node:path')
module.exports=function({lessons,questions,modules,icons}){
 const out=path.join(__dirname,'../public')
 const refs=JSON.parse(fs.readFileSync(path.join(__dirname,'sources.json'),'utf8'))
 const cases=fs.readFileSync(path.join(__dirname,'cases.txt'),'utf8').trim().split(/\r?\n/).map(x=>x.split('|'))
 for(const l of lessons){
  const src=path.join(__dirname,'chapters',l.id+'.txt')
  if(!fs.existsSync(src))throw Error(l.id)
  const [body,...pairs]=fs.readFileSync(src,'utf8').trim().replaceAll('||','\n').split('|')
  const cards=pairs.map(x=>x.split('='))
  if(cards.length!==5||cards.some(c=>c.length!==3||c.some(s=>!s.trim())))throw Error(l.id)
  const first=body.split('\n'),n=l.day
  if(!l.parts){
   l.parts=cards.slice(0,3).map(([label,info],i)=>({label,info,icon:['target','search','clipboard-check'][i]}))
   const [,body,solution]=cases.find(x=>Number(x[0])===n)
   l.task=body
   l.blocks=[{kind:'diagram',parts:l.parts,caption:l.task},{kind:'case',title:'Latihan mandiri',body,solution}]
  }
  const parts=l.parts.map(p=>p.label)
  const diagram=l.blocks.find(b=>b.kind==='diagram')
  const old=l.blocks.filter(b=>!['summary','diagram'].includes(b.kind))
  const practice=old.filter(b=>b.kind==='case')
  l.available=true
  l.sources=refs.filter(([ids])=>ids.split(',').includes(String(n)))
  l.blocks=[
   {title:'Masalah dan tujuan',body:l.task+'\nSetelah membaca, jelaskan hubungan antara '+parts.join(', ')+' dan tunjukkan alasan pilihanmu pada kasus baru.'},
   {title:'Dari mana memulai?',body:first.shift()},
   ...old.filter(b=>b.kind==='concept'),diagram,
   ...first.map((body,i)=>({title:['Amati perbedaannya','Periksa mekanismenya','Menentukan tindakan','Contoh terbimbing','Kasus lanjutan'][i]||'Penerapan',body})),
   ...old.filter(b=>!['concept','case'].includes(b.kind)),
   {kind:'guide',title:'Cara membedakan pilihan',cards:cards.map(c=>c.slice(0,2))},
   ...practice,
   {title:'Ringkasan dan ingatan aktif',body:l.parts.map(p=>p.label+' — '+p.info).join('. ')+'. Tutup papan dan jelaskan keputusanmu untuk kasus di awal. Perubahan apa yang akan membuatmu memilih tindakan berbeda?'}
  ]
  for(let i=questions.length-1;i>=0;i--)if(questions[i].day===n)questions.splice(i,1)
  cards.forEach(([label,reason,prompt],i)=>{
   const options=cards.map(([text,why])=>[text,why])
   let seed=n*73+i*101
   for(let j=4;j>0;j--){seed=seed*16807%2147483647;const k=seed%(j+1);[options[j],options[k]]=[options[k],options[j]]}
   const letters='abcde'
   questions.push({day:n,id:'study-'+n+'-'+i,prompt,answer:letters[options.findIndex(x=>x[0]===label)],options:options.map(([text,why],j)=>[letters[j],text,why])})
  })
 }
 // Tryouts reuse items with new IDs to keep attempts independent.
 for(const [exam,topics] of [[84,[3,10,18,34,50,63,75,67,82]],[88,[4,12,23,35,55,63,80,65,83,5,14,25,38,57,81,78,70,69]],[90,[2,7,19,36,56,63,79,68,74]]]){
  for(const [i,source] of topics.entries()){
   const q=questions.filter(q=>q.day===source)[i%5]
   const chapter=lessons[source-1]
   const guide=chapter.blocks.find(b=>b.kind==='guide')
   questions.push({...q,id:'exam-'+exam+'-'+q.id,day:exam,prompt:chapter.title+' · '+q.prompt,help:guide.cards})
  }
 }
 for(const l of lessons.filter(l=>l.available)){
  const qs=questions.filter(q=>q.day===l.day)
  fs.writeFileSync(path.join(out,'chapters',l.id+'.json'),JSON.stringify({blocks:l.blocks,sources:l.sources,qs}))
  l.count=qs.length;l.sections=l.blocks.length;delete l.blocks;delete l.parts
 }
 fs.writeFileSync(path.join(out,'content.json'),JSON.stringify({lessons,modules,icons,questions:[]}))
}
