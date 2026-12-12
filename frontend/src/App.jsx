import { useEffect, useMemo, useState } from "react";
import "./App.css";
import Navbar from "./components/Navbar";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://trackedge.onrender.com";
  
const TOKEN_KEY = "trackedge_token";
const MIGRATION_KEY = "trackedge_local_migration_v1";

const apiRequest = async (path, options = {}) => {
  const token = localStorage.getItem(TOKEN_KEY);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    throw new Error(data.message || "API request failed");
  }

  return data;
};

const today = () => new Date().toISOString().split("T")[0];

const createId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const loadData = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const getList = (data, keys) => {
  if (Array.isArray(data)) return data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return [];
};

const normalizeSubject = (item) => ({
  ...item,
  id: String(item.id ?? item._id),
  chapters: (item.chapters || []).map((chapter) => ({
    ...chapter,
    id: String(chapter.id ?? chapter._id ?? createId()),
    done: Boolean(chapter.done),
  })),
});

const normalizeExam = (item) => ({
  ...item,
  id: String(item.id ?? item._id),
  name: item.name || item.title || "Untitled exam",
  subject: item.subject || "",
  date: item.date || "",
});

const normalizeAssignment = (item) => ({
  ...item,
  id: String(item.id ?? item._id),
  title: item.title || "",
  subject: item.subject || "",
  dueDate: item.dueDate || "",
  completed: Boolean(item.completed),
  priority: item.priority || "medium",
});

const normalizeStudyLog = (item) => ({
  ...item,
  id: String(item.id ?? item._id),
  hours: Number(item.hours ?? item.duration ?? 0),
  date: item.date || "",
});

function App({ user, onLogout }) {
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [studyLogs, setStudyLogs] = useState([]);
  const [dailyGoal, setDailyGoal] = useState(user?.dailyGoal ?? 3);

  const [backendStatus, setBackendStatus] = useState("Connecting...");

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

  // Load all data belonging to the authenticated user.
  useEffect(() => {
    let cancelled = false;

    const loadBackendData = async () => {
      try {
        await apiRequest("/api/health");

        const [subjectData, examData, assignmentData, studyData] =
          await Promise.all([
            apiRequest("/api/subjects"),
            apiRequest("/api/exams"),
            apiRequest("/api/assignments"),
            apiRequest("/api/study"),
          ]);

        let serverSubjects = getList(subjectData, ["subjects"]).map(
          normalizeSubject
        );
        let serverExams = getList(examData, ["exams"]).map(normalizeExam);
        let serverAssignments = getList(assignmentData, [
          "assignments",
        ]).map(normalizeAssignment);
        let serverStudyLogs = getList(studyData, [
          "sessions",
          "studySessions",
          "studyLogs",
        ]).map(normalizeStudyLog);

        // Migrate old browser data once, for the first account using this browser.
        if (localStorage.getItem(MIGRATION_KEY) !== "done") {
          const oldSubjects = loadData("trackedge_subjects", []);
          const oldExams = loadData("trackedge_exams", []);
          const oldAssignments = loadData("trackedge_assignments", []);
          const oldStudyLogs = loadData("trackedge_study_logs", []);

          if (serverSubjects.length === 0 && oldSubjects.length > 0) {
            for (const subject of oldSubjects) {
              const result = await apiRequest("/api/subjects", {
                method: "POST",
                body: JSON.stringify({
                  ...subject,
                  id: subject.id || createId(),
                }),
              });

              if (result.subject) {
                serverSubjects.push(normalizeSubject(result.subject));
              }
            }
          }

          if (serverExams.length === 0 && oldExams.length > 0) {
            for (const exam of oldExams) {
              const result = await apiRequest("/api/exams", {
                method: "POST",
                body: JSON.stringify({
                  title: exam.name || exam.title,
                  subject: exam.subject || "",
                  date: exam.date || "",
                }),
              });

              serverExams.push(
                normalizeExam(result.exam || result)
              );
            }
          }

          if (
            serverAssignments.length === 0 &&
            oldAssignments.length > 0
          ) {
            for (const assignment of oldAssignments) {
              const result = await apiRequest("/api/assignments", {
                method: "POST",
                body: JSON.stringify({
                  title: assignment.title,
                  subject: assignment.subject || "",
                  dueDate: assignment.dueDate || "",
                  completed: Boolean(assignment.completed),
                  priority: assignment.priority || "medium",
                }),
              });

              serverAssignments.push(
                normalizeAssignment(result.assignment || result)
              );
            }
          }

          if (serverStudyLogs.length === 0 && oldStudyLogs.length > 0) {
            for (const log of oldStudyLogs) {
              const result = await apiRequest("/api/study", {
                method: "POST",
                body: JSON.stringify({
                  subject: "",
                  topic: "",
                  duration: Number(log.hours || log.duration || 0),
                  date: log.date,
                }),
              });

              serverStudyLogs.push(
                normalizeStudyLog(result.session || result)
              );
            }
          }

          localStorage.setItem(MIGRATION_KEY, "done");
        }

        if (cancelled) return;

        setSubjects(serverSubjects);
        setExams(serverExams);
        setAssignments(serverAssignments);
        setStudyLogs(serverStudyLogs);
        setBackendStatus("Connected");
      } catch (error) {
        console.error("Backend Error:", error);
        if (!cancelled) setBackendStatus("Disconnected");
      }
    };

    loadBackendData();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    setDailyGoal(user?.dailyGoal ?? 3);
  }, [user?.dailyGoal]);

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
    if (!subject.chapters.length) return 0;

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
      const difference =
        (currentDate - logDate) / (1000 * 60 * 60 * 24);

      return difference >= 0 && difference < 7;
    })
    .reduce((total, log) => total + Number(log.hours), 0);

  const studyGoalProgress =
    dailyGoal <= 0
      ? 0
      : Math.min(Math.round((todayHours / dailyGoal) * 100), 100);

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
  const updateSubject = async (updatedSubject) => {
    const data = await apiRequest(
      `/api/subjects/${updatedSubject.id}`,
      {
        method: "PUT",
        body: JSON.stringify(updatedSubject),
      }
    );

    const savedSubject = normalizeSubject(
      data.subject || updatedSubject
    );

    setSubjects((previous) =>
      previous.map((subject) =>
        subject.id === savedSubject.id ? savedSubject : subject
      )
    );
  };

  const addSubject = async (event) => {
    event.preventDefault();

    const name = subjectName.trim();
    if (!name) return;

    if (
      subjects.some(
        (subject) => subject.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      alert("This subject already exists.");
      return;
    }

    try {
      const result = await apiRequest("/api/subjects", {
        method: "POST",
        body: JSON.stringify({
          id: createId(),
          name,
          chapters: [],
        }),
      });

      setSubjects((previous) => [
        ...previous,
        normalizeSubject(result.subject || result),
      ]);
      setSubjectName("");
    } catch (error) {
      alert(error.message);
    }
  };

  const editSubject = async (id, currentName) => {
    const newName = prompt("Enter new subject name:", currentName);
    if (newName === null) return;

    const trimmedName = newName.trim();

    if (!trimmedName) {
      alert("Subject name cannot be empty.");
      return;
    }

    if (
      subjects.some(
        (subject) =>
          subject.id !== id &&
          subject.name.toLowerCase() === trimmedName.toLowerCase()
      )
    ) {
      alert("This subject already exists.");
      return;
    }

    const subject = subjects.find((item) => item.id === id);
    if (!subject) return;

    try {
      await updateSubject({ ...subject, name: trimmedName });
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteSubject = async (id) => {
    if (
      !window.confirm("Delete this subject and all its chapters?")
    ) {
      return;
    }

    try {
      await apiRequest(`/api/subjects/${id}`, {
        method: "DELETE",
      });

      setSubjects((previous) =>
        previous.filter((subject) => subject.id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // Chapter functions
  const addChapter = async (subjectId) => {
    const name = (chapterInputs[subjectId] || "").trim();
    if (!name) return;

    const subject = subjects.find((item) => item.id === subjectId);
    if (!subject) return;

    if (
      subject.chapters.some(
        (chapter) => chapter.name.toLowerCase() === name.toLowerCase()
      )
    ) {
      alert("This chapter already exists.");
      return;
    }

    try {
      await updateSubject({
        ...subject,
        chapters: [
          ...subject.chapters,
          { id: createId(), name, done: false },
        ],
      });

      setChapterInputs((previous) => ({
        ...previous,
        [subjectId]: "",
      }));
    } catch (error) {
      alert(error.message);
    }
  };

  const toggleChapter = async (subjectId, chapterId) => {
    const subject = subjects.find((item) => item.id === subjectId);
    if (!subject) return;

    try {
      await updateSubject({
        ...subject,
        chapters: subject.chapters.map((chapter) =>
          chapter.id === chapterId
            ? { ...chapter, done: !chapter.done }
            : chapter
        ),
      });
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteChapter = async (subjectId, chapterId) => {
    const subject = subjects.find((item) => item.id === subjectId);
    if (!subject) return;

    try {
      await updateSubject({
        ...subject,
        chapters: subject.chapters.filter(
          (chapter) => chapter.id !== chapterId
        ),
      });
    } catch (error) {
      alert(error.message);
    }
  };

  // Exam functions
  const addExam = async (event) => {
    event.preventDefault();

    if (!examForm.name.trim() || !examForm.date) return;

    try {
      const result = await apiRequest("/api/exams", {
        method: "POST",
        body: JSON.stringify({
          title: examForm.name.trim(),
          subject: examForm.subject,
          date: examForm.date,
        }),
      });

      setExams((previous) => [
        ...previous,
        normalizeExam(result.exam || result),
      ]);

      setExamForm({ name: "", subject: "", date: "" });
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteExam = async (id) => {
    try {
      await apiRequest(`/api/exams/${id}`, {
        method: "DELETE",
      });

      setExams((previous) =>
        previous.filter((exam) => exam.id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // Assignment functions
  const addAssignment = async (event) => {
    event.preventDefault();

    if (!assignmentForm.title.trim()) return;

    try {
      const result = await apiRequest("/api/assignments", {
        method: "POST",
        body: JSON.stringify({
          title: assignmentForm.title.trim(),
          subject: assignmentForm.subject,
          dueDate: assignmentForm.dueDate,
          completed: false,
          priority: "medium",
        }),
      });

      setAssignments((previous) => [
        ...previous,
        normalizeAssignment(result.assignment || result),
      ]);

      setAssignmentForm({
        title: "",
        subject: "",
        dueDate: "",
      });
    } catch (error) {
      alert(error.message);
    }
  };

  const toggleAssignment = async (id) => {
    const assignment = assignments.find((item) => item.id === id);
    if (!assignment) return;

    try {
      const updated = {
        ...assignment,
        completed: !assignment.completed,
      };

      const result = await apiRequest(`/api/assignments/${id}`, {
        method: "PUT",
        body: JSON.stringify(updated),
      });

      const saved = normalizeAssignment(
        result.assignment || result
      );

      setAssignments((previous) =>
        previous.map((item) => (item.id === id ? saved : item))
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteAssignment = async (id) => {
    try {
      await apiRequest(`/api/assignments/${id}`, {
        method: "DELETE",
      });

      setAssignments((previous) =>
        previous.filter((item) => item.id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  // Study log functions
  const addStudyLog = async (event) => {
    event.preventDefault();

    const hours = Number(studyHours);

    if (!studyHours || hours <= 0 || hours > 24 || !studyDate) {
      alert("Please enter valid study hours and date.");
      return;
    }

    try {
      const result = await apiRequest("/api/study", {
        method: "POST",
        body: JSON.stringify({
          subject: "",
          topic: "",
          duration: hours,
          date: studyDate,
        }),
      });

      setStudyLogs((previous) => [
        ...previous,
        normalizeStudyLog(result.session || result),
      ]);

      setStudyHours("");
    } catch (error) {
      alert(error.message);
    }
  };

  const deleteStudyLog = async (id) => {
    try {
      await apiRequest(`/api/study/${id}`, {
        method: "DELETE",
      });

      setStudyLogs((previous) =>
        previous.filter((log) => log.id !== id)
      );
    } catch (error) {
      alert(error.message);
    }
  };

  const saveDailyGoal = async () => {
    try {
      const result = await apiRequest("/api/auth/me", {
        method: "PATCH",
        body: JSON.stringify({ dailyGoal }),
      });

      if (result.user?.dailyGoal) {
        setDailyGoal(result.user.dailyGoal);
      }
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <div className="app">
      <Navbar user={user} onLogout={onLogout} />

      <main>
        {/* Dashboard */}
        <section id="dashboard" className="dashboard-section">
          <div className="welcome-section">
            <div>
              <h1>Welcome back, {user?.name || "Student"}!</h1>
              <p>Ready to make progress today?</p>
              <p>Backend Status: {backendStatus}</p>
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
                        onClick={() =>
                          editSubject(subject.id, subject.name)
                        }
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
                      {
                        subject.chapters.filter(
                          (chapter) => chapter.done
                        ).length
                      }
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
                      <p className="empty-message">
                        No chapters added yet.
                      </p>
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

                          <span
                            className={
                              chapter.done ? "completed-text" : ""
                            }
                          >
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
              <p className="empty-message">
                No upcoming exams added.
              </p>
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
              <p className="empty-message">
                No assignments added yet.
              </p>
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
            <label htmlFor="dailyGoal">
              Set daily study goal (hours)
            </label>

            <input
              id="dailyGoal"
              type="number"
              min="0.5"
              max="24"
              step="0.5"
              value={dailyGoal}
              onChange={(event) =>
                setDailyGoal(
                  Math.min(24, Math.max(0.5, Number(event.target.value)))
                )
              }
              onBlur={saveDailyGoal}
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
              <p className="empty-message">
                No study records added yet.
              </p>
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

          <h3 className="analytics-subheading">
            Subject-wise Progress
          </h3>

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
            <h3>{user?.name || "Student"}</h3>
            <p>{user?.email || ""}</p>
            <p>Student</p>
            <p>Keep learning. Keep growing.</p>
          </div>
        </section>

        <footer className="app-footer">
          <p>
            © {new Date().getFullYear()} TrackEdge. Stay focused, stay ahead.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;