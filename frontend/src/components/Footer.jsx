export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="navbar-mark">✦</span> The Table
          <p>Fresh, thoughtful, made-to-order.</p>
        </div>
        <div className="footer-cols">
          <div>
            <h4>Explore</h4>
            <a href="#">Menu</a>
            <a href="#">Reservations</a>
            <a href="#">Locations</a>
          </div>
          <div>
            <h4>Company</h4>
            <a href="#">About us</a>
            <a href="#">Careers</a>
            <a href="#">Contact</a>
          </div>
          <div>
            <h4>Hours</h4>
            <p className="footer-text">Mon–Fri: 11am – 10pm</p>
            <p className="footer-text">Sat–Sun: 9am – 11pm</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        © {new Date().getFullYear()} The Table. All rights reserved.
      </div>
    </footer>
  );
}