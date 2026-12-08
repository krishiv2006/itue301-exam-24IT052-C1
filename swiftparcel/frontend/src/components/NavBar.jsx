import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { token, role, customer, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <NavLink to={token ? '/my-parcels' : '/'} className="brand">
        SwiftParcel
      </NavLink>
      <nav className="nav-links">
        {!token && (
          <NavLink to="/" end>
            Login
          </NavLink>
        )}
        {token && (
          <>
            <NavLink to="/book">Book Parcel</NavLink>
            <NavLink to="/my-parcels">My Parcels</NavLink>
            {role === 'agent' && <NavLink to="/agent">Agent Panel</NavLink>}
          </>
        )}
      </nav>
      {token && (
        <div className="nav-user">
          <span>{customer?.name || customer?.email || 'Account'}</span>
          <span className="role-chip">{role}</span>
          <button type="button" className="btn btn-ghost" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </header>
  );
}
