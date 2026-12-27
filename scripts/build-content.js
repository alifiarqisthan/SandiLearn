const fs = require('node:fs');
const path = require('node:path');
const csv = fs.readFileSync(path.join(__dirname, '../roadmap.csv'), 'utf8').replace(/^\uFEFF/, '');
function parse(text) {
 const rows=[];let row=[],v='',q=false;
 for(let i=0;i<text.length;i++){let c=text[i];if(q&&c==='"'&&text[i+1]==='"'){v+='"';i++}else if(c==='"')q=!q;else if(c===','&&!q){row.push(v);v=''}else if((c==='\n'||c==='\r')&&!q){if(c==='\r'&&text[i+1]==='\n')i++;row.push(v);if(row.some(Boolean))rows.push(row);row=[];v=''}else v+=c}
 if(v||row.length){row.push(v);rows.push(row)}
 const h=rows.shift();return rows.map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]||''])))
}
const all=parse(csv);
const base=all.slice(0,7);
const modules={M01:{name:'Konsep Dasar TIK'},M02:{name:'Sistem Komputer'},M03:{name:'Jaringan Komputer'},M04:{name:'Sistem Informasi'},M05:{name:'Kriptografi'},M06:{name:'Budaya Keamanan Informasi'},M07:{name:'Penanganan dan Pemulihan Insiden'},M08:{name:'Penerapan Keamanan Informasi'},M09:{name:'Standar dan Regulasi'},MIX:{name:'Evaluasi Terpadu'}};
const lessons=all.map((r,i)=>({id:'D'+String(i+1).padStart(2,'0'),day:i+1,week:Number(r.minggu),moduleId:r.modul,title:r.topik,task:r.tugas,weeklyReview:r.review_mingguan==='ya',available:i<7,blocks:[]}));
function block(day,kind,title,body){lessons[day-1].blocks.push({kind,title,body})}
block(1,'intro','Peta awal belajar','Sesi pembuka. Tulis tujuan belajar 90 hari dan tandai topik yang sudah terasa familiar. Ini bukan penilaian kemampuan resmi.');
block(1,'exercise','Refleksi singkat','Tulis tiga hal yang sudah kamu kuasai, dua topik yang ingin diperkuat, dan satu kebiasaan belajar yang realistis.');
block(2,'intro','Data dan informasi','Data adalah simbol atau catatan mentah. Informasi adalah data yang diberi konteks sehingga membantu menjawab pertanyaan atau mengambil keputusan.');
block(2,'example','Contoh sederhana','Catatan “08:14, 12 kegagalan login” adalah data. Setelah dibandingkan dengan pola normal dan dikaitkan ke akun serta sistem, catatan itu menjadi informasi untuk penyelidikan.');
block(2,'exercise','Latihan pengelompokan','Kelompokkan tiga contoh buatanmu sebagai data atau informasi. Jelaskan konteks yang membuatnya berguna.');
block(3,'intro','Bilangan biner dan desimal','Komputer merepresentasikan keadaan dengan bit 0 dan 1. Nilai posisi biner dari kanan adalah pangkat dua: 1, 2, 4, 8, 16, dan seterusnya.');
block(3,'example','Contoh konversi','1010₂ = 1×8 + 0×4 + 1×2 + 0×1 = 10₁₀. Untuk mengubah desimal ke biner, pecah bilangan menjadi jumlah pangkat dua.');
block(3,'exercise','Konversi mandiri','Ubah 1101₂ menjadi desimal. Lalu ubah 11₁₀ menjadi biner. Tuliskan nilai posisi yang kamu pakai.');
block(4,'intro','CIA Triad','Confidentiality menjaga informasi dari akses yang tidak berhak. Integrity membantu menjaga ketepatan dan perubahan yang dapat dipertanggungjawabkan. Availability memastikan layanan dapat digunakan ketika dibutuhkan.');
block(4,'example','Menerapkan CIA','Data bocor terutama mengancam kerahasiaan. Catatan transaksi yang diubah merusak integritas. Layanan yang tidak bisa diakses berdampak pada ketersediaan. Satu insiden dapat menyentuh lebih dari satu unsur.');
block(4,'exercise','Analisis singkat','Untuk kasus hipotetis berkas rahasia terkirim ke penerima yang keliru, sebutkan unsur CIA yang terdampak dan tindakan awal yang masuk akal.');
block(5,'intro','Bilangan oktal dan heksadesimal','Oktal berbasis 8 menggunakan digit 0–7. Heksadesimal berbasis 16 menggunakan 0–9 dan A–F. Keduanya mempersingkat penulisan biner.');
block(5,'example','Kaitan dengan biner','Satu digit heksadesimal mewakili empat bit. 1111₂ bernilai F₁₆. Satu digit oktal mewakili tiga bit.');
block(5,'exercise','Konversi nilai','Tuliskan 1010₂ dalam heksadesimal dan 17₈ dalam desimal. Tunjukkan langkah hitungmu.');
block(6,'intro','Arsitektur, perangkat keras dan perangkat lunak','Perangkat keras menjalankan operasi fisik. Perangkat lunak memberikan instruksi. Arsitektur menjelaskan susunan komponen dan cara komponen tersebut bekerja bersama.');
block(6,'example','Komponen sistem','Sistem operasi mengelola sumber daya dan menyediakan layanan bagi aplikasi. Aplikasi meminta layanan itu untuk mengolah data dan berinteraksi dengan pengguna.');
block(6,'exercise','Petakan sebuah komputer','Pilih laptop yang kamu kenal. Catat contoh perangkat keras, perangkat lunak sistem, dan aplikasi, lalu jelaskan satu alur kerja yang melibatkan ketiganya.');
block(7,'intro','CPU, RAM, ROM dan penyimpanan','CPU menjalankan instruksi. RAM menyimpan data kerja sementara dan umumnya kehilangan isinya ketika daya mati. ROM atau firmware menyimpan instruksi dasar. Penyimpanan menyimpan berkas lebih lama.');
block(7,'example','Memori dan penyimpanan','Membuka aplikasi memindahkan bagian yang dibutuhkan ke RAM agar CPU dapat mengaksesnya. Berkas aplikasi tetap disimpan di media penyimpanan.');
block(7,'exercise','Cek pemahaman','Jelaskan apa yang biasanya terjadi pada isi RAM setelah komputer dimatikan dan di mana dokumen disimpan agar tersedia kembali.');
const questions=[
 {id:'q02a',day:2,prompt:'Mana yang paling tepat disebut informasi?',options:[['a','Nilai 08:14 pada satu baris log','Satu nilai tanpa konteks masih berupa data.'],['b','Dua belas gagal login dikaitkan dengan akun, waktu, dan pola biasanya','Konteks membuat data berguna untuk memahami kejadian.'],['c','Nama berkas log saja','Nama berkas membantu mengenali sumber, tetapi tidak menjelaskan makna catatannya.']],answer:'b'},
 {id:'q03a',day:3,prompt:'Nilai desimal 1010₂ adalah …',options:[['a','8','Bit pada posisi bernilai 2 ikut menyumbang nilai.'],['b','10','1×8 + 0×4 + 1×2 + 0×1 = 10.'],['c','5','Pembacaan nilai tempat harus dimulai dari kanan dengan pangkat nol.']],answer:'b'},
 {id:'q04a',day:4,prompt:'Berkas penting diubah tanpa izin. Unsur CIA yang paling langsung terdampak adalah …',options:[['a','Integrity','Perubahan tanpa izin mengganggu ketepatan dan keutuhan isi.'],['b','Availability','Ketersediaan terkait kemampuan mengakses layanan atau informasi.'],['c','Confidentiality','Kerahasiaan terkait akses atau pengungkapan yang tidak berhak.']],answer:'a'},
 {id:'q05a',day:5,prompt:'Satu digit heksadesimal mewakili berapa bit?',options:[['a','2 bit','Dua bit hanya mewakili empat nilai.'],['b','3 bit','Tiga bit dapat mewakili delapan nilai, cocok untuk satu digit oktal.'],['c','4 bit','Empat bit mewakili 16 nilai, yaitu satu digit heksadesimal.']],answer:'c'},
 {id:'q06a',day:6,prompt:'Komponen yang menjalankan instruksi program adalah …',options:[['a','CPU','CPU memproses dan menjalankan instruksi.'],['b','SSD','SSD menyimpan data secara persisten.'],['c','Keyboard','Keyboard menjadi perangkat masukan.']],answer:'a'},
 {id:'q07a',day:7,prompt:'Pernyataan mana yang paling tepat tentang RAM?',options:[['a','RAM umumnya menyimpan isi tanpa daya','RAM umumnya bersifat volatil.'],['b','RAM menyediakan ruang kerja sementara bagi proses','Proses menggunakan RAM untuk data dan instruksi yang aktif.'],['c','RAM adalah jenis CPU','RAM dan CPU adalah komponen dengan fungsi berbeda.']],answer:'b'}
];
fs.writeFileSync(path.join(__dirname,'../public/content.json'),JSON.stringify({modules,lessons,questions}));
console.log('Built '+lessons.length+' roadmap days, '+lessons.slice(0,7).length+' lessons and '+questions.length+' questions');
