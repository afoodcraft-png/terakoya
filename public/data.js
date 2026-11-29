/* =========================================================
   DATA KONTEN — Terakoya
   ========================================================= */

// ---- Hiragana & Katakana dasar (gojuuon) ----
const HIRAGANA_ROWS = [
  [["a","あ"],["i","い"],["u","う"],["e","え"],["o","お"]],
  [["ka","か"],["ki","き"],["ku","く"],["ke","け"],["ko","こ"]],
  [["sa","さ"],["shi","し"],["su","す"],["se","せ"],["so","そ"]],
  [["ta","た"],["chi","ち"],["tsu","つ"],["te","て"],["to","と"]],
  [["na","な"],["ni","に"],["nu","ぬ"],["ne","ね"],["no","の"]],
  [["ha","は"],["hi","ひ"],["fu","ふ"],["he","へ"],["ho","ほ"]],
  [["ma","ま"],["mi","み"],["mu","む"],["me","め"],["mo","も"]],
  [["ya","や"],null,["yu","ゆ"],null,["yo","よ"]],
  [["ra","ら"],["ri","り"],["ru","る"],["re","れ"],["ro","ろ"]],
  [["wa","わ"],null,null,null,["wo","を"]],
  [["n","ん"],null,null,null,null],
];

const KATAKANA_ROWS = [
  [["a","ア"],["i","イ"],["u","ウ"],["e","エ"],["o","オ"]],
  [["ka","カ"],["ki","キ"],["ku","ク"],["ke","ケ"],["ko","コ"]],
  [["sa","サ"],["shi","シ"],["su","ス"],["se","セ"],["so","ソ"]],
  [["ta","タ"],["chi","チ"],["tsu","ツ"],["te","テ"],["to","ト"]],
  [["na","ナ"],["ni","ニ"],["nu","ヌ"],["ne","ネ"],["no","ノ"]],
  [["ha","ハ"],["hi","ヒ"],["fu","フ"],["he","ヘ"],["ho","ホ"]],
  [["ma","マ"],["mi","ミ"],["mu","ム"],["me","メ"],["mo","モ"]],
  [["ya","ヤ"],null,["yu","ユ"],null,["yo","ヨ"]],
  [["ra","ラ"],["ri","リ"],["ru","ル"],["re","レ"],["ro","ロ"]],
  [["wa","ワ"],null,null,null,["wo","ヲ"]],
  [["n","ン"],null,null,null,null],
];

// ---- Dakuten (゛) & Handakuten (゜) ----
const DAKUTEN_HIRAGANA_ROWS = [
  [["ga","が"],["gi","ぎ"],["gu","ぐ"],["ge","げ"],["go","ご"]],
  [["za","ざ"],["ji","じ"],["zu","ず"],["ze","ぜ"],["zo","ぞ"]],
  [["da","だ"],["ji","ぢ"],["zu","づ"],["de","で"],["do","ど"]],
  [["ba","ば"],["bi","び"],["bu","ぶ"],["be","べ"],["bo","ぼ"]],
];
const HANDAKUTEN_HIRAGANA_ROWS = [
  [["pa","ぱ"],["pi","ぴ"],["pu","ぷ"],["pe","ぺ"],["po","ぽ"]],
];
const DAKUTEN_KATAKANA_ROWS = [
  [["ga","ガ"],["gi","ギ"],["gu","グ"],["ge","ゲ"],["go","ゴ"]],
  [["za","ザ"],["ji","ジ"],["zu","ズ"],["ze","ゼ"],["zo","ゾ"]],
  [["da","ダ"],["ji","ヂ"],["zu","ヅ"],["de","デ"],["do","ド"]],
  [["ba","バ"],["bi","ビ"],["bu","ブ"],["be","ベ"],["bo","ボ"]],
];
const HANDAKUTEN_KATAKANA_ROWS = [
  [["pa","パ"],["pi","ピ"],["pu","プ"],["pe","ペ"],["po","ポ"]],
];

// ---- Yōon (拗音): konsonan + や/ゆ/よ kecil ----
const YOON_HIRAGANA_ROWS = [
  [["kya","きゃ"],["kyu","きゅ"],["kyo","きょ"]],
  [["sha","しゃ"],["shu","しゅ"],["sho","しょ"]],
  [["cha","ちゃ"],["chu","ちゅ"],["cho","ちょ"]],
  [["nya","にゃ"],["nyu","にゅ"],["nyo","にょ"]],
  [["hya","ひゃ"],["hyu","ひゅ"],["hyo","ひょ"]],
  [["mya","みゃ"],["myu","みゅ"],["myo","みょ"]],
  [["rya","りゃ"],["ryu","りゅ"],["ryo","りょ"]],
  [["gya","ぎゃ"],["gyu","ぎゅ"],["gyo","ぎょ"]],
  [["ja","じゃ"],["ju","じゅ"],["jo","じょ"]],
  [["bya","びゃ"],["byu","びゅ"],["byo","びょ"]],
  [["pya","ぴゃ"],["pyu","ぴゅ"],["pyo","ぴょ"]],
];
const YOON_KATAKANA_ROWS = [
  [["kya","キャ"],["kyu","キュ"],["kyo","キョ"]],
  [["sha","シャ"],["shu","シュ"],["sho","ショ"]],
  [["cha","チャ"],["chu","チュ"],["cho","チョ"]],
  [["nya","ニャ"],["nyu","ニュ"],["nyo","ニョ"]],
  [["hya","ヒャ"],["hyu","ヒュ"],["hyo","ヒョ"]],
  [["mya","ミャ"],["myu","ミュ"],["myo","ミョ"]],
  [["rya","リャ"],["ryu","リュ"],["ryo","リョ"]],
  [["gya","ギャ"],["gyu","ギュ"],["gyo","ギョ"]],
  [["ja","ジャ"],["ju","ジュ"],["jo","ジョ"]],
  [["bya","ビャ"],["byu","ビュ"],["byo","ビョ"]],
  [["pya","ピャ"],["pyu","ピュ"],["pyo","ピョ"]],
];

function flattenKana(rows){
  const flat = [];
  rows.forEach(r=>r.forEach(c=>{ if(c) flat.push(c); }));
  return flat;
}

function buildKanaQuiz(rowSets, label, count){
  let flat = [];
  rowSets.forEach(rows=>flat = flat.concat(flattenKana(rows)));
  const qs = [];
  const pool = [...flat].sort(()=>Math.random()-0.5).slice(0, count || 15);
  pool.forEach(([romaji,kana])=>{
    const distractors = flat.filter(x=>x[0]!==romaji).sort(()=>Math.random()-0.5).slice(0,3).map(x=>x[1]);
    const options = [...distractors, kana].sort(()=>Math.random()-0.5);
    qs.push({
      q: `Huruf ${label} untuk bunyi "${romaji}" adalah?`,
      options,
      answer: options.indexOf(kana),
      explain: `${kana} dibaca "${romaji}".`
    });
  });
  return qs;
}

// ---- N5 (Minna no Nihongo I, Bab 1–25) dikelompokkan ----
const N5_GROUPS = [
  {
    id:"n5a", name:"Bab 1–8: Dasar Kalimat",
    vocab:[
      ["わたし","watashi","saya"],["あなた","anata","kamu/Anda"],["せんせい","sensei","guru"],
      ["がくせい","gakusei","siswa/mahasiswa"],["かいしゃいん","kaishain","karyawan perusahaan"],
      ["これ","kore","ini"],["それ","sore","itu (dekat lawan bicara)"],["あれ","are","itu (jauh)"],
      ["ほん","hon","buku"],["じしょ","jisho","kamus"],["がっこう","gakkou","sekolah"],
      ["いま","ima","sekarang"],["いきます","ikimasu","pergi"],["たべます","tabemasu","makan"],
      ["のみます","nomimasu","minum"],["あります","arimasu","ada (benda mati)"],
      ["います","imasu","ada (makhluk hidup)"]
    ],
    grammar:[
      {p:"A は B です", ex:"わたしは がくせいです。", exid:"Saya adalah mahasiswa.", note:"Pola dasar kalimat nominal. Partikel「は」dibaca 'wa', menandai topik kalimat."},
      {p:"A は B ですか", ex:"あなたは せんせいですか。", exid:"Apakah Anda seorang guru?", note:"Menambahkan「か」di akhir kalimat membuatnya menjadi kalimat tanya."},
      {p:"これ/それ/あれ", ex:"これは ほんです。", exid:"Ini adalah buku.", note:"これ = dekat pembicara, それ = dekat lawan bicara, あれ = jauh dari keduanya."},
      {p:"Kata kerja + ます (bentuk sekarang/akan datang)", ex:"まいにち がっこうへ いきます。", exid:"Setiap hari saya pergi ke sekolah.", note:"Bentuk ~ます adalah bentuk sopan kata kerja, dipakai untuk kejadian sekarang/masa depan."},
      {p:"場所に あります／います", ex:"つくえの うえに ほんが あります。", exid:"Di atas meja ada buku.", note:"あります untuk benda mati, います untuk manusia/hewan."}
    ],
    quiz:[
      {q:"わたしは がくせい＿です。 (partikel yang tepat)", options:["は","を","で","へ"], answer:0, explain:"「は」menandai topik: 'Saya adalah ...'"},
      {q:"Arti dari 「これ」?", options:["Itu (jauh)","Ini","Kamu","Buku"], answer:1, explain:"これ = ini (dekat pembicara)."},
      {q:"Kata kerja untuk 'ada' pada benda mati?", options:["います","あります","たべます","いきます"], answer:1, explain:"あります dipakai untuk benda mati."},
      {q:"「がくせい」artinya?", options:["Guru","Karyawan","Siswa/mahasiswa","Sekolah"], answer:2, explain:"がくせい = siswa/mahasiswa."},
      {q:"Bagaimana membuat kalimat tanya dari 「〜です」?", options:["Tambah「ね」","Tambah「か」","Ganti jadi「ました」","Tambah「よ」"], answer:1, explain:"Menambahkan「か」di akhir membuat kalimat menjadi pertanyaan."}
    ]
  },
  {
    id:"n5b", name:"Bab 9–16: Sifat, Waktu & Kemampuan",
    vocab:[
      ["おおきい","ookii","besar"],["ちいさい","chiisai","kecil"],["たかい","takai","mahal/tinggi"],
      ["やすい","yasui","murah"],["きれいな","kirei na","cantik/bersih"],["げんきな","genki na","sehat/bersemangat"],
      ["すきです","suki desu","suka"],["きらいです","kirai desu","tidak suka"],["じょうずです","jouzu desu","pandai/mahir"],
      ["へたです","heta desu","tidak mahir"],["まえ","mae","depan/sebelum"],["うしろ","ushiro","belakang"],
      ["なか","naka","dalam"],["いちばん","ichiban","paling/nomor satu"],["～より","yori","daripada"]
    ],
    grammar:[
      {p:"Kata sifat い / な", ex:"この りんごは おおきいです。／へやは きれいです。", exid:"Apel ini besar. / Kamarnya bersih.", note:"Kata sifat -i berakhiran い (おおきい), kata sifat -na butuh な sebelum kata benda (きれいな へや)."},
      {p:"A は B より 〜です (perbandingan)", ex:"にほんごは えいごより むずかしいです。", exid:"Bahasa Jepang lebih sulit daripada bahasa Inggris.", note:"Pola membandingkan dua hal, 'A lebih ~ daripada B'."},
      {p:"～の なかで いちばん ～", ex:"くだものの なかで、りんごが いちばん すきです。", exid:"Di antara buah-buahan, saya paling suka apel.", note:"Menyatakan sesuatu yang paling unggul dalam sebuah kelompok."},
      {p:"～が すき/きらい/じょうず/へた です", ex:"わたしは りょうりが じょうずです。", exid:"Saya pandai memasak.", note:"Objek dari suka/benci/mahir/tidak mahir ditandai partikel「が」, bukan「を」."}
    ],
    quiz:[
      {q:"Bentuk kata sifat -na di depan kata benda untuk 'きれい' (cantik)?", options:["きれいい","きれいな","きれいだ","きれいの"], answer:1, explain:"Kata sifat -na perlu「な」sebelum kata benda: きれいな へや."},
      {q:"わたしは スポーツ＿ すきです。", options:["を","が","に","で"], answer:1, explain:"Objek dari すき ditandai partikel「が」."},
      {q:"Arti 「へたです」?", options:["Mahir","Suka","Tidak mahir","Murah"], answer:2, explain:"へたです = tidak mahir/kurang pandai."},
      {q:"Pola 'A lebih ~ daripada B' menggunakan?", options:["Aは Bより","Aが Bに","Aを Bで","Aへ Bと"], answer:0, explain:"A は B より 〜です = A lebih ~ daripada B."}
    ]
  },
  {
    id:"n5c", name:"Bab 17–25: Bentuk Kamus, Alasan & Rencana",
    vocab:[
      ["～こと が できます","koto ga dekimasu","bisa/mampu melakukan ~"],["～と おもいます","to omoimasu","saya pikir ~"],
      ["とき","toki","waktu/saat"],["～まえに","mae ni","sebelum ~"],["～たあとで","ta ato de","setudah ~"],
      ["～なければ なりません","nakereba narimasen","harus ~"],["～なくても いいです","nakutemo ii desu","tidak perlu ~"],
      ["～つもりです","tsumori desu","berniat/berencana ~"],["～ほうが いいです","hou ga ii desu","sebaiknya ~"],
      ["～そうです","sou desu","katanya ~ (berita)/kelihatannya ~"],["～らしいです","rashii desu","sepertinya ~"]
    ],
    grammar:[
      {p:"辞書形 + ことが できます", ex:"わたしは かんじを よむことが できます。", exid:"Saya bisa membaca kanji.", note:"Menyatakan kemampuan, kata kerja diubah ke bentuk kamus (dictionary form) + ことができます。"},
      {p:"普通形 + と おもいます", ex:"あした あめが ふると おもいます。", exid:"Saya pikir besok akan hujan.", note:"Menyatakan pendapat/dugaan, kata kerja/sifat dalam bentuk biasa (plain form)."},
      {p:"～なければ なりません", ex:"レポートを かかなければ なりません。", exid:"Saya harus menulis laporan.", note:"Menyatakan kewajiban, dari bentuk ない + ければ なりません。"},
      {p:"～たほうが いいです", ex:"はやく ねたほうが いいです。", exid:"Sebaiknya cepat tidur.", note:"Memberi saran, kata kerja bentuk た + ほうが いいです。"},
      {p:"～つもりです", ex:"らいねん にほんへ いくつもりです。", exid:"Saya berencana pergi ke Jepang tahun depan.", note:"Menyatakan niat/rencana ke depan."}
    ],
    quiz:[
      {q:"'Saya harus pergi' dalam pola ~なければなりません menggunakan kata kerja bentuk?", options:["ます形","ない形","て形","た形"], answer:1, explain:"~なければなりません dibentuk dari bentuk ない (nai-form) + ければなりません。"},
      {q:"Fungsi dari ～ことができます?", options:["Menyatakan larangan","Menyatakan kemampuan","Menyatakan alasan","Menyatakan waktu"], answer:1, explain:"～ことができます = bisa/mampu melakukan sesuatu."},
      {q:"「～つもりです」artinya?", options:["Sebaiknya","Berencana/berniat","Harus","Tidak perlu"], answer:1, explain:"～つもりです menyatakan niat atau rencana."},
      {q:"あした あめが ふる＿ おもいます。", options:["は","を","と","が"], answer:2, explain:"Pola ～とおもいます, partikel「と」menandai isi pikiran."}
    ]
  }
];

// ---- N4 (Minna no Nihongo II, Bab 26–50) dikelompokkan ----
const N4_GROUPS = [
  {
    id:"n4a", name:"Bab 26–33: Sopan Santun & Pengandaian",
    vocab:[
      ["～ようです","you desu","sepertinya ~ (kesan)"],["～かもしれません","kamoshiremasen","mungkin ~"],
      ["～ば","ba","jika ~ (bentuk pengandaian)"],["～たら","tara","jika/setelah ~"],["～なら","nara","kalau memang ~"],
      ["～と","to","jika ~ (pasti terjadi)"],["おいわい","oiwai","ucapan selamat/hadiah perayaan"],
      ["けいご","keigo","bahasa hormat"],["さしあげます","sashiagemasu","memberi (merendah)"],
      ["いただきます","itadakimasu","menerima (merendah)"],["くださいます","kudasaimasu","memberi (menghormat lawan)"]
    ],
    grammar:[
      {p:"４つの条件形：と／ば／たら／なら", ex:"はるに なると、さくらが さきます。", exid:"Kalau musim semi tiba, sakura mekar.", note:"Empat bentuk pengandaian punya nuansa berbeda: と (kepastian alami), ば (syarat umum), たら (setelah/jika, paling fleksibel), なら (berdasarkan topik yang disebut lawan bicara)."},
      {p:"～かもしれません", ex:"あした ゆきが ふるかもしれません。", exid:"Besok mungkin akan turun salju.", note:"Menyatakan kemungkinan/dugaan yang tidak terlalu yakin."},
      {p:"敬語：あげる・もらう・くれる (bentuk hormat)", ex:"せんせいに ほんを いただきました。", exid:"Saya menerima buku dari guru (dengan hormat).", note:"いただく = bentuk merendah dari もらう, さしあげる = bentuk merendah dari あげる。"}
    ],
    quiz:[
      {q:"Bentuk pengandaian yang menekankan kepastian alami/hukum alam?", options:["たら","なら","と","ば"], answer:2, explain:"～と dipakai untuk hal yang pasti terjadi, seperti hukum alam."},
      {q:"「かもしれません」menunjukkan?", options:["Kepastian penuh","Kemungkinan/dugaan ragu","Larangan","Kewajiban"], answer:1, explain:"～かもしれません = mungkin, tingkat keyakinan rendah."},
      {q:"Bentuk merendah dari 「もらう」(menerima)?", options:["さしあげる","くださる","いただく","なさる"], answer:2, explain:"いただく adalah bentuk kenjougo (merendahkan diri) dari もらう。"}
    ]
  },
  {
    id:"n4b", name:"Bab 34–41: Pasif, Kausatif & Perintah",
    vocab:[
      ["～れる／られる (受身)","ukemi","bentuk pasif"],["～せる／させる (使役)","shieki","bentuk kausatif (menyuruh)"],
      ["～なさい","nasai","perintah (agak lembut)"],["～すぎます","sugimasu","terlalu ~"],
      ["～やすい","yasui","mudah untuk ~"],["～にくい","nikui","sulit untuk ~"],
      ["～ておきます","te okimasu","melakukan ~ sebagai persiapan"],["～てしまいます","te shimaimasu","selesai/terlanjur melakukan ~"]
    ],
    grammar:[
      {p:"受身形 (Bentuk Pasif)", ex:"わたしは あめに ふられました。", exid:"Saya kehujanan (terkena hujan).", note:"Kata kerja grup 1: ubah akhiran u→a + れる；grup 2: hapus る + られる；する→される、くる→こられる。"},
      {p:"使役形 (Bentuk Kausatif)", ex:"せんせいは がくせいに ほんを よませました。", exid:"Guru menyuruh murid membaca buku.", note:"Menyatakan 'menyuruh/membiarkan seseorang melakukan sesuatu'. Grup 1: u→a+せる；grup 2: hapus る+させる。"},
      {p:"～すぎます", ex:"たべすぎました。おなかが いたいです。", exid:"Saya makan terlalu banyak. Perut saya sakit.", note:"Menempel di bentuk ます (dihapus ます) + すぎます, artinya 'terlalu'."},
      {p:"～ておきます", ex:"パーティーの まえに りょうりを つくっておきます。", exid:"Saya akan menyiapkan masakan sebelum pesta.", note:"Melakukan sesuatu sebagai persiapan untuk nanti."}
    ],
    quiz:[
      {q:"Bentuk pasif dari 「よむ」(membaca)?", options:["よませる","よまれる","よめる","よんでいる"], answer:1, explain:"Grup 1, u→a+れる: よむ→よまれる。"},
      {q:"「たべすぎました」artinya?", options:["Belum makan","Makan terlalu banyak","Ingin makan","Selesai makan"], answer:1, explain:"～すぎます = terlalu; たべすぎる = makan terlalu banyak."},
      {q:"Fungsi bentuk kausatif (使役形)?", options:["Menyatakan pasif","Menyuruh/membiarkan orang lain melakukan","Menyatakan kemampuan","Menyatakan pengandaian"], answer:1, explain:"使役形 dipakai saat seseorang menyuruh/mengizinkan orang lain melakukan tindakan."}
    ]
  },
  {
    id:"n4c", name:"Bab 42–50: Keigo & Ekspresi Lanjutan",
    vocab:[
      ["尊敬語","sonkeigo","bahasa hormat untuk meninggikan lawan bicara"],["謙譲語","kenjougo","bahasa merendah untuk diri sendiri"],
      ["いらっしゃいます","irasshaimasu","ada/pergi/datang (hormat)"],["おっしゃいます","osshaimasu","berkata (hormat)"],
      ["まいります","mairimasu","pergi/datang (merendah)"],["もうします","moushimasu","berkata (merendah/nama saya)"],
      ["～ば～ほど","ba hodo","semakin ~ semakin ~"],["～のに","noni","padahal ~"],["～ように","you ni","supaya ~"]
    ],
    grammar:[
      {p:"尊敬語 vs 謙譲語", ex:"しゃちょうは いま いらっしゃいます。／わたしは あした まいります。", exid:"Direktur sedang ada di tempat. / Saya akan datang besok.", note:"尊敬語 meninggikan lawan bicara/orang yang dibicarakan; 謙譲語 merendahkan diri sendiri saat berbicara ke atasan/orang yang dihormati."},
      {p:"～ば～ほど", ex:"べんきょうすればするほど、じょうずに なります。", exid:"Semakin banyak belajar, semakin mahir.", note:"Pola untuk menyatakan hubungan proporsional: semakin A semakin B."},
      {p:"～のに", ex:"がんばったのに、しけんに おちました。", exid:"Padahal sudah berusaha keras, tapi gagal ujian.", note:"Menyatakan hasil yang berlawanan dengan harapan/usaha, mengandung nuansa kecewa."}
    ],
    quiz:[
      {q:"「いらっしゃいます」adalah bentuk hormat dari?", options:["たべます","います／いきます／きます","のみます","します"], answer:1, explain:"いらっしゃいます adalah sonkeigo untuk います/いきます/きます。"},
      {q:"「～のに」mengandung nuansa?", options:["Kepastian","Harapan terkabul","Kekecewaan/berlawanan harapan","Perintah"], answer:2, explain:"～のに menyatakan sesuatu yang berlawanan dengan yang diharapkan, sering nuansa kecewa."},
      {q:"Bentuk merendah (謙譲語) untuk 'saya pergi/datang'?", options:["いらっしゃいます","なさいます","まいります","めしあがります"], answer:2, explain:"まいります = kenjougo dari いきます/きます。"}
    ]
  }
];

// ---- N3 grammar (JLPT N3 umum) ----
const N3_GROUP = {
  id:"n3", name:"Tata Bahasa Inti N3",
  vocab:[
    ["～において","ni oite","dalam hal/pada (formal)"],["～に関して","ni kanshite","mengenai/berkaitan dengan"],
    ["～に対して","ni taishite","terhadap"],["～わけではない","wake dewa nai","bukan berarti ~"],
    ["～わけがない","wake ga nai","tidak mungkin ~"],["～ざるを得ない","zaru wo enai","terpaksa harus ~"],
    ["～上で","ue de","setelah/dalam proses ~"],["～たびに","tabi ni","setiap kali ~"],
    ["～に違いない","ni chigai nai","pasti ~ (yakin)"],["～ものの","mono no","meskipun ~"]
  ],
  grammar:[
    {p:"～において／に関して／に対して", ex:"この会議において、新しい計画について話します。", exid:"Dalam rapat ini, kami akan membahas rencana baru.", note:"Tiga pola formal: において (dalam hal/tempat), に関して (mengenai), に対して (terhadap/kepada, sering menunjukkan sikap)."},
    {p:"～わけではない", ex:"肉が嫌いなわけではないですが、あまり食べません。", exid:"Bukan berarti saya benci daging, tapi jarang makan.", note:"Menyangkal kesimpulan yang mungkin diambil orang lain, bukan penyangkalan total."},
    {p:"～ざるを得ない", ex:"仕事だから、残業せざるを得ない。", exid:"Karena pekerjaan, terpaksa harus lembur.", note:"Menyatakan keterpaksaan melakukan sesuatu meski tidak ingin. Melekat pada bentuk ない (kecuali する→せざるを得ない)。"},
    {p:"～たびに", ex:"日本に行くたびに、寿司を食べます。", exid:"Setiap kali pergi ke Jepang, saya makan sushi.", note:"'Setiap kali X terjadi, Y juga terjadi', menempel di kata kerja bentuk kamus atau kata benda +の。"},
    {p:"～に違いない", ex:"あの人は先生に違いない。", exid:"Orang itu pasti seorang guru.", note:"Menyatakan keyakinan kuat berdasarkan bukti/dugaan, lebih kuat daripada ～かもしれない。"}
  ],
  quiz:[
    {q:"「～ざるを得ない」artinya?", options:["Boleh tidak melakukan","Terpaksa harus melakukan","Dilarang melakukan","Ingin melakukan"], answer:1, explain:"～ざるを得ない = terpaksa melakukan sesuatu meski enggan."},
    {q:"Pola yang tepat untuk 'mengenai/berkaitan dengan'?", options:["に対して","において","に関して","わけではない"], answer:2, explain:"に関して = mengenai/berkaitan dengan."},
    {q:"「肉が嫌いなわけではない」artinya?", options:["Sangat benci daging","Bukan berarti benci daging","Pasti benci daging","Terpaksa makan daging"], answer:1, explain:"～わけではない menyangkal kesimpulan langsung, bukan penyangkalan total."},
    {q:"「～たびに」digunakan untuk menyatakan?", options:["Perbandingan","Setiap kali sesuatu terjadi","Keterpaksaan","Kemungkinan"], answer:1, explain:"～たびに = setiap kali X terjadi, Y juga terjadi."},
    {q:"「～に違いない」dibanding「～かもしれない」memiliki nuansa?", options:["Lebih ragu","Lebih yakin","Sama saja","Bentuk lampau"], answer:1, explain:"～に違いない menunjukkan keyakinan yang jauh lebih kuat."}
  ]
};

// ---- N2 grammar (JLPT N2 umum) ----
const N2_GROUP = {
  id:"n2", name:"Tata Bahasa Inti N2",
  vocab:[
    ["～にもかかわらず","nimo kakawarazu","meskipun/walaupun"],["～を問わず","wo towazu","tanpa memandang/terlepas dari"],
    ["～ものだから","mono dakara","karena (alasan, agak emosional)"],["～に伴って","ni tomonatte","seiring dengan"],
    ["～に基づいて","ni motozuite","berdasarkan"],["～かねない","kanenai","bisa jadi/berpotensi (hal negatif)"],
    ["～かねる","kaneru","sulit untuk melakukan ~ (halus, formal)"],["～はもとより","wa motoyori","bukan hanya ~ tapi juga ~"],
    ["～につれて","ni tsurete","seiring/sejalan dengan"],["～を契機に","wo keiki ni","dengan momentum/kesempatan ~"]
  ],
  grammar:[
    {p:"～にもかかわらず", ex:"雨にもかかわらず、試合は行われた。", exid:"Meskipun hujan, pertandingan tetap dilaksanakan.", note:"Lebih formal daripada のに, menyatakan sesuatu terjadi berlawanan dengan kondisi yang disebutkan."},
    {p:"～を問わず", ex:"経験を問わず、誰でも応募できます。", exid:"Tanpa memandang pengalaman, siapa saja bisa mendaftar.", note:"'Terlepas dari/tanpa memandang X', sering dipakai untuk syarat/kriteria (usia, jenis kelamin, pengalaman)."},
    {p:"～かねない", ex:"無理をすると、病気になりかねない。", exid:"Kalau memaksakan diri, bisa jadi jatuh sakit.", note:"Menyatakan kemungkinan terjadinya hal negatif/buruk. Melekat pada bentuk ます (dihapus ます)。"},
    {p:"～かねる", ex:"その質問にはお答えしかねます。", exid:"Saya sulit menjawab pertanyaan itu (dengan halus).", note:"Ungkapan formal untuk menolak/menyatakan kesulitan secara sopan, sering dipakai di layanan pelanggan."},
    {p:"～に基づいて", ex:"データに基づいて、計画を立てました。", exid:"Saya menyusun rencana berdasarkan data.", note:"'Berdasarkan X', menunjukkan dasar/landasan suatu tindakan."}
  ],
  quiz:[
    {q:"「～かねない」digunakan untuk menyatakan?", options:["Kemungkinan hal baik","Kemungkinan hal negatif/buruk","Kepastian","Larangan"], answer:1, explain:"～かねない menyatakan potensi terjadinya sesuatu yang tidak diinginkan."},
    {q:"「経験を問わず」artinya?", options:["Karena pengalaman","Berdasarkan pengalaman","Tanpa memandang pengalaman","Meskipun berpengalaman"], answer:2, explain:"～を問わず = terlepas dari/tanpa memandang."},
    {q:"「お答えしかねます」adalah ungkapan untuk?", options:["Menerima dengan senang hati","Menolak/menyatakan kesulitan secara sopan","Menjawab dengan yakin","Meminta maaf berlebihan"], answer:1, explain:"～かねる = ungkapan halus untuk menyatakan kesulitan/penolakan."},
    {q:"「雨にもかかわらず」sepadan maknanya dengan?", options:["雨だから","雨なのに","雨ならば","雨として"], answer:1, explain:"～にもかかわらず bermakna serupa dengan ～のに, yaitu 'meskipun'."},
    {q:"「データに基づいて」artinya?", options:["Terlepas dari data","Berdasarkan data","Meskipun ada data","Seiring dengan data"], answer:1, explain:"～に基づいて = berdasarkan."}
  ]
};

const LEVELS = [
  {id:"dasar", name:"Dasar", full:"Hiragana & Katakana"},
  {id:"n5", name:"N5", full:"Minna no Nihongo I", groups:N5_GROUPS},
  {id:"n4", name:"N4", full:"Minna no Nihongo II", groups:N4_GROUPS},
  {id:"n3", name:"N3", full:"Tata Bahasa Menengah", groups:[N3_GROUP]},
  {id:"n2", name:"N2", full:"Tata Bahasa Lanjut", groups:[N2_GROUP]},
];

// ---- Tes Penempatan (campuran N5–N2) ----
const PLACEMENT_TEST = [
  {level:"n5", q:"これは＿ですか。(ini apa?)", options:["なん","だれ","どこ","いつ"], answer:0},
  {level:"n5", q:"わたしは まいにち がっこうへ＿。", options:["いきます","たべます","のみます","みます"], answer:0},
  {level:"n5", q:"つくえの うえに ほんが＿。", options:["います","あります","します","いいます"], answer:1},
  {level:"n5", q:"りんごは バナナ＿ たかいです。", options:["が","を","より","でも"], answer:2},
  {level:"n4", q:"あした ゆきが ふる＿しれません。", options:["か","かも","でも","のに"], answer:1},
  {level:"n4", q:"よむ の受身形（誰かに読まれる）は?", options:["よませる","よまれる","よめる","よんでいる"], answer:1},
  {level:"n4", q:"はやく ねた＿ いいです。", options:["ほうが","のに","ために","わりに"], answer:0},
  {level:"n4", q:"せんせいに ほんを＿。（謙譲語）", options:["あげました","くれました","いただきました","くださいました"], answer:2},
  {level:"n3", q:"肉が嫌いな＿ですが、あまり食べません。", options:["わけ","わけではない","わけがない","わけにはいかない"], answer:1},
  {level:"n3", q:"仕事だから、残業せ＿。", options:["ざるを得ない","ずにはいられない","ばかりだ","つつある"], answer:0},
  {level:"n3", q:"日本に行く＿、寿司を食べます。", options:["たびに","うちに","あいだ","ところ"], answer:0},
  {level:"n2", q:"雨＿、試合は行われた。", options:["にもかかわらず","によって","にとって","において"], answer:0},
  {level:"n2", q:"経験＿、誰でも応募できます。", options:["に基づいて","を問わず","に伴って","はもとより"], answer:1},
  {level:"n2", q:"無理をすると、病気になり＿。", options:["かねる","かねない","がたい","っぽい"], answer:1},
  {level:"n2", q:"データ＿、計画を立てました。", options:["を問わず","にもかかわらず","に基づいて","につけ"], answer:2},
];
