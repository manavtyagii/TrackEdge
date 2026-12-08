
import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";

// Helpers
const today = () => new Date().toISOString().split("T")[0];

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const defaultSubjects = [
  {
    id: createId(),
    name: "Data Structures",
    chapters: [
      { id: createId(), name: "Arrays", done: true },
      { id: createId(), name: "Linked Lists", done: true },
      { id: createId(), name: "Trees", done: false },
    ],
  },
  {
    id: createId(),
    name: "Database Management",
    chapters: [
      { id: createId(), name: "DBMS Basics", done: true },
      { id: createId(), name: "Normalization", done: false },
    ],
  },
  {
    id: createId(),
    name: "Operating Systems",
    chapters: [
      { id: createId(), name: "Processes", done: true },
      { id: createId(), name: "Memory Management", done: false },
    ],
  },
];

const loadData = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  // Main data
  const [subjects, setSubjects] = useState(() =>
    loadData("trackedge_subjects", defaultSubjects)
  );

  const [exams, setExams] = useState(() =>
    loadData("trackedge_exams", [])
  );

  const [assignments, setAssignments] = useState(() =>
    loadData("trackedge_assignments", [])
  );

  const [studyLogs, setStudyLogs] = useState(() =>
    loadData("trackedge_study_logs", [])
  );

  const [dailyGoal, setDailyGoal] = useState(() =>
    loadData("trackedge_daily_goal", 3)
  );

  // Form inputs
  const [subjectName, setSubjectName] = useState("");
  const [chapterInputs, setChapterInputs] = useState({});
  const [examForm, setExamForm] = useState({
    name: "",
    subject: "",
    date: "",
  });

  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    subject: "",
    dueDate: "",
  });

  const [studyHours, setStudyHours] = useState("");
  const [studyDate, setStudyDate] = useState(today());

  // Save data automatically in browser storage
  useEffect(() => {
    localStorage.setItem("trackedge_subjects", JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem("trackedge_exams", JSON.stringify(exams));
  }, [exams]);

  useEffect(() => {
    localStorage.setItem(
      "trackedge_assignments",
      JSON.stringify(assignments)
    );
  }, [assignments]);

  useEffect(() => {
    localStorage.setItem("trackedge_study_logs", JSON.stringify(studyLogs));
  }, [studyLogs]);

  useEffect(() => {
    localStorage.setItem("trackedge_daily_goal", JSON.stringify(dailyGoal));
  }, [dailyGoal]);

  // Subject calculations
  const totalChapters = subjects.reduce(
    (total, subject) => total + subject.chapters.length,
    0
  );

  const completedChapters = subjects.reduce(
    (total, subject) =>
      total + subject.chapters.filter((chapter) => chapter.done).length,
    0
  );

  const syllabusProgress =
    totalChapters === 0
      ? 0
      : Math.round((completedChapters / totalChapters) * 100);

  const getSubjectProgress = (subject) => {
    if (subject.chapters.length === 0) return 0;

    const completed = subject.chapters.filter(
      (chapter) => chapter.done
    ).length;

    return Math.round((completed / subject.chapters.length) * 100);
  };

  // Study calculations
  const todayHours = studyLogs
    .filter((log) => log.date === today())
    .reduce((total, log) => total + Number(log.hours), 0);

  const weeklyHours = studyLogs
    .filter((log) => {
      const logDate = new Date(`${log.date}T00:00:00`);
      const currentDate = new Date(`${today()}T00:00:00`);
      const difference = (currentDate - logDate) / (1000 * 60 * 60 * 24);

      return difference >= 0 && difference < 7;
    })
    .reduce((total, log) => total + Number(log.hours), 0);

  const studyGoalProgress =
    dailyGoal <= 0
      ? 0
      : Math.min(Math.round((todayHours / dailyGoal) * 100), 100);

  // Other calculations
  const pendingAssignments = assignments.filter(
    (assignment) => !assignment.completed
  ).length;

  const upcomingExams = useMemo(
    () =>
      exams
        .filter((exam) => exam.date >= today())
        .sort((a, b) => a.date.localeCompare(b.date)),
    [exams]
  );

  // Subject functions
  const addSubject = (event) => {
    event.preventDefault();

    const name = subjectName.trim();
    if (!name) return;

    const alreadyExists = subjects.some(
      (subject) => subject.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      alert("This subject already exists.");
      return;
    }

    setSubjects((previous) => [
      ...previous,
      {
        id: createId(),
        name,
        chapters: [],
      },
    ]);

    setSubjectName("");
  };

  const editSubject = (id, currentName) => {
    const newName = prompt("Enter new subject name:", currentName);

    if (newName === null) return;

    const trimmedName = newName.trim();
    if (!trimmedName) {
      alert("Subject name cannot be empty.");
      return;
    }

    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === id ? { ...subject, name: trimmedName } : subject
      )
    );
  };

  const deleteSubject = (id) => {
    const confirmed = window.confirm(
      "Delete this subject and all its chapters?"
    );

    if (!confirmed) return;

    setSubjects((previous) =>
      previous.filter((subject) => subject.id !== id)
    );
  };

  // Chapter functions
  const addChapter = (subjectId) => {
    const name = (chapterInputs[subjectId] || "").trim();

    if (!name) return;

    setSubjects((previous) =>
      previous.map((subject) => {
        if (subject.id !== subjectId) return subject;

        const exists = subject.chapters.some(
          (chapter) => chapter.name.toLowerCase() === name.toLowerCase()
        );

        if (exists) {
          alert("This chapter already exists.");
          return subject;
        }

        return {
          ...subject,
          chapters: [
            ...subject.chapters,
            { id: createId(), name, done: false },
          ],
        };
      })
    );

    setChapterInputs((previous) => ({
      ...previous,
      [subjectId]: "",
    }));
  };

  const toggleChapter = (subjectId, chapterId) => {
    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === subjectId
          ? {
              ...subject,
              chapters: subject.chapters.map((chapter) =>
                chapter.id === chapterId
                  ? { ...chapter, done: !chapter.done }
                  : chapter
              ),
            }
          : subject
      )
    );
  };

  const deleteChapter = (subjectId, chapterId) => {
    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === subjectId
          ? {
              ...subject,
              chapters: subject.chapters.filter(
                (chapter) => chapter.id !== chapterId
              ),
            }
          : subject
      )
    );
  };

  // Exam functions
  const addExam = (event) => {
    event.preventDefault();

    if (!examForm.name.trim() || !examForm.date) return;

    setExams((previous) => [
      ...previous,
      {
        id: createId(),
        name: examForm.name.trim(),
        subject: examForm.subject,
        date: examForm.date,
      },
    ]);

    setExamForm({ name: "", subject: "", date: "" });
  };

  const deleteExam = (id) => {
    setExams((previous) => previous.filter((exam) => exam.id !== id));
  };

  // Assignment functions
  const addAssignment = (event) => {
    event.preventDefault();

    if (!assignmentForm.title.trim()) return;

    setAssignments((previous) => [
      ...previous,
      {
        id: createId(),
        title: assignmentForm.title.trim(),
        subject: assignmentForm.subject,
        dueDate: assignmentForm.dueDate,
        completed: false,
      },
    ]);

    setAssignmentForm({ title: "", subject: "", dueDate: "" });
  };

  const toggleAssignment = (id) => {
    setAssignments((previous) =>
      previous.map((assignment) =>
        assignment.id === id
          ? { ...assignment, completed: !assignment.completed }
          : assignment
      )
    );
  };

  const deleteAssignment = (id) => {
    setAssignments((previous) =>
      previous.filter((assignment) => assignment.id !== id)
    );
  };

  // Study log functions
  const addStudyLog = (event) => {
    event.preventDefault();

    const hours = Number(studyHours);

    if (!studyHours || hours <= 0 || !studyDate) {
      alert("Please enter valid study hours and date.");
      return;
    }

    setStudyLogs((previous) => [
      ...previous,
      {
        id: createId(),
        hours,
        date: studyDate,
      },
    ]);

    setStudyHours("");
  };

  const deleteStudyLog = (id) => {
    setStudyLogs((previous) =>
      previous.filter((log) => log.id !== id)
    );
  };

  return (
    <div className="app">
      <Navbar />

      <main>
        {/* Dashboard */}
        <section id="dashboard" className="dashboard-section">
          <div className="welcome-section">
            <div>
              <h1>Welcome back, Manav!</h1>
              <p>Ready to make progress today?</p>
            </div>

            <div className="today-date">
              {new Date().toLocaleDateString("en-IN", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>
          </div>

          <div className="dashboard-cards">
            <div className="card">
              <h3>Total Subjects</h3>
              <p>{subjects.length}</p>
            </div>

            <div className="card">
              <h3>Syllabus Completed</h3>
              <p>{syllabusProgress}%</p>
            </div>

            <div className="card">
              <h3>Study Hours Today</h3>
              <p>{todayHours.toFixed(1)} hrs</p>
            </div>

            <div className="card">
              <h3>Pending Assignments</h3>
              <p>{pendingAssignments}</p>
            </div>
          </div>
        </section>

        {/* Subjects */}
        <section id="subjects" className="subjects-section">
          <div className="section-heading">
            <div>
              <h2>My Subjects</h2>
              <p>Manage your subjects and track chapter progress.</p>
            </div>
          </div>

          <form className="add-form" onSubmit={addSubject}>
            <input
              type="text"
              placeholder="Enter subject name"
              value={subjectName}
              onChange={(event) => setSubjectName(event.target.value)}
            />
            <button type="submit">Add Subject</button>
          </form>

          <div className="subject-list">
            {subjects.length === 0 ? (
              <p className="empty-message">No subjects added yet.</p>
            ) : (
              subjects.map((subject) => (
                <div className="subject" key={subject.id}>
                  <div className="subject-header">
                    <h3>{subject.name}</h3>

                    <div className="item-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => editSubject(subject.id, subject.name)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => deleteSubject(subject.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <p>
                    Progress: {getSubjectProgress(subject)}%
                    <span>
                      {subject.chapters.filter((chapter) => chapter.done).length}
                      /{subject.chapters.length} chapters
                    </span>
                  </p>

                  <div className="progress-bar">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${getSubjectProgress(subject)}%`,
                      }}
                    />
                  </div>

                  <div className="chapter-list">
                    <h4>Chapters</h4>

                    {subject.chapters.length === 0 && (
                      <p className="empty-message">No chapters added yet.</p>
                    )}

                    {subject.chapters.map((chapter) => (
                      <div className="chapter-item" key={chapter.id}>
                        <label>
                          <input
                            type="checkbox"
                            checked={chapter.done}
                            onChange={() =>
                              toggleChapter(subject.id, chapter.id)
                            }
                          />
                          <span className={chapter.done ? "completed-text" : ""}>
                            {chapter.name}
                          </span>
                        </label>

                        <button
                          type="button"
                          className="delete-btn"
                          onClick={() =>
                            deleteChapter(subject.id, chapter.id)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>

                  <form
                    className="add-form chapter-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      addChapter(subject.id);
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Add a chapter"
                      value={chapterInputs[subject.id] || ""}
                      onChange={(event) =>
                        setChapterInputs((previous) => ({
                          ...previous,
                          [subject.id]: event.target.value,
                        }))
                      }
                    />
                    <button type="submit">Add Chapter</button>
                  </form>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Exams */}
        <section id="exams" className="content-section">
          <h2>Exam Tracker</h2>
          <p>Keep track of your upcoming exams.</p>

          <form className="add-form" onSubmit={addExam}>
            <input
              type="text"
              placeholder="Exam name"
              value={examForm.name}
              onChange={(event) =>
                setExamForm({ ...examForm, name: event.target.value })
              }
            />

            <select
              value={examForm.subject}
              onChange={(event) =>
                setExamForm({ ...examForm, subject: event.target.value })
              }
            >
              <option value="">Select subject</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              min={today()}
              value={examForm.date}
              onChange={(event) =>
                setExamForm({ ...examForm, date: event.target.value })
              }
            />

            <button type="submit">Add Exam</button>
          </form>

          <div className="item-list">
            {upcomingExams.length === 0 ? (
              <p className="empty-message">No upcoming exams added.</p>
            ) : (
              upcomingExams.map((exam) => (
                <div className="list-item" key={exam.id}>
                  <div>
                    <h3>{exam.name}</h3>
                    <p>{exam.subject || "General"} · {exam.date}</p>
                  </div>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteExam(exam.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Assignments */}
        <section id="assignments" className="content-section">
          <h2>Assignments & Homework</h2>
          <p>Organize your academic tasks and deadlines.</p>

          <form className="add-form" onSubmit={addAssignment}>
            <input
              type="text"
              placeholder="Assignment title"
              value={assignmentForm.title}
              onChange={(event) =>
                setAssignmentForm({
                  ...assignmentForm,
                  title: event.target.value,
                })
              }
            />

            <select
              value={assignmentForm.subject}
              onChange={(event) =>
                setAssignmentForm({
                  ...assignmentForm,
                  subject: event.target.value,
                })
              }
            >
              <option value="">Select subject</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.name}>
                  {subject.name}
                </option>
              ))}
            </select>

            <input
              type="date"
              value={assignmentForm.dueDate}
              onChange={(event) =>
                setAssignmentForm({
                  ...assignmentForm,
                  dueDate: event.target.value,
                })
              }
            />

            <button type="submit">Add Assignment</button>
          </form>

          <div className="item-list">
            {assignments.length === 0 ? (
              <p className="empty-message">No assignments added yet.</p>
            ) : (
              assignments.map((assignment) => (
                <div className="list-item" key={assignment.id}>
                  <label className="assignment-label">
                    <input
                      type="checkbox"
                      checked={assignment.completed}
                      onChange={() => toggleAssignment(assignment.id)}
                    />

                    <div>
                      <h3
                        className={
                          assignment.completed ? "completed-text" : ""
                        }
                      >
                        {assignment.title}
                      </h3>

                      <p>
                        {assignment.subject || "General"}
                        {assignment.dueDate
                          ? ` · Due: ${assignment.dueDate}`
                          : ""}
                      </p>
                    </div>
                  </label>

                  <button
                    type="button"
                    className="delete-btn"
                    onClick={() => deleteAssignment(assignment.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </section>

        {/* Study Tracker */}
        <section id="study" className="content-section">
          <h2>Daily Study Tracker</h2>
          <p>Record your study hours and stay consistent.</p>

          <div className="study-summary">
            <div className="card">
              <h3>Today's Hours</h3>
              <p>{todayHours.toFixed(1)} hrs</p>
            </div>

            <div className="card">
              <h3>Last 7 Days</h3>
              <p>{weeklyHours.toFixed(1)} hrs</p>
            </div>

            <div className="card">
              <h3>Daily Goal</h3>
              <p>{dailyGoal} hrs</p>
            </div>
          </div>

          <div className="goal-section">
            <label htmlFor="dailyGoal">Set daily study goal (hours)</label>

            <input
              id="dailyGoal"
              type="number"
              min="1"
              max="24"
              value={dailyGoal}
              onChange={(event) =>
                setDailyGoal(Math.min(24, Math.max(1, Number(event.target.value))))
              }
            />

            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{ width: `${studyGoalProgress}%` }}
              />
            </div>

            <p>{studyGoalProgress}% of today's goal completed</p>
          </div>

          <form className="add-form" onSubmit={addStudyLog}>
            <input
              type="number"
              min="0.1"
              max="24"
              step="0.1"
              placeholder="Study hours"
              value={studyHours}
              onChange={(event) => setStudyHours(event.target.value)}
            />

            <input
              type="date"
              max={today()}
              value={studyDate}
              onChange={(event) => setStudyDate(event.target.value)}
            />

            <button type="submit">Add Study Hours</button>
          </form>

          <div className="item-list">
            <h3>Study History</h3>

            {studyLogs.length === 0 ? (
              <p className="empty-message">No study records added yet.</p>
            ) : (
              [...studyLogs]
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((log) => (
                  <div className="list-item" key={log.id}>
                    <div>
                      <h3>{Number(log.hours).toFixed(1)} hours</h3>
                      <p>{log.date}</p>
                    </div>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteStudyLog(log.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))
            )}
          </div>
        </section>

        {/* Analytics */}
        <section id="analytics" className="content-section">
          <h2>My Analytics</h2>
          <p>A quick overview of your academic progress.</p>

          <div className="analytics-grid">
            <div className="card">
              <h3>Chapter Completion</h3>
              <p>{completedChapters} / {totalChapters}</p>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{ width: `${syllabusProgress}%` }}
                />
              </div>
              <small>{syllabusProgress}% completed</small>
            </div>

            <div className="card">
              <h3>Assignments Completed</h3>
              <p>
                {assignments.filter((item) => item.completed).length} /{" "}
                {assignments.length}
              </p>
            </div>

            <div className="card">
              <h3>Upcoming Exams</h3>
              <p>{upcomingExams.length}</p>
            </div>

            <div className="card">
              <h3>Total Study Hours</h3>
              <p>
                {studyLogs
                  .reduce((total, log) => total + Number(log.hours), 0)
                  .toFixed(1)}{" "}
                hrs
              </p>
            </div>
          </div>

          <h3 className="analytics-subheading">Subject-wise Progress</h3>

          <div className="subject-list">
            {subjects.map((subject) => (
              <div className="subject" key={subject.id}>
                <h3>{subject.name}</h3>
                <p>{getSubjectProgress(subject)}% completed</p>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${getSubjectProgress(subject)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Profile */}
        <section id="profile" className="content-section profile-section">
          <h2>My Profile</h2>
          <p>TrackEdge Student Dashboard</p>
          <div className="profile-card">
            <h3>Manav</h3>
            <p>Student</p>
            <p>Keep learning. Keep growing.</p>
          </div>
        </section>

        <footer className="app-footer">
          <p>© {new Date().getFullYear()} TrackEdge. Stay focused, stay ahead.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
