
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="logo">
        Kodigo<span>Music</span>
      </Link>

      <div className="nav-links">
        <Link to="/">Inicio</Link>
        <Link to="/biblioteca">Biblioteca</Link>
      </div>
    </nav>
  );
}

export default Navbar;
