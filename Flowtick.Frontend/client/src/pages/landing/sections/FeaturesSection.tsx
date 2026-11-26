import { Container } from 'react-bootstrap'
import { features, stats } from '../landingData'

export function FeaturesSection() {
  return (
    <section className="block" id="features">
      <Container>
        <div className="text-center center mb-5 reveal">
          <div className="kicker">Features</div>
          <h2 className="sec-title">Everything your team needs, nothing it doesn&rsquo;t</h2>
          <p className="sec-sub mt-3">
            From flexible boards to sprint planning and time tracking, Flowtick covers the whole delivery
            workflow in one place.
          </p>
        </div>
        <div className="bento">
          {features.map((f) => (
            <div className={`bcard reveal${f.wide ? ' wide' : ''}`} key={f.title}>
              <div className="ficon"><i className={`bi bi-${f.icon}`} /></div>
              <h5>{f.title}</h5>
              <p>{f.text}</p>
              {f.chips && (
                <div className="mini">
                  {f.chips.map((c) => (
                    <span className={`chip${c.teal ? ' t' : ''}`} key={c.label}>{c.label}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </Container>
    </section>
  )
}

export function StatsBand() {
  return (
    <div className="stats">
      <Container>
        <div className="row g-4 text-center">
          {stats.map((s) => (
            <div className="col-6 col-md-3 stat" key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </Container>
    </div>
  )
}
