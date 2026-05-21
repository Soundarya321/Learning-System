import { Link } from "react-router-dom";
import AcademyIcon from "./AcademyIcon";
import { footerSections, socialItems } from "../siteContent";

const SiteFooter = () => {
  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <section className="footer-branding">
          <div className="footer-badge">
            <AcademyIcon name="award" />
            <span>Presentation-ready LMS</span>
          </div>
          <h2>LMS Academy Experience</h2>
          <p>
            A polished learning platform with role-based workflows, quizzes, assignments,
            progress tracking, activity logs, and demo-ready course journeys.
          </p>

          <div className="footer-socials">
            {socialItems.map((item) => (
              <a key={item.label} href={item.href} target="_blank" rel="noreferrer" className="social-pill">
                {item.label}
              </a>
            ))}
          </div>
        </section>

        {footerSections.map((section) => (
          <section key={section.title}>
            <h3>{section.title}</h3>
            <div className="footer-links">
              {section.links.map((link) => (
                <Link key={link.to} to={link.to}>
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>

      <div className="footer-bottom">
        <span>Built for course discovery, guided learning, and presentation demos.</span>
        <span>© 2026 LMS Academy</span>
      </div>
    </footer>
  );
};

export default SiteFooter;