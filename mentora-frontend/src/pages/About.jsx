import React from 'react';
import '../styles/pages.css';

const About = () => {
  return (
    <div className="about-container">
      <section className="about-header">
        <h1>About Mentora</h1>
        <p>Connecting talented individuals with industry experts</p>
      </section>

      <section className="about-content">
        <div className="about-section">
          <h2>Our Mission</h2>
          <p>
            At Mentora, our mission is to democratize quality mentorship. We believe that every person deserves access to guidance from experienced professionals who can help them achieve their goals and reach their full potential.
          </p>
        </div>

        <div className="about-section">
          <h2>Our Vision</h2>
          <p>
            To create a world where meaningful mentorship relationships are accessible to everyone, enabling individuals to learn, grow, and succeed in their careers.
          </p>
        </div>

        <div className="about-section">
          <h2>Why We Started Mentora</h2>
          <p>
            Finding the right mentor can be difficult and time-consuming. Too many talented individuals struggle to find guidance, and many experienced professionals want to give back but don't have a structured way to do so. Mentora bridges this gap by creating a trusted platform where mentors and students can connect and grow together.
          </p>
        </div>

        <div className="about-section">
          <h2>Our Values</h2>
          <ul className="values-list">
            <li><strong>Trust:</strong> We verify all mentors and maintain a safe platform</li>
            <li><strong>Quality:</strong> We connect you with experienced, verified professionals</li>
            <li><strong>Growth:</strong> We believe in continuous learning and development</li>
            <li><strong>Accessibility:</strong> Mentorship should be affordable and available to all</li>
            <li><strong>Community:</strong> We foster a supportive community of mentors and mentees</li>
          </ul>
        </div>

        <div className="about-section">
          <h2>How It Works</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <h3>Mentors Sign Up</h3>
              <p>Experienced professionals join and create detailed profiles</p>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <h3>Verification</h3>
              <p>We review and approve mentors to ensure quality</p>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <h3>Students Browse</h3>
              <p>Students can search and find mentors matching their needs</p>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <h3>Connect</h3>
              <p>Students reach out and connect directly with mentors</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
