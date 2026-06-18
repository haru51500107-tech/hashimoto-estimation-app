import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine } from "recharts";

// ───────────────────────────────────────────────
// マスタデータ
// ───────────────────────────────────────────────
const USAGE_LIST = ["工場","事務所","商業","住宅","倉庫","医療","教育","店舗","共同住宅","その他","宗教","高齢福祉","宿泊","会館","他福祉","体育館","庁舎"];

const CROSS_TABLE = {
  "工場":    {"500未満":[265164,10],"500-1,000":[247198,2],"1,000-3,000":[281688,12],"3,000-5,000":[255141,3],"5,000-10,000":[278635,3],"10,000以上":[100306,1]},
  "事務所":  {"500未満":[275373,16],"500-1,000":[379706,5],"1,000-3,000":[221320,2],"3,000-5,000":[234340,1]},
  "商業":    {"500未満":[381564,4],"500-1,000":[322128,4],"1,000-3,000":[176454,6],"3,000-5,000":[115906,3],"5,000-10,000":[173093,1]},
  "住宅":    {"500未満":[188134,1],"500-1,000":[445763,4],"1,000-3,000":[376873,8],"3,000-5,000":[145044,2],"5,000-10,000":[239795,1]},
  "倉庫":    {"500未満":[275150,2],"500-1,000":[260175,2],"1,000-3,000":[160897,4],"3,000-5,000":[133852,4],"10,000以上":[158631,2]},
  "医療":    {"500未満":[295684,7],"500-1,000":[335468,1],"1,000-3,000":[437199,3]},
  "教育":    {"500未満":[355848,2],"500-1,000":[259308,2],"1,000-3,000":[395814,3],"3,000-5,000":[294600,1],"5,000-10,000":[206557,1]},
  "店舗":    {"500未満":[367674,1],"1,000-3,000":[277171,4],"3,000-5,000":[924317,1],"5,000-10,000":[927673,1]},
  "共同住宅":{"500未満":[643906,1],"500-1,000":[412328,4],"3,000-5,000":[243473,1]},
  "その他":  {"500未満":[300280,1],"500-1,000":[651587,1],"3,000-5,000":[282933,1]},
  "宗教":    {"1,000-3,000":[544279,2]},
  "高齢福祉":{"1,000-3,000":[253855,2]},
  "宿泊":    {"500未満":[206747,1],"1,000-3,000":[475129,1]},
  "会館":    {"1,000-3,000":[273735,1]},
  "他福祉":  {"500未満":[872238,1]},
  "体育館":  {"1,000-3,000":[592177,1]},
  "庁舎":    {"10,000以上":[317008,1]},
};

const USAGE_DATA = {
  "工場":    [31,267480,100306,493311,[6031,6282,8792,5290,7797,46345,7484,1289,6409,20425,16297]],
  "事務所":  [24,268502,144144,779740,[6158,4836,6675,3256,4655,32434,8518,3003,16646,20243,23391]],
  "商業":    [18,190960,82939,432500,[6370,3710,5605,2796,3358,31906,6299,538,10802,16897,10979]],
  "住宅":    [16,374107,118834,604923,[6919,4835,15079,24007,19905,4548,1912,4344,20507,28209,23477]],
  "倉庫":    [14,185655,88907,352050,[5495,5188,7787,3040,5713,49078,2908,284,1717,14877,6319]],
  "医療":    [11,335468,138947,590039,[5143,5594,7201,3853,7312,34774,5352,2497,17591,27086,28802]],
  "教育":    [9,267781,184523,470671,[6808,8499,8627,4528,7506,37445,10735,2821,14957,23451,21483]],
  "店舗":    [7,310481,158199,927673,[9490,10445,8193,3614,7076,52189,9378,3114,13399,27115,11664]],
  "共同住宅":[6,412328,243473,643906,[10273,7228,18425,28652,26120,0,508,5218,19851,32799,29076]],
  "その他":  [3,300280,282933,651587,[11233,4654,12827,10238,9072,17428,12411,2273,40020,47345,11501]],
  "宗教":    [2,544279,524375,564183,[14983,12273,20774,23431,29001,48946,3273,6984,33429,26608,16017]],
  "高齢福祉":[2,253855,253598,254113,[5731,3229,4552,2507,3071,45561,0,3341,19230,30345,28928]],
  "宿泊":    [2,340938,206747,475129,[7033,7291,9302,4795,4553,27884,10475,4082,58900,29137,34993]],
  "会館":    [1,273735,273735,273735,[16724,10491,14295,23640,24600,2375,272,5927,11546,0,0]],
  "他福祉":  [1,872238,872238,872238,[10019,9054,27175,54036,21131,0,817,16551,0,22207,334391]],
  "体育館":  [1,592177,592177,592177,[10319,10657,21277,11253,19812,112113,42227,3998,53666,0,0]],
  "庁舎":    [1,317008,317008,317008,[0,10060,14834,8886,15028,66020,121,1969,14159,2304,1036]],
};

const WORK_LABELS=["直接仮設費","土工事","コンクリート工事","型枠工事","鉄筋工事","鉄骨工事","屋根・板金","防水工事","内装工事","電気設備","衛生設備"];

const IDX_GUIDES=[
  {name:"直接仮設費",avg:12100,area:"延床",hints:["延床<1,000m²→1.13 / 1,000-3,000m²→1.00 / >5,000m²→0.88-0.91","3F以下→0.90-0.95 / 4-8F→1.00 / 15F超→1.04-1.05","（使用しない場合は1）"]},
  {name:"土・地業工事",avg:54400,area:"地階床",hints:["地下なし→1.00 / 地階<400m²→1.10-1.15","形状比1.0→1.00 / 1.5→1.05 / 2.0→1.10","地下1階→1.00 / 地下2階→1.02-1.05"]},
  {name:"躯体工事",avg:35000,area:"延床",hints:["地下なし→1.00 / 地下あり→1.03-1.05","基準階>1,000m²→0.99 / <400m²→1.09-1.11","5F以下→1.00 / 6-10F→1.01-1.02 / 15F超→1.04"]},
  {name:"外部仕上げ",avg:12000,area:"延床",hints:["標準グレード・600m²→1.00 / 高グレード→1.3-1.5","形状比1.0→1.00 / 1.5→1.25 / 2.0→1.58","（使用しない場合は1）"]},
  {name:"内部仕上げ",avg:20000,area:"延床",hints:["標準→1.00-1.04 / 高グレード→1.3-2.0","形状比1.0→1.00 / 1.5→1.05","高層ほど低下 / 15F超→0.96-0.98"]},
];

const JIJITSU_ITEMS=[
  {name:"直接仮設",   default:12200, type:"T"},
  {name:"土木・地業", default:14950, type:"T"},
  {name:"躯体",       default:51030, type:"T"},
  {name:"外部仕上げ", default:26580, type:"EXT"},
  {name:"内部仕上げ", default:29750, type:"INT"},
  {name:"電気設備",   default:24030, type:"EQ"},
  {name:"空調設備",   default:26300, type:"EQ"},
  {name:"給排水衛生", default:8570,  type:"EQ"},
  {name:"昇降機",     default:8640,  type:"EQ"},
];

// ───────────────────────────────────────────────
// ヘルパー
// ───────────────────────────────────────────────
const fmt = n => n > 0 ? Math.round(n).toLocaleString("ja-JP") : "—";
const fmtOku = n => n > 0 ? `${(n/1e8).toFixed(2)} 億円` : "—";
const num = v => parseFloat(v) || 0;

const getScaleBand = area => {
  const a = num(area);
  if (!a) return "";
  if (a < 500) return "500未満";
  if (a < 1000) return "500-1,000";
  if (a < 3000) return "1,000-3,000";
  if (a < 5000) return "3,000-5,000";
  if (a < 10000) return "5,000-10,000";
  return "10,000以上";
};

const lookupDB = (usage, scaleBand) => {
  if (!usage || !scaleBand) return null;
  const row = CROSS_TABLE[usage];
  if (!row) return null;
  const entry = row[scaleBand];
  if (!entry) return null;
  const ud = USAGE_DATA[usage];
  return { unitPrice: entry[0], n: entry[1], min: ud?.[2]??0, max: ud?.[3]??0 };
};

// ───────────────────────────────────────────────
// 初期状態
// ───────────────────────────────────────────────
const initState = () => ({
  projectName: "",
  usage: "",
  floorArea: "",
  // ① 坪単価法
  tankaRows: [
    {usage:"", price:"", area:""},
    {usage:"", price:"", area:""},
    {usage:"", price:"", area:""},
  ],
  // ② 指数変動法
  idxRows: IDX_GUIDES.map(g => ({avg: g.avg, i1:"1", i2:"1", i3:"1"})),
  setsubiRate: "0.6",
  shoukeihiRate: "0.2",
  // ③ 部位別比較法
  hoseiJiki: "0.1",
  hoseiExt: "0",
  hoseiInt: "0",
  hoseiEq: "0",
  jijitsuFloor: "",
  jijitsuRows: JIJITSU_ITEMS.map(it => ({price: String(it.default)})),
  shokeiRate: "0.15",
  // 補正
  ruijiIdx: "99.4",
  keikakuIdx: "110.1",
  adoptedMethod: "",
});

// ───────────────────────────────────────────────
// 計算ロジック
// ───────────────────────────────────────────────
const calcTanka = (rows) => rows.reduce((s,r) => s + num(r.price)*num(r.area), 0);

const calcJishu = (state) => {
  const fa = num(state.floorArea);
  if (!fa) return 0;
  let sum5 = 0;
  state.idxRows.forEach((r,i) => {
    const corrected = Math.round(r.avg * num(r.i1) * num(r.i2) * num(r.i3));
    const area = i===1 ? (fa * 0.12) : fa; // 土地業は地階面積目安
    sum5 += corrected * area;
  });
  const unitSum5 = state.idxRows.reduce((s,r) => s + Math.round(r.avg*num(r.i1)*num(r.i2)*num(r.i3)), 0);
  const setsubiUnit = Math.round(unitSum5 * num(state.setsubiRate));
  const shoukeiUnit = Math.round((unitSum5 + setsubiUnit) * num(state.shoukeihiRate));
  return (unitSum5 + setsubiUnit + shoukeiUnit) * fa;
};

const calcJijitsu = (state) => {
  const fa = num(state.jijitsuFloor) || num(state.floorArea);
  if (!fa) return 0;
  const jk = num(state.hoseiJiki);
  const ext = num(state.hoseiExt);
  const int_ = num(state.hoseiInt);
  const eq = num(state.hoseiEq);
  let total = 0;
  state.jijitsuRows.forEach((r,i) => {
    const it = JIJITSU_ITEMS[i];
    let corrected = Math.round(num(r.price) * (1 + jk));
    if (it.type==="EXT") corrected = Math.round(num(r.price)*(1+jk)*(1+ext));
    if (it.type==="INT") corrected = Math.round(num(r.price)*(1+jk)*(1+int_));
    if (it.type==="EQ")  corrected = Math.round(num(r.price)*(1+jk)*(1+eq));
    total += corrected * fa;
  });
  const shoukehi = Math.round(total * num(state.shokeiRate));
  return total + shoukehi;
};

const calcCorrRate = (state) => {
  const r = num(state.keikakuIdx)/num(state.ruijiIdx) - 1;
  return Math.round(r*10000)/10000;
};

// ───────────────────────────────────────────────
// UIパーツ
// ───────────────────────────────────────────────
const Card = ({children, className=""}) => (
  <div className={`bg-white rounded-xl shadow-sm border border-gray-100 ${className}`}>{children}</div>
);

const SectionTitle = ({icon, title, sub}) => (
  <div className="flex items-start gap-3 mb-4">
    <span className="text-2xl">{icon}</span>
    <div>
      <h3 className="font-bold text-gray-800 text-base leading-tight">{title}</h3>
      {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const Label = ({children}) => <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{children}</span>;

const InputYellow = ({value, onChange, placeholder, type="text", className=""}) => (
  <input
    type={type}
    value={value}
    onChange={e=>onChange(e.target.value)}
    placeholder={placeholder}
    className={`w-full bg-yellow-50 border-2 border-yellow-300 rounded-lg px-3 py-2 text-sm font-bold text-blue-900 focus:outline-none focus:border-yellow-500 ${className}`}
  />
);

const Select = ({value, onChange, options, placeholder}) => (
  <select
    value={value}
    onChange={e=>onChange(e.target.value)}
    className="w-full bg-yellow-50 border-2 border-yellow-300 rounded-lg px-3 py-2 text-sm font-bold text-blue-900 focus:outline-none focus:border-yellow-500"
  >
    <option value="">{placeholder}</option>
    {options.map(o=><option key={o} value={o}>{o}</option>)}
  </select>
);

const ResultBox = ({label, value, sub, large, green}) => (
  <div className={`rounded-xl p-4 ${green ? "bg-green-50 border-2 border-green-200" : "bg-blue-50 border border-blue-100"}`}>
    <div className={`text-xs font-semibold ${green ? "text-green-700" : "text-blue-500"} mb-1`}>{label}</div>
    <div className={`font-bold tabular-nums ${large ? "text-2xl text-gray-900" : "text-lg text-blue-900"}`}>{value}</div>
    {sub && <div className="text-xs text-gray-400 mt-0.5">{sub}</div>}
  </div>
);

const Hint = ({text}) => (
  <div className="flex items-start gap-1.5 mt-1">
    <span className="text-green-600 text-xs mt-0.5">💡</span>
    <span className="text-xs text-green-700 leading-snug">{text}</span>
  </div>
);

const StepNav = ({step, total, onPrev, onNext, nextLabel, canNext}) => (
  <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 flex gap-3 z-50">
    {step > 1 && (
      <button onClick={onPrev}
        className="flex-1 border-2 border-gray-200 rounded-xl py-3 text-sm font-bold text-gray-500 active:bg-gray-50">
        ← 戻る
      </button>
    )}
    <button onClick={onNext} disabled={!canNext}
      className={`flex-[2] rounded-xl py-3 text-sm font-bold text-white transition-colors ${canNext ? "bg-blue-700 active:bg-blue-800" : "bg-gray-300"}`}>
      {nextLabel || `次へ →`}
    </button>
  </div>
);

// ───────────────────────────────────────────────
// STEP 1: 基本情報
// ───────────────────────────────────────────────
const Step1 = ({state, set}) => {
  const scaleBand = getScaleBand(state.floorArea);
  const db = lookupDB(state.usage, scaleBand);
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionTitle icon="🏗️" title="プロジェクト情報" sub="まず基本情報を入力してください"/>
        <div className="space-y-3">
          <div>
            <Label>工事名</Label>
            <div className="mt-1">
              <InputYellow value={state.projectName} onChange={v=>set("projectName",v)} placeholder="例：○○ビル新築工事"/>
            </div>
          </div>
          <div>
            <Label>建物用途</Label>
            <div className="mt-1">
              <Select value={state.usage} onChange={v=>set("usage",v)} options={USAGE_LIST} placeholder="用途を選択（17種類）"/>
            </div>
          </div>
          <div>
            <Label>延床面積（m²）</Label>
            <div className="mt-1">
              <InputYellow type="number" value={state.floorArea} onChange={v=>set("floorArea",v)} placeholder="例：5523"/>
            </div>
            {scaleBand && (
              <div className="mt-1.5 flex items-center gap-2">
                <span className="text-xs text-gray-400">規模帯：</span>
                <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded-full">{scaleBand}</span>
              </div>
            )}
          </div>
        </div>
      </Card>

      {db ? (
        <Card className="p-4 border-l-4 border-l-blue-500">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-base">📊</span>
            <span className="text-sm font-bold text-blue-800">自社DB 自動参照結果</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${db.n<=2 ? "bg-orange-100 text-orange-700" : "bg-green-100 text-green-700"}`}>
              n={db.n}{db.n<=2?" ⚠少":""}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center p-2 bg-blue-50 rounded-lg">
              <div className="text-xs text-blue-500 font-semibold">中央値</div>
              <div className="text-base font-bold text-blue-900 tabular-nums">{fmt(db.unitPrice)}</div>
              <div className="text-xs text-gray-400">円/m²</div>
            </div>
            <div className="text-center p-2 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500 font-semibold">最小</div>
              <div className="text-sm font-bold text-gray-700 tabular-nums">{fmt(db.min)}</div>
              <div className="text-xs text-gray-400">円/m²</div>
            </div>
            <div className="text-center p-2 bg-gray-50 rounded-lg">
              <div className="text-xs text-gray-500 font-semibold">最大</div>
              <div className="text-sm font-bold text-gray-700 tabular-nums">{fmt(db.max)}</div>
              <div className="text-xs text-gray-400">円/m²</div>
            </div>
          </div>
          {db.n<=2 && <p className="text-xs text-orange-600 mt-2">⚠ サンプルが少ないため参考程度にしてください</p>}
          {state.floorArea && db.unitPrice > 0 && (
            <div className="mt-3 p-3 bg-green-50 rounded-lg border border-green-100">
              <div className="text-xs text-green-700 font-semibold">DB参照 概算金額（中央値×延床面積）</div>
              <div className="text-xl font-bold text-green-900 tabular-nums mt-1">
                {fmt(db.unitPrice * num(state.floorArea))} 円
              </div>
              <div className="text-xs text-green-600">{fmtOku(db.unitPrice * num(state.floorArea))}</div>
            </div>
          )}
        </Card>
      ) : state.usage && state.floorArea ? (
        <Card className="p-4 bg-orange-50 border-orange-200">
          <p className="text-sm text-orange-700">⚠ 該当する用途×規模帯のデータがありません。②③の手法でご算出ください。</p>
        </Card>
      ) : null}
    </div>
  );
};

// ───────────────────────────────────────────────
// STEP 2: 概算手法
// ───────────────────────────────────────────────
const Step2 = ({state, set, setDeep}) => {
  const [tab, setTab] = useState(0);
  const tabs = ["① 坪単価法", "② 指数変動法", "③ 部位別比較法"];
  const fa = num(state.floorArea);

  // ①坪単価法
  const tankaTotal = calcTanka(state.tankaRows);

  // ②指数変動法 - 部位別補正後単価
  const idxResults = state.idxRows.map(r => Math.round(r.avg * num(r.i1) * num(r.i2) * num(r.i3)));
  const idxSum5 = idxResults.reduce((a,b)=>a+b,0);
  const setsubiUnit = Math.round(idxSum5 * num(state.setsubiRate));
  const shoukeiUnit = Math.round((idxSum5+setsubiUnit)*num(state.shoukeihiRate));
  const totalUnit2 = idxSum5 + setsubiUnit + shoukeiUnit;
  const jishuTotal = totalUnit2 * fa;

  // ③部位別
  const jijitsuFloor = num(state.jijitsuFloor) || fa;
  const jk=num(state.hoseiJiki), ext=num(state.hoseiExt), int_=num(state.hoseiInt), eq_=num(state.hoseiEq);
  const jijitsuCorrected = state.jijitsuRows.map((r,i)=>{
    const t=JIJITSU_ITEMS[i].type;
    if(t==="EXT") return Math.round(num(r.price)*(1+jk)*(1+ext));
    if(t==="INT") return Math.round(num(r.price)*(1+jk)*(1+int_));
    if(t==="EQ")  return Math.round(num(r.price)*(1+jk)*(1+eq_));
    return Math.round(num(r.price)*(1+jk));
  });
  const jijitsuRawTotal = jijitsuCorrected.reduce((a,b)=>a+b,0)*jijitsuFloor;
  const jijitsuTotal = jijitsuRawTotal + Math.round(jijitsuRawTotal*num(state.shokeiRate));

  return (
    <div className="space-y-3">
      {/* タブ */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1">
        {tabs.map((t,i)=>(
          <button key={i} onClick={()=>setTab(i)}
            className={`flex-1 text-xs font-bold py-2 px-1 rounded-lg transition-all ${tab===i ? "bg-white text-blue-800 shadow-sm" : "text-gray-500"}`}>
            {t}
          </button>
        ))}
      </div>

      {/* ① 坪単価法 */}
      {tab===0 && (
        <Card className="p-4">
          <SectionTitle icon="📐" title="坪単価法" sub="類似案件の床面積単価 × 計画建物面積"/>
          <p className="text-xs text-gray-400 mb-3">DB参照単価をそのまま用途1に入力するのが最も手軽です。</p>
          <div className="space-y-2">
            {state.tankaRows.map((r,i)=>(
              <div key={i} className="bg-gray-50 rounded-lg p-3 space-y-2">
                <div className="text-xs font-bold text-gray-500">用途区分 {i+1}</div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <div className="text-xs text-gray-400 mb-1">床面積単価（円/m²）</div>
                    <InputYellow type="number" value={r.price} onChange={v=>setDeep("tankaRows",i,"price",v)} placeholder="例：270000"/>
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 mb-1">計画面積（m²）</div>
                    <InputYellow type="number" value={r.area} onChange={v=>setDeep("tankaRows",i,"area",v)} placeholder={state.floorArea||"例：5523"}/>
                  </div>
                </div>
                {r.price && r.area && (
                  <div className="text-xs text-blue-600 font-bold">→ {fmt(num(r.price)*num(r.area))} 円</div>
                )}
              </div>
            ))}
          </div>
          {tankaTotal>0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <div className="text-xs text-blue-600 font-semibold">坪単価法　合計</div>
              <div className="text-2xl font-bold text-blue-900 tabular-nums">{fmt(tankaTotal)} 円</div>
              <div className="text-xs text-blue-400">{fmtOku(tankaTotal)}</div>
            </div>
          )}
        </Card>
      )}

      {/* ② 指数変動法 */}
      {tab===1 && (
        <Card className="p-4">
          <SectionTitle icon="📊" title="指数変動法" sub="平均単価 × 建物条件指数で部位別補正"/>
          {!fa && <p className="text-xs text-orange-600 mb-2">⚠ Step1で延床面積を入力してください</p>}
          <div className="space-y-3">
            {IDX_GUIDES.map((g,i)=>(
              <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                <div className="bg-gray-50 px-3 py-2 flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-700">{g.name}</span>
                  {idxResults[i]>0 && (
                    <span className="text-xs font-bold text-blue-700 tabular-nums">補正後: {fmt(idxResults[i])} 円/m²</span>
                  )}
                </div>
                <div className="p-3">
                  <div className="grid grid-cols-3 gap-2 mb-2">
                    {["指数①","指数②","指数③"].map((lbl,j)=>(
                      <div key={j}>
                        <div className="text-xs text-gray-400 mb-1">{lbl}</div>
                        <InputYellow type="number"
                          value={state.idxRows[i][`i${j+1}`]}
                          onChange={v=>setDeep("idxRows",i,`i${j+1}`,v)}
                          placeholder="1.00"/>
                      </div>
                    ))}
                  </div>
                  <div className="bg-green-50 rounded-lg p-2 space-y-1">
                    {g.hints.map((h,j)=><Hint key={j} text={`①②③: ${h}`}/>)}
                  </div>
                  <div className="mt-2">
                    <div className="text-xs text-gray-400 mb-1">平均単価（自社データで上書き可）</div>
                    <InputYellow type="number" value={state.idxRows[i].avg}
                      onChange={v=>setDeep("idxRows",i,"avg",parseInt(v)||g.avg)}/>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex gap-2 items-center">
              <span className="text-xs text-gray-500 flex-1">設備費率（①〜⑤合計に対する割合）</span>
              <div className="w-24"><InputYellow type="number" value={state.setsubiRate} onChange={v=>set("setsubiRate",v)} placeholder="0.6"/></div>
            </div>
            <div className="flex gap-2 items-center">
              <span className="text-xs text-gray-500 flex-1">諸経費率（純工事費に対する割合）</span>
              <div className="w-24"><InputYellow type="number" value={state.shoukeihiRate} onChange={v=>set("shoukeihiRate",v)} placeholder="0.2"/></div>
            </div>
          </div>
          {jishuTotal>0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <div className="text-xs text-blue-600 font-semibold">指数変動法　概算金額</div>
              <div className="text-2xl font-bold text-blue-900 tabular-nums">{fmt(jishuTotal)} 円</div>
              <div className="text-xs text-blue-400">{fmtOku(jishuTotal)}　（総額単価: {fmt(totalUnit2)} 円/m²）</div>
            </div>
          )}
        </Card>
      )}

      {/* ③ 部位別比較法 */}
      {tab===2 && (
        <Card className="p-4">
          <SectionTitle icon="🔍" title="部位別比較法（実例調整法）" sub="自社実績単価 × 補正係数"/>
          <div className="grid grid-cols-2 gap-2 mb-3">
            {[
              ["時期・地域差補正率", "hoseiJiki", "例：0.1（+10%）"],
              ["外部仕上グレードUP", "hoseiExt", "例：0（差なし）"],
              ["内部仕上グレードUP", "hoseiInt", "例：0.82"],
              ["設備グレードUP率", "hoseiEq", "例：0.85"],
            ].map(([lbl,key,ph])=>(
              <div key={key}>
                <Label>{lbl}</Label>
                <div className="mt-1"><InputYellow type="number" value={state[key]} onChange={v=>set(key,v)} placeholder={ph}/></div>
              </div>
            ))}
          </div>
          <div className="mb-2">
            <Label>延床面積（m²）</Label>
            <div className="mt-1">
              <InputYellow type="number" value={state.jijitsuFloor||state.floorArea}
                onChange={v=>set("jijitsuFloor",v)} placeholder={state.floorArea||"Step1の値が使われます"}/>
            </div>
          </div>
          <div className="border border-gray-100 rounded-xl overflow-hidden">
            <div className="bg-gray-50 grid grid-cols-12 px-3 py-2 text-xs font-semibold text-gray-500">
              <span className="col-span-5">科目</span>
              <span className="col-span-4 text-right">実績単価（円/m²）</span>
              <span className="col-span-3 text-right">補正後</span>
            </div>
            {state.jijitsuRows.map((r,i)=>(
              <div key={i} className={`grid grid-cols-12 px-3 py-2 items-center ${i%2===0?"bg-white":"bg-gray-50/50"}`}>
                <div className="col-span-5 text-xs font-medium text-gray-700">{JIJITSU_ITEMS[i].name}
                  {JIJITSU_ITEMS[i].type!=="T" && (
                    <span className="ml-1 text-xs text-orange-500">＋G</span>
                  )}
                </div>
                <div className="col-span-4">
                  <InputYellow type="number" value={r.price}
                    onChange={v=>setDeep("jijitsuRows",i,"price",v)}
                    className="text-right"/>
                </div>
                <div className="col-span-3 text-right text-xs font-bold text-blue-700 tabular-nums">
                  {r.price ? fmt(jijitsuCorrected[i]) : "—"}
                </div>
              </div>
            ))}
          </div>
          <div className="flex gap-2 items-center mt-2">
            <span className="text-xs text-gray-500 flex-1">諸経費率</span>
            <div className="w-24"><InputYellow type="number" value={state.shokeiRate} onChange={v=>set("shokeiRate",v)} placeholder="0.15"/></div>
          </div>
          {jijitsuTotal>0 && (
            <div className="mt-4 p-3 bg-blue-50 rounded-xl border border-blue-100">
              <div className="text-xs text-blue-600 font-semibold">部位別比較法　概算金額</div>
              <div className="text-2xl font-bold text-blue-900 tabular-nums">{fmt(jijitsuTotal)} 円</div>
              <div className="text-xs text-blue-400">{fmtOku(jijitsuTotal)}</div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

// ───────────────────────────────────────────────
// STEP 3: 補正
// ───────────────────────────────────────────────
const Step3 = ({state, set}) => {
  const cr = calcCorrRate(state);
  return (
    <div className="space-y-4">
      <Card className="p-4">
        <SectionTitle icon="📈" title="物価・地域補正" sub="標準建築費指数を使って時期と地域の差を補正します"/>
        <div className="space-y-3">
          <div>
            <Label>類似案件の指数（基準年・地域）</Label>
            <div className="mt-1">
              <InputYellow type="number" value={state.ruijiIdx} onChange={v=>set("ruijiIdx",v)} placeholder="例：99.4"/>
            </div>
            <Hint text="建設工業経営研究会「標準建築費指数季報」に掲載。例：2004年大阪=99.4"/>
          </div>
          <div>
            <Label>計画建物の指数（見積時点・対象地域）</Label>
            <div className="mt-1">
              <InputYellow type="number" value={state.keikakuIdx} onChange={v=>set("keikakuIdx",v)} placeholder="例：110.1"/>
            </div>
            <Hint text="例：2025年大阪=110.1（最新号の値を使用）"/>
          </div>
        </div>
        {state.ruijiIdx && state.keikakuIdx && (
          <div className="mt-4 p-3 bg-blue-50 rounded-xl">
            <div className="text-xs text-blue-600 font-semibold">物価・地域　補正率</div>
            <div className="text-2xl font-bold text-blue-900">{(cr*100).toFixed(2)}%</div>
            <div className="text-xs text-blue-400">＝ 計画建物指数 ÷ 類似案件指数 − 1</div>
          </div>
        )}
      </Card>
      <Card className="p-4 bg-gray-50">
        <div className="flex items-start gap-2">
          <span className="text-lg">💡</span>
          <div>
            <div className="text-sm font-bold text-gray-700">補正率が大きい場合の注意</div>
            <p className="text-xs text-gray-500 mt-1 leading-relaxed">
              補正率が±20%を超える場合は、仮設工事・杭地業工事・屋外工事に個別補正が必要なケースがあります。詳細はExcel版の④各種補正シートをご利用ください。
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

// ───────────────────────────────────────────────
// STEP 4: 結果サマリー
// ───────────────────────────────────────────────
const Step4 = ({state, set}) => {
  const cr = calcCorrRate(state);
  const tankaRaw  = calcTanka(state.tankaRows);
  const jishuRaw  = calcJishu(state);
  const jijitsuRaw = calcJijitsu(state);

  const methods = [
    {key:"①坪単価法",   raw:tankaRaw,   cor:Math.round(tankaRaw*(1+cr))},
    {key:"②指数変動法", raw:jishuRaw,   cor:Math.round(jishuRaw*(1+cr))},
    {key:"③部位別比較法",raw:jijitsuRaw, cor:Math.round(jijitsuRaw*(1+cr))},
  ].filter(m=>m.raw>0);

  const adopted = methods.find(m=>m.key===state.adoptedMethod) || methods[0];
  const chartData = methods.map(m=>({name:m.key.replace("法","").replace("①","① ").replace("②","② ").replace("③","③ "), value:Math.round(m.cor/1e6)}));

  const maxVal = Math.max(...methods.map(m=>m.cor));
  const minVal = Math.min(...methods.map(m=>m.cor));
  const deviation = maxVal>0 ? Math.round((maxVal-minVal)/minVal*100) : 0;

  const fa = num(state.floorArea);
  const dbLookup = lookupDB(state.usage, getScaleBand(state.floorArea));

  // 工種別内訳
  const ud = state.usage ? USAGE_DATA[state.usage] : null;
  const workPrices = ud ? ud[4] : null;

  return (
    <div className="space-y-4">
      {/* 採用手法 */}
      <Card className="p-4">
        <SectionTitle icon="✅" title="採用手法を選択" sub="補正後金額が近い手法が信頼性の高い目安です"/>
        <div className="space-y-2">
          {methods.map(m=>(
            <button key={m.key} onClick={()=>set("adoptedMethod",m.key)}
              className={`w-full rounded-xl p-3 text-left border-2 transition-all ${adopted?.key===m.key ? "border-blue-500 bg-blue-50" : "border-gray-100 bg-white active:bg-gray-50"}`}>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-bold ${adopted?.key===m.key ? "text-blue-800" : "text-gray-700"}`}>{m.key}</span>
                {adopted?.key===m.key && <span className="text-blue-500 text-xs font-bold">採用 ✓</span>}
              </div>
              <div className="flex gap-4 mt-1">
                <div className="text-xs text-gray-400">補正前: {fmt(m.raw)}円</div>
                <div className={`text-xs font-bold ${adopted?.key===m.key ? "text-blue-700":"text-gray-600"}`}>補正後: {fmt(m.cor)}円</div>
              </div>
            </button>
          ))}
        </div>
        {deviation>0 && (
          <div className={`mt-3 p-2 rounded-lg text-xs ${deviation>20 ? "bg-orange-50 text-orange-700":"bg-green-50 text-green-700"}`}>
            {deviation>20 ? `⚠ 3手法の最大乖離が${deviation}%あります。入力値の確認を推奨します。` : `✓ 3手法の乖離 ${deviation}%（正常範囲）`}
          </div>
        )}
      </Card>

      {/* 最終金額 */}
      {adopted && (
        <Card className="p-4 border-2 border-blue-600">
          <div className="text-xs font-bold text-blue-500 mb-1">採用概算金額（最終）</div>
          <div className="text-3xl font-black text-blue-900 tabular-nums leading-tight">
            {fmt(adopted.cor)} 円
          </div>
          <div className="text-sm text-blue-400 font-semibold mt-0.5">{fmtOku(adopted.cor)}</div>
          <div className="flex gap-3 mt-3 text-xs text-gray-400">
            <span>手法: {adopted.key}</span>
            <span>補正率: {(cr*100).toFixed(2)}%</span>
            {fa>0 && <span>単価: {fmt(adopted.cor/fa)} 円/m²</span>}
          </div>
        </Card>
      )}

      {/* 比較チャート */}
      {chartData.length > 1 && (
        <Card className="p-4">
          <div className="text-xs font-bold text-gray-500 mb-3">手法別 補正後金額の比較（百万円）</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={chartData} layout="vertical" margin={{left:8,right:16,top:4,bottom:4}}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false}/>
              <XAxis type="number" tickFormatter={v=>`${v}M`} tick={{fontSize:10}}/>
              <YAxis type="category" dataKey="name" tick={{fontSize:10}} width={70}/>
              <Tooltip formatter={(v)=>`${v.toLocaleString()}百万円`}/>
              <Bar dataKey="value" radius={[0,6,6,0]}>
                {chartData.map((entry,i)=>(
                  <Cell key={i} fill={methods[i]?.key===state.adoptedMethod ? "#1D4ED8":"#93C5FD"}/>
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* DB工種別内訳 */}
      {workPrices && fa>0 && (
        <Card className="p-4">
          <SectionTitle icon="🔧" title="工種別参考内訳" sub={`自社DB（${state.usage}・${ud[0]}件）`}/>
          <div className="space-y-1">
            {WORK_LABELS.map((lbl,i)=>{
              const wp = workPrices[i];
              if(!wp) return null;
              const amt = wp * fa;
              const pct = ud[1] > 0 ? Math.round(wp/ud[1]*100) : 0;
              return (
                <div key={i} className="flex items-center gap-2">
                  <div className="text-xs text-gray-600 w-28 shrink-0">{lbl}</div>
                  <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-blue-400 h-full rounded-full" style={{width:`${Math.min(pct*3,100)}%`}}/>
                  </div>
                  <div className="text-xs text-right tabular-nums text-gray-700 w-28">{fmt(amt)}円</div>
                  <div className="text-xs text-gray-400 w-10 text-right">{pct}%</div>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-gray-400 mt-2">※ 11工種の中央値。空調設備・昇降機・屋外等は含みません。</p>
        </Card>
      )}
    </div>
  );
};

// ───────────────────────────────────────────────
// MAIN APP
// ───────────────────────────────────────────────
export default function App() {
  const [step, setStep] = useState(1);
  const [state, setState] = useState(initState());

  const set = (key, val) => setState(s=>({...s, [key]:val}));
  const setDeep = (arr, idx, key, val) => setState(s=>({
    ...s,
    [arr]: s[arr].map((item,i)=>i===idx ? {...item,[key]:val} : item)
  }));

  const STEPS = ["基本情報","手法入力","補正","結果"];

  const canNext = useMemo(()=>{
    if(step===1) return !!state.usage && !!state.floorArea;
    return true;
  },[step, state]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* ヘッダー */}
      <div className="bg-blue-900 text-white sticky top-0 z-40 shadow-lg">
        <div className="px-4 py-3">
          <div className="text-xs text-blue-300 font-semibold tracking-widest">橋本組 施工BIM</div>
          <div className="text-base font-black leading-tight">超概算　見積ツール</div>
          {state.projectName && (
            <div className="text-xs text-blue-200 mt-0.5 truncate">{state.projectName}</div>
          )}
        </div>
        {/* ステップインジケーター */}
        <div className="flex px-4 pb-3 gap-0">
          {STEPS.map((s,i)=>(
            <div key={i} className="flex-1 flex flex-col items-center">
              <div className="flex items-center w-full">
                {i>0 && <div className={`flex-1 h-0.5 ${i<step ? "bg-blue-400":"bg-blue-700"}`}/>}
                <button onClick={()=>i+1<=step && setStep(i+1)}
                  className={`w-7 h-7 rounded-full text-xs font-black flex items-center justify-center transition-all ${i+1===step ? "bg-yellow-400 text-blue-900" : i+1<step ? "bg-blue-400 text-white":"bg-blue-700 text-blue-400"}`}>
                  {i+1<step ? "✓" : i+1}
                </button>
                {i<STEPS.length-1 && <div className={`flex-1 h-0.5 ${i+1<step ? "bg-blue-400":"bg-blue-700"}`}/>}
              </div>
              <div className={`text-xs mt-1 font-semibold ${i+1===step?"text-yellow-300":i+1<step?"text-blue-300":"text-blue-600"}`}>
                {s}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* コンテンツ */}
      <div className="px-4 pt-4 pb-32">
        {step===1 && <Step1 state={state} set={set}/>}
        {step===2 && <Step2 state={state} set={set} setDeep={setDeep}/>}
        {step===3 && <Step3 state={state} set={set}/>}
        {step===4 && <Step4 state={state} set={set}/>}
      </div>

      {/* ナビゲーション */}
      <StepNav
        step={step} total={4}
        onPrev={()=>setStep(s=>Math.max(1,s-1))}
        onNext={()=>{ if(step<4) setStep(s=>s+1); }}
        nextLabel={step===4 ? "完了" : step===3 ? "結果を見る →" : undefined}
        canNext={canNext}
      />
    </div>
  );
}
