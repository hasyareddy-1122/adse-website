import { useState } from "react";
import { Link } from "react-router-dom";
import OptimizedImage from "./OptimizedImage.jsx";

export default function Footer() {
  const [subscribed, setSubscribed] = useState(false);

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-subscribe">
          <div className="subscribe-text">
            <h3>Subscribe to updates</h3>
            <p>
              Stay informed about Department of AI &amp; Data Science
              Engineering news, events, and publications.
            </p>
          </div>
          <form
            className="subscribe-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSubscribed(true);
            }}>
            <div className="input-wrapper">
              <input type="email" placeholder="Your email here" required />
            </div>
            <button type="submit">
              {subscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
          </form>
          <p className="privacy">
            CHRIST (Deemed to be University), Bangalore Kengeri Campus.
          </p>
        </div>

        <hr />

        <div className="footer-links">
          <div className="link-column">
            <h4>Department</h4>
            <ul>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/about">About Us</Link>
              </li>
              <li>
                <Link to="/about#programs">Programmes Offered</Link>
              </li>
              <li>
                <Link to="/best-practices">Best Practices</Link>
              </li>
              <li>
                <Link to="/placements">Placements</Link>
              </li>
            </ul>
          </div>

          <div className="link-column">
            <h4>Scholarly &amp; Research</h4>
            <ul>
              <li>
                <Link to="/scholarly/toppers">Department Toppers</Link>
              </li>
              <li>
                <Link to="/scholarly/research">
                  Research Facilities &amp; Labs
                </Link>
              </li>
              <li>
                <Link to="/scholarly/patents">Publications &amp; Grants</Link>
              </li>
              <li>
                <Link to="/scholarly/industry">Industry Collaboration</Link>
              </li>
              <li>
                <Link to="/faculty-dev">Faculty Development</Link>
              </li>
            </ul>
          </div>

          <div className="link-column">
            <h4>Student Initiatives</h4>
            <ul>
              <li>
                <Link to="/caads">CAADS Association</Link>
              </li>
              <li>
                <Link to="/department-events">Department Events</Link>
              </li>
              <li>
                <Link to="/workshops-seminars">Workshops &amp; Seminars</Link>
              </li>
              <li>
                <Link to="/hackathons">Hackathons</Link>
              </li>
              <li>
                <Link to="/clubs">Technical Clubs</Link>
              </li>
            </ul>
          </div>

          <div className="link-column">
            <h4>Campus &amp; Outreach</h4>
            <ul>
              <li>
                <Link to="/mentor-mentee">Mentor-Mentee</Link>
              </li>
              <li>
                <Link to="/industrial-visit">Industrial Visits</Link>
              </li>
              <li>
                <Link to="/service-learning">Service Learning</Link>
              </li>
              <li>
                <Link to="/newsletter">Neural Nexus Newsletter</Link>
              </li>
              <li>
                <Link to="/contact">Contact Us</Link>
              </li>
            </ul>
          </div>
        </div>
        <hr />

        <div className="footer-bottom">
          <div className="footer-bottom-left">
            <OptimizedImage
              src="https://cdn.builder.io/api/v1/image/assets/TEMP/e76991aa421e489c54cbc0932fc11287b53692fc?width=304"
              alt="Department Logo"
              className="footer-logo"
            />
          </div>
          <div className="footer-bottom-right">
            <p>
              © 2026 Department of AI &amp; Data Science Engineering · CHRIST
              (Deemed to be University)
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
