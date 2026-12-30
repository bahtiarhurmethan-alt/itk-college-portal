import Page from '../components/Page'

const cards = [
  ['/specialties', '🎓', 'Мамандықтар', 'Оқу бағыттарымен танысыңыз'],
  ['/news', '📰', 'Жаңалықтар', 'Соңғы хабарландырулар'],
  ['/schedule', '🗓️', 'Сабақ кестесі', 'Тобыңыздың сабақтары'],
  ['/about', '🏫', 'Колледж туралы', 'Қысқаша мәлімет'],
]

const css = `
.pub nav a{padding:8px 14px;border-radius:999px;background:#fff;color:#253047;text-decoration:none}
.pub h1{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.hero{display:flex;flex-wrap:wrap;align-items:center;gap:24px;padding:32px;border-radius:20px;background:#1f2a5c;color:#fff}
.hero img{width:96px;height:96px;object-fit:contain;background:#fff;border-radius:16px;padding:8px}
.hero h2{margin:0 0 8px;font-size:28px}
.hero p{margin:0 0 16px}
.hero a{display:inline-block;padding:10px 18px;border-radius:10px;background:#fff;color:#1f2a5c;font-weight:700;text-decoration:none}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin-top:16px}
.cards a{padding:20px;border-radius:16px;background:#fff;color:#253047;text-decoration:none;border:1px solid #e3e6ee}
.cards a:hover{border-color:#1f2a5c}
.cards span{font-size:28px}
`

export default function Home() {
  return (
    <Page title="ITK College">
      <style>{css}</style>
      <section className="hero">
        <img src="/college-logo.webp" alt="ITK College логотипі" />
        <div>
          <h2>ITK College порталы</h2>
          <p>Баға, қатысу, сабақ кестесі және жаңалықтар бір жерде.</p>
          <a href="/portal">Жеке кабинетке кіру →</a>
        </div>
      </section>
      <section className="cards">
        {cards.map(([href, icon, title, text]) => (
          <a key={href} href={href}>
            <span aria-hidden="true">{icon}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </a>
        ))}
      </section>
    </Page>
  )
}