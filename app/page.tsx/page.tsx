
const locations = [
  { number: "01", name: "公司大廳", en: "LOBBY", desc: "公告・公司資訊・最新消息", icon: "🏢" },
  { number: "02", name: "藝人資料室", en: "ARTIST", desc: "藝人・練習生・經紀人資料", icon: "🌟" },
  { number: "03", name: "練習室", en: "PRACTICE", desc: "唱歌音檔上傳・考核評分", icon: "🎤" },
  { number: "04", name: "積分中心", en: "POINTS", desc: "積分餘額・轉讓・交易紀錄", icon: "💎" },
  { number: "05", name: "活動中心", en: "EVENT", desc: "官方活動・報名・活動獎勵", icon: "🎀" },
  { number: "06", name: "NSY 社群", en: "COMMUNITY", desc: "藝人動態・粉絲貼文・互動", icon: "💌" },
  { number: "07", name: "積分商城", en: "STORE", desc: "限定商品・專屬福利・兌換", icon: "🛍️" },
  { number: "08", name: "考核及出道管理", en: "DEBUT", desc: "考核紀錄・排名・出道制度", icon: "🏆" },
  { number: "09", name: "管理員辦公室", en: "ADMIN", desc: "會員審核・積分管理・系統設定", icon: "🔐" },
];

export default function Home() {
  return (
    <main>
      <header style={{
        padding: "20px 7%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "white",
        borderBottom: "1px solid #f2e3f4"
      }}>
        <a href="/" style={{fontSize: 25, fontWeight: 900, letterSpacing: 5, color: "#9469bd"}}>
          SYNO<span style={{color:"#e6a5d1"}}>.</span>
        </a>
        <nav style={{display:"flex", gap:18, fontSize:13}}>
          <a href="#about">ABOUT</a>
          <a href="#locations">LOCATIONS</a>
          <a href="/login">LOGIN</a>
        </nav>
      </header>

      <section className="syno-section syno-gradient" style={{
        minHeight: 440,
        display:"flex",
        flexDirection:"column",
        justifyContent:"center",
        alignItems:"center",
        textAlign:"center",
        color:"#fff"
      }}>
        <p style={{letterSpacing:7, fontSize:12}}>NOVA / SY ENTERTAINMENT</p>
        <h1 style={{fontSize:"clamp(55px, 12vw, 100px)", margin:"12px 0", letterSpacing:12}}>
          SYNO
        </h1>
        <p style={{fontSize:18, letterSpacing:4}}>DREAM · SHINE · TOGETHER</p>
        <p style={{fontSize:13, marginTop:15}}>讓每一份熱愛，都有閃耀的舞台。</p>
        <a href="#locations" className="syno-button" style={{
          marginTop:28,
          background:"white",
          color:"#9469bd"
        }}>
          EXPLORE SYNO　↗
        </a>
      </section>

      <section id="about" className="syno-section" style={{textAlign:"center"}}>
        <p className="syno-title">WELCOME TO SYNO</p>
        <h2 style={{fontSize:30, margin:"12px 0"}}>打造屬於你的閃耀舞台</h2>
        <p style={{color:"#927f9d", lineHeight:2}}>
          歡迎來到 SYNO 娛樂公司官方平台。<br/>
          在這裡，記錄成長、累積實力，一起走向夢想。
        </p>
      </section>

      <section id="locations" className="syno-section" style={{background:"#fff3fb"}}>
        <div style={{textAlign:"center", marginBottom:35}}>
          <p className="syno-title">EXPLORE OUR COMPANY</p>
          <h2 style={{fontSize:30}}>公司九大地點</h2>
          <p style={{color:"#9b8ba3"}}>NINE PLACES · ONE DREAM</p>
        </div>

        <div style={{
          display:"grid",
          gridTemplateColumns:"repeat(auto-fit, minmax(230px, 1fr))",
          gap:18,
          maxWidth:1100,
          margin:"auto"
        }}>
          {locations.map((item) => (
            <a key={item.number} href="/login" className="syno-card" style={{
              padding:24,
              display:"block",
              transition:"transform .2s"
            }}>
              <div style={{display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                <span style={{fontSize:34}}>{item.icon}</span>
                <span style={{color:"#c5a5d7", letterSpacing:3}}>{item.number}</span>
              </div>
              <p style={{fontSize:12, color:"#bd8bc5", letterSpacing:3, marginBottom:5}}>
                {item.en}
              </p>
              <h3 style={{fontSize:19, margin:"8px 0"}}>{item.name}</h3>
              <p style={{fontSize:12, color:"#9b8ba3", lineHeight:1.8}}>{item.desc}</p>
              <p style={{fontSize:12, color:"#a27bc4", marginTop:18}}>進入專區　↗</p>
            </a>
          ))}
        </div>
      </section>

      <section className="syno-section" style={{textAlign:"center"}}>
        <p className="syno-title">BE PART OF SYNO</p>
        <h2 style={{fontSize:28}}>準備好加入我們了嗎？</h2>
        <p style={{color:"#927f9d"}}>成為 SYNO 的一份子，開啟你的全新旅程。</p>
        <a href="/register" className="syno-button" style={{display:"inline-block", marginTop:20}}>
          JOIN SYNO
        </a>
      </section>

      <footer style={{
        background:"#765b91",
        color:"white",
        textAlign:"center",
        padding:35
      }}>
        <h2 style={{letterSpacing:6}}>SYNO</h2>
        <p style={{fontSize:12, opacity:.8}}>NOVA / SY ENTERTAINMENT</p>
        <p style={{fontSize:11, opacity:.7}}>© 2027 SYNO. ALL RIGHTS RESERVED.</p>
      </footer>
    </main>
  );
}
