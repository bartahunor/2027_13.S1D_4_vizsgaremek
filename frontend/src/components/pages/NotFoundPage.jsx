import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div style={{ textAlign: "center", marginTop: "4rem" }}>
      <h1>404</h1>
      <p>Az oldal nem található.</p>
      <Link to="/">Vissza a főoldalra</Link>
    </div>
  );
}