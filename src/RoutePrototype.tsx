import React, { useMemo, useState } from 'react';

type City = { id: string; name: string; x: number; y: number };
type Route = { id: number; from: string; to: string };

const CITIES: City[] = [
  { id: 'TYO', name: '東京', x: 790, y: 155 },
  { id: 'OSA', name: '大阪', x: 748, y: 195 },
  { id: 'SEL', name: '首爾', x: 680, y: 150 },
  { id: 'SHA', name: '上海', x: 570, y: 245 },
  { id: 'TPE', name: '台北', x: 635, y: 310 },
  { id: 'HKG', name: '香港', x: 535, y: 365 },
  { id: 'MNL', name: '馬尼拉', x: 720, y: 425 },
  { id: 'BKK', name: '曼谷', x: 430, y: 445 },
  { id: 'SIN', name: '新加坡', x: 470, y: 555 },
  { id: 'KUL', name: '吉隆坡', x: 430, y: 525 },
  { id: 'BJS', name: '北京', x: 590, y: 150 },
  { id: 'HND', name: '札幌', x: 825, y: 95 },
];

const CITY_BY_ID = Object.fromEntries(CITIES.map((city) => [city.id, city])) as Record<string, City>;

export function RoutePrototype() {
  const [origin, setOrigin] = useState<string | null>(null);
  const [destination, setDestination] = useState<string | null>(null);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [year, setYear] = useState(1955);
  const [month, setMonth] = useState(4);
  const [flightProgress, setFlightProgress] = useState(0);
  const [notice, setNotice] = useState('請選擇出發城市，再選擇目的地。');
  const [runningTurn, setRunningTurn] = useState(false);

  const selectedRoute = useMemo(() => {
    if (!origin || !destination) return null;
    return { from: CITY_BY_ID[origin], to: CITY_BY_ID[destination] };
  }, [origin, destination]);

  const selectCity = (city: City) => {
    if (!origin) {
      setOrigin(city.id);
      setDestination(null);
      setNotice('已選擇出發城市，請再選擇目的地。');
      return;
    }
    if (city.id === origin) {
      setOrigin(null);
      setDestination(null);
      setNotice('已取消出發城市，請重新選擇起點。');
      return;
    }
    setDestination(city.id);
    setNotice('航線已選定，請按下方「開設航線」。');
  };

  const createRoute = () => {
    if (!origin || !destination || origin === destination) return;
    setRoutes((previous) => [...previous, { id: Date.now(), from: origin, to: destination }]);
    setConfirming(false);
    setNotice(`新航線開通：${CITY_BY_ID[origin].name}－${CITY_BY_ID[destination].name}`);
    setFlightProgress((value) => value + 1);
    setOrigin(null);
    setDestination(null);
  };

  const nextTurn = () => {
    if (runningTurn) return;
    setRunningTurn(true);
    setNotice('航班執行中……');
    window.setTimeout(() => {
      setFlightProgress((value) => value + 1);
      setMonth((value) => {
        if (value >= 10) {
          setYear((current) => current + 1);
          return 1;
        }
        return value + 3;
      });
      setNotice('本回合結束。可以繼續規劃航線或進入下一回。');
      setRunningTurn(false);
    }, 850);
  };

  return (
    <main className="route-game">
      <style>{`
        * { box-sizing: border-box; }
        .route-game { width:100%; height:100dvh; min-height:360px; background:#050b43; color:#f5f0cf; display:flex; flex-direction:column; overflow:hidden; font-family: "Arial", "Noto Sans TC", sans-serif; }
        .map-area { position:relative; flex:1 1 auto; min-height:0; background:#061b70; border:3px solid #a4a0d4; overflow:hidden; }
        .map-title { position:absolute; z-index:2; top:8px; left:12px; color:#e7e1b7; font-size:clamp(12px,2vw,18px); letter-spacing:2px; text-shadow:1px 2px #111; }
        .map-svg { width:100%; height:100%; display:block; }
        .city-dot { cursor:pointer; }
        .city-dot:focus { outline:none; }
        .city-label { fill:#f6f0d0; font-size:14px; paint-order:stroke; stroke:#10164b; stroke-width:3px; stroke-linejoin:round; }
        .map-hint { position:absolute; left:12px; bottom:10px; padding:5px 9px; background:rgba(2,7,50,.78); border:1px solid #9a9acb; font-size:clamp(11px,1.8vw,14px); }
        .command-panel { height:clamp(118px,27vh,210px); flex:0 0 auto; background:#5756b2; border-top:4px solid #b8b5e8; display:grid; grid-template-columns:minmax(115px, 23%) 1fr; gap:5px; padding:7px; }
        .left-panel { display:flex; flex-direction:column; min-width:0; gap:6px; }
        .date { font-family:monospace; font-size:clamp(17px,3.2vw,28px); color:#eee8c9; text-shadow:2px 2px #25235f; white-space:nowrap; }
        .mini-map { flex:1; min-height:0; background:#07165e; border:2px solid #25246d; position:relative; overflow:hidden; }
        .mini-map svg { width:100%; height:100%; }
        .company-strip { height:22px; background:#17166b; color:#f4f0d8; display:flex; align-items:center; padding:0 7px; font-size:12px; }
        .right-panel { display:flex; flex-direction:column; min-width:0; gap:5px; }
        .command-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); grid-template-rows:1fr 1fr; gap:3px; flex:1; min-height:0; }
        .command-button { border:2px solid #c3c2ed; background:linear-gradient(#8888d1,#4c4ca3); color:#f8f5dc; font-size:clamp(10px,1.7vw,15px); text-shadow:1px 1px #222; min-width:0; padding:3px 2px; cursor:pointer; box-shadow:inset 1px 1px #eeeeff,inset -2px -2px #36367f; }
        .command-button:active { background:#33338a; transform:translateY(1px); }
        .command-button.active { background:#a33a39; border-color:#ffe1a0; }
        .status-line { height:26px; background:#11145d; border:1px solid #a5a2dc; padding:4px 8px; font-size:clamp(10px,1.7vw,14px); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        .bottom-actions { display:flex; gap:6px; height:38px; }
        .bottom-actions button { border:2px solid #dedaf7; background:#7776c7; color:white; font-weight:bold; cursor:pointer; padding:0 14px; min-width:0; }
        .bottom-actions button.primary { background:#a92e2e; flex:1; }
        .bottom-actions button:disabled { opacity:.45; }
        .dialog-shade { position:absolute; inset:0; z-index:5; background:rgba(0,0,25,.68); display:grid; place-items:center; padding:14px; }
        .dialog { width:min(420px,95%); background:#11145f; border:3px solid #d0cbea; box-shadow:0 0 0 3px #5653a6; padding:15px; color:#fff7db; }
        .dialog h2 { margin:0 0 12px; font-size:18px; }
        .dialog p { margin:0 0 16px; line-height:1.6; }
        .dialog-actions { display:flex; justify-content:flex-end; gap:8px; }
        .dialog-actions button { padding:9px 16px; background:#6968bb; color:white; border:2px solid #dedaf7; }
        @media (max-width:600px) { .command-panel { grid-template-columns: 27% 1fr; padding:5px; gap:4px; } .date { font-size:16px; } .command-button { font-size:10px; } .bottom-actions button { padding:0 8px; font-size:12px; } .company-strip { font-size:10px; } }
      `}</style>

      <section className="map-area">
        <div className="map-title">亞洲航線圖</div>
        <svg className="map-svg" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" role="img" aria-label="亞洲地圖與城市機場">
          <defs>
            <pattern id="sea-grid" width="5" height="5" patternUnits="userSpaceOnUse">
              <path d="M 0 0 H 5 M 0 0 V 5" stroke="#183c91" strokeWidth=".55" opacity=".65" />
            </pattern>
            <pattern id="land-grain" width="7" height="7" patternUnits="userSpaceOnUse">
              <rect width="7" height="7" fill="#586c42" />
              <path d="M0 1h3M4 5h3M1 6h2" stroke="#89916b" strokeWidth="1" opacity=".8" />
            </pattern>
          </defs>
          <rect width="1000" height="620" fill="#062b91" />
          <rect width="1000" height="620" fill="url(#sea-grid)" />
          <g fill="url(#land-grain)" stroke="#8b9165" strokeWidth="3">
            <path d="M0 0H585L558 40 536 54 520 82 488 96 471 127 440 144 421 173 397 194 375 230 343 245 327 278 299 294 282 326 257 344 238 373 213 381 194 405 168 421 144 450 121 465 104 494 81 505 56 537 32 551 0 560Z" />
            <path d="M500 0H1000V112L968 118 945 145 920 153 899 183 872 195 851 226 827 242 810 275 787 291 763 324 733 340 711 365 684 376 662 405 640 414 614 447 584 456 563 485 540 492 517 520 493 526 475 554 451 562 429 590 405 600 384 620H250L273 590 294 574 309 548 335 531 352 505 376 489 395 463 420 447 438 421 459 407 475 378 492 362 507 330 526 310 535 280 552 257 560 224 580 201 593 169 608 147 610 115 592 92 578 62Z" />
            <path d="M625 435l35-15 37 7 25 22-5 20-34 10-38-8-26-17Z" />
            <path d="M742 450l38-10 43 14 15 23-20 19-43-4-35-18Z" />
            <path d="M823 510l25-8 25 15-4 19-28 6-21-14Z" />
            <path d="M360 415l20-11 24 8 9 20-19 12-25-7Z" />
            <path d="M680 300l18-8 17 13-8 21-22-2Z" />
            <path d="M800 95l20-9 23 12-9 22-24-2Z" />
            <path d="M895 210l14-6 15 11-8 15-17-4Z" />
          </g>
          <g fill="#062b91" opacity=".9">
            <path d="M548 110l30-24 31 8 25 27-5 25-26 12-22-13-24 2-18-16Z" />
            <path d="M670 210l20-12 26 8 7 18-20 12-25-7Z" />
            <path d="M715 375l22-12 18 8-6 19-23 7Z" />
            <path d="M510 390l22-14 22 8 8 17-18 13-25-7Z" />
            <path d="M430 470l20-12 25 8 8 18-20 12-25-8Z" />
          </g>
          <g fill="none" stroke="#253a9a" strokeWidth="1.2" opacity=".9">
            <path d="M0 180Q300 150 510 205T1000 170" />
            <path d="M0 360Q300 335 560 370T1000 340" />
            <path d="M0 520Q300 500 600 530T1000 500" />
          </g>
          {routes.map((route) => {
            const a = CITY_BY_ID[route.from];
            const b = CITY_BY_ID[route.to];
            return <g key={route.id}>
              <path d={`M${a.x} ${a.y} Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-45} ${b.x} ${b.y}`} stroke="#f2d55c" strokeWidth="3" fill="none" strokeDasharray="7 5" />
              <circle key={`${route.id}-${flightProgress}`} r="9" fill="#fff4b0" stroke="#8e311f" strokeWidth="2">
                <animateMotion dur="3.2s" repeatCount="1" fill="freeze" path={`M${a.x} ${a.y} Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-45} ${b.x} ${b.y}`} />
              </circle>
              <text fontSize="15" fill="#fff5c9" fontWeight="bold">
                <textPath href={`#route-label-${route.id}`} />
              </text>
              <path id={`route-label-${route.id}`} d={`M${a.x} ${a.y} Q${(a.x+b.x)/2} ${Math.min(a.y,b.y)-45} ${b.x} ${b.y}`} fill="none" />
            </g>;
          })}
          {selectedRoute && <path d={`M${selectedRoute.from.x} ${selectedRoute.from.y} Q${(selectedRoute.from.x+selectedRoute.to.x)/2} ${Math.min(selectedRoute.from.y,selectedRoute.to.y)-45} ${selectedRoute.to.x} ${selectedRoute.to.y}`} stroke="#ffdf5c" strokeWidth="3" fill="none" strokeDasharray="5 6" opacity=".9" />}
          {CITIES.map((city) => {
            const isOrigin = city.id === origin;
            const isDestination = city.id === destination;
            return <g key={city.id} className="city-dot" onClick={() => selectCity(city)} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') selectCity(city); }}>
              <circle cx={city.x} cy={city.y} r="15" fill="transparent" />
              <circle cx={city.x} cy={city.y} r={isOrigin || isDestination ? 10 : 7} fill={isOrigin ? '#20c36b' : isDestination ? '#d73736' : '#d8d9df'} stroke="#10164b" strokeWidth="3" />
              <path d={`M${city.x-4} ${city.y-2}l8 8`} stroke="#555" strokeWidth="1.4" />
              <text x={city.x+12} y={city.y-11} className="city-label">{city.name}</text>
            </g>;
          })}
        </svg>
        <div className="map-hint">{origin ? `出發：${CITY_BY_ID[origin].name}` : '選擇出發城市'}{destination ? `　目的地：${CITY_BY_ID[destination].name}` : '　點選另一座城市'}</div>
        {confirming && selectedRoute && <div className="dialog-shade">
          <div className="dialog">
            <h2>開設新航線</h2>
            <p>確定開通「{selectedRoute.from.name}－{selectedRoute.to.name}」航線嗎？</p>
            <div className="dialog-actions">
              <button onClick={() => setConfirming(false)}>取消</button>
              <button onClick={createRoute}>確認開通</button>
            </div>
          </div>
        </div>}
      </section>

      <section className="command-panel">
        <div className="left-panel">
          <div className="date">{month}月　{year}</div>
          <div className="mini-map">
            <svg viewBox="0 0 100 70" aria-hidden="true">
              <path d="M4 14L20 5 34 10 40 21 32 29 25 41 15 45 7 34Z M48 10L65 7 78 15 88 22 82 33 71 35 65 48 55 39 50 25Z M36 48L47 46 54 54 46 63 35 59Z" fill="#2fc36d" />
              <path d="M62 22l12 2-3 10-12-2Z" fill="#d72d2d" />
            </svg>
          </div>
          <div className="company-strip">航空公司　航線試作</div>
        </div>
        <div className="right-panel">
          <div className="command-grid">
            <button className="command-button active" onClick={() => setNotice('航線指令：請在地圖上依序選擇出發城市與目的地。')}>✈ 航線</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>飛機</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>機場</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>資料</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>公司</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>投資</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>報告</button>
            <button className="command-button" onClick={() => setNotice('此階段暫不加入其他管理功能。')}>選項</button>
          </div>
          <div className="status-line">{notice}</div>
          <div className="bottom-actions">
            <button className="primary" disabled={!origin || !destination} onClick={() => setConfirming(true)}>開設航線</button>
            <button disabled={runningTurn} onClick={nextTurn}>{runningTurn ? '運行中…' : '下一回 ▶'}</button>
          </div>
        </div>
      </section>
    </main>
  );
}
