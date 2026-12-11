function Navbar({ user, onLogout }) {
  return (
    <nav>
      <h2>TrackEdge</h2>

      <div>
        <a href="#dashboard">Dashboard</a>
        <a href="#subjects">Subjects</a>
        <a href="#exams">Exams</a>
        <a href="#assignments">Assignments</a>
        <a href="#study">Study Tracker</a>
        <a href="#analytics">Analytics</a>
        <a href="#profile">Profile</a>

        <button
          type="button"
          className="logout-btn"
          onClick={onLogout}
          title={`Logged in as ${user?.name || "Student"}`}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}

export default Navbar;