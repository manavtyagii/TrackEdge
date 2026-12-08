
import "./App.css";
import Navbar from "./components/Navbar";

function App() {
  const subjects = [
    { name: "Data Structures", progress: 60 },
    { name: "Database Management", progress: 40 },
    { name: "Operating Systems", progress: 75 }
  ];

  return (
    <div>
      <Navbar />

      <main>
        <h1>Welcome back, Manav!</h1>
        <p>Ready to make progress today?</p>

        {/* Summary Cards */}
        <div className="dashboard-cards">
          <div className="card">
            <h3>Subjects</h3>
            <p>6</p>
          </div>

          <div className="card">
            <h3>Syllabus</h3>
            <p>45%</p>
          </div>

          <div className="card">
            <h3>Study Hours</h3>
            <p>24 hrs</p>
          </div>
        </div>

        {/* Subjects Section */}
        <section className="subjects-section">
          <h2>My Subjects</h2>

          <div className="subject-list">
            {subjects.map((subject) => (
              <div className="subject" key={subject.name}>
                <h3>{subject.name}</h3>
                <p>Progress: {subject.progress}%</p>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${subject.progress}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
