import { ACCESS_INITIATIVES, EXPERIENCES } from '../data/portfolio';
import { OpticalStageSVG } from './OpticalStageSVG';

export function InsightPauseSection() {
  return (
    <section
      id="lens-insight"
      className="insight-section"
      data-chapter="lens-insight"
      data-theme="light"
    >
      <div className="insight-inner">
        <p className="eyebrow">
          <span className="tabular-num">660nm</span>
          <span aria-hidden="true">·</span>
          <span>Lens V · The Calm Pause</span>
        </p>

        <blockquote className="insight-quote">
          “Light only matters when it illuminates someone else’s desk.”
        </blockquote>

        <p className="insight-subcopy">
          Outside the workbench, I serve as <strong>Associate Vice President for Academics</strong> at{' '}
          <strong>ACCESS DLSU</strong> (Association of Computer Engineering Students)—building centralized learning
          repositories, peer-led review clinics, and data-backed academic support for undergraduate engineers.
        </p>

        <div className="insight-visual-wrap">
          <OpticalStageSVG
            stage="access"
            wavelength="660nm"
            caption="Radiant optical prism opening outward to represent shared knowledge and peer mentorship at ACCESS DLSU."
            compact
          />
        </div>

        <div className="insight-initiatives">
          {ACCESS_INITIATIVES.map((item) => (
            <article key={item.code} className="initiative-tile">
              <span className="initiative-code tabular-num">INITIATIVE {item.code}</span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>

        <div className="insight-timeline">
          {EXPERIENCES.map((exp) => (
            <div key={exp.role} className="timeline-row">
              <div>
                <strong>{exp.role}</strong>
                <span className="timeline-org">{exp.organization}</span>
              </div>
              <span className="timeline-period tabular-num">{exp.period}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
