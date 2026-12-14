import { useEffect, useMemo, useState } from "react";

const starterJobs = [
  { id: "j1", title: "Frontend Developer", company: "Bright Software Pvt. Ltd.", location: "Chandigarh", category: "web", type: "Full-time", description: "Build clean, responsive websites using HTML, CSS, and JavaScript." },
  { id: "j2", title: "Graphic Designer", company: "Creative Minds Studio", location: "Remote", category: "design", type: "Part-time", description: "Create posters, banners, and social media graphics for clients." },
  { id: "j3", title: "Data Entry Operator", company: "Info Solutions", location: "Mohali", category: "data", type: "Full-time", description: "Maintain accurate records and update information in company systems." },
  { id: "j4", title: "Digital Marketing Intern", company: "Growth Hub", location: "Panchkula", category: "marketing", type: "Internship", description: "Learn SEO, content planning, and social media campaign basics." },
  { id: "j5", title: "Customer Support Executive", company: "HelpDesk Services", location: "Remote", category: "support", type: "Full-time", description: "Respond to customer questions and help solve everyday problems." },
  { id: "j6", title: "Computer Science Tutor", company: "Smart Learning Center", location: "Rajpura", category: "teaching", type: "Part-time", description: "Teach programming fundamentals to school and college students." }
];

const categories = [
  ["web", "⌘", "Web Development", "Build for the web"],
  ["design", "✎", "Graphic Design", "Make ideas visual"],
  ["marketing", "↗", "Marketing", "Grow great ideas"],
  ["data", "▤", "Data Entry", "Make data useful"],
  ["support", "☏", "Customer Support", "Help people succeed"],
  ["teaching", "▣", "Teaching", "Share what you know"]
];

const readStore = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
  catch { return fallback; }
};

function App() {
  const [user, setUser] = useState(() => readStore("jobpoint_session", null));
  const [users, setUsers] = useState(() => readStore("jobpoint_users", []));
  const [postedJobs, setPostedJobs] = useState(() => readStore("jobpoint_posted_jobs", []));
  const [applications, setApplications] = useState(() => readStore("jobpoint_applications", []));
  const [modal, setModal] = useState("");
  const [toast, setToast] = useState("");
  const [filter, setFilter] = useState({ category: "", title: "", location: "" });
  const [login, setLogin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ name: "", email: "", password: "", confirm: "" });
  const [jobForm, setJobForm] = useState({ title: "", company: "", location: "", category: "", type: "", description: "", email: "" });
  const [applyForm, setApplyForm] = useState({ name: "", email: "", phone: "", jobTitle: "", experience: "", resume: "", message: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => { const timer = setTimeout(() => setLoading(false), 900); return () => clearTimeout(timer); }, []);
  useEffect(() => { localStorage.setItem("jobpoint_users", JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem("jobpoint_posted_jobs", JSON.stringify(postedJobs)); }, [postedJobs]);
  useEffect(() => { localStorage.setItem("jobpoint_applications", JSON.stringify(applications)); }, [applications]);
  useEffect(() => {
    if (user) {
      localStorage.setItem("jobpoint_session", JSON.stringify(user));
      setApplyForm(f => ({ ...f, name: f.name || user.name, email: f.email || user.email }));
      setJobForm(f => ({ ...f, email: f.email || user.email }));
    } else localStorage.removeItem("jobpoint_session");
  }, [user]);

  const notify = (message) => { setToast(message); setTimeout(() => setToast(""), 3000); };
  const goTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  const allJobs = useMemo(() => [...postedJobs.slice().reverse(), ...starterJobs], [postedJobs]);
  const visibleJobs = allJobs.filter(job =>
    (!filter.category || job.category === filter.category) &&
    (!filter.title || `${job.title} ${job.company} ${job.description}`.toLowerCase().includes(filter.title.toLowerCase())) &&
    (!filter.location || job.location.toLowerCase().includes(filter.location.toLowerCase()))
  );
  const myJobs = postedJobs.filter(j => j.userEmail === user?.email);
  const myApplications = applications.filter(a => a.userEmail === user?.email);

  function signUp(e) {
    e.preventDefault();
    const name = signup.name.trim(), email = signup.email.trim().toLowerCase();
    if (!name || !email || signup.password.length < 6) return notify("Enter all details and use a password of at least 6 characters.");
    if (signup.password !== signup.confirm) return notify("Passwords do not match.");
    if (users.some(u => u.email === email)) return notify("This email already has an account. Please log in.");
    const newUser = { name, email, password: signup.password };
    setUsers(old => [...old, newUser]);
    setUser({ name, email });
    setSignup({ name: "", email: "", password: "", confirm: "" });
    setModal("");
    notify("Account created successfully!");
  }

  function logIn(e) {
    e.preventDefault();
    const email = login.email.trim().toLowerCase();
    const found = users.find(u => u.email === email && u.password === login.password);
    if (!found) return notify("Incorrect email or password. Please check or sign up.");
    setUser({ name: found.name, email: found.email });
    setLogin({ email: "", password: "" });
    setModal("");
    notify(`Welcome back, ${found.name.split(" ")[0]}!`);
  }

  function logout() { setUser(null); notify("You have been logged out."); }

  function publishJob(e) {
    e.preventDefault();
    if (!user) { setModal("login"); return notify("Please log in before posting a job."); }
    const job = { ...jobForm, id: Date.now().toString(), userEmail: user.email, postedAt: new Date().toISOString() };
    setPostedJobs(old => [job, ...old]);
    setJobForm({ title: "", company: "", location: "", category: "", type: "", description: "", email: user.email });
    notify("Your job has been published!");
    goTo("jobs");
  }

  function submitApplication(e) {
    e.preventDefault();
    if (!user) { setModal("login"); return notify("Please log in before applying."); }
    if (applyForm.phone.replace(/\D/g, "").length < 10) return notify("Enter a valid phone number with at least 10 digits.");
    setApplications(old => [{ ...applyForm, id: Date.now().toString(), userEmail: user.email, appliedAt: new Date().toISOString() }, ...old]);
    setApplyForm({ name: user.name, email: user.email, phone: "", jobTitle: "", experience: "", resume: "", message: "" });
    notify("Your application has been saved!");
    goTo("history");
  }

  function chooseJob(jobTitle) {
    setApplyForm(f => ({ ...f, jobTitle, name: user?.name || f.name, email: user?.email || f.email }));
    if (!user) { setModal("login"); notify("Please log in before applying."); }
    else goTo("apply-job");
  }

  function deleteJob(id) { setPostedJobs(old => old.filter(j => j.id !== id)); notify("Job removed."); }
  function deleteApplication(id) { setApplications(old => old.filter(a => a.id !== id)); notify("Application removed."); }

  if (loading) return <div className="loader"><div className="loader-logo">💼</div><h2>Job<span>Point</span></h2><p>Finding opportunities for you...</p><div className="progress"><i /></div></div>;

  return (
    <>
      <header className="header">
        <div className="container nav">
          <a className="logo" href="#home">💼 JobPoint</a>
          <nav><a href="#home">Home</a><a href="#jobs">Find Jobs</a><a href="#categories">Categories</a><a href="#post-job">Post a Job</a><a href="#apply-job">Apply</a><a href="#history">My History</a></nav>
          <div className="auth">
            {user ? <><span>Hi, {user.name.split(" ")[0]}</span><button className="outline" onClick={logout}>Log out</button></> : <><button className="outline" onClick={() => setModal("login")}>Log in</button><button onClick={() => setModal("signup")}>Sign up</button></>}
          </div>
        </div>
      </header>

      <main>
        <section id="home" className="hero"><div className="container hero-grid">
          <div><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h1>Find work that<br/><span>moves you forward.</span></h1><p>Discover opportunities, connect with employers, and take the next step in your career with JobPoint.</p>
            <form className="search" onSubmit={e => { e.preventDefault(); goTo("jobs"); }}>
              <input placeholder="Job title or keyword" value={filter.title} onChange={e => setFilter(f => ({ ...f, title: e.target.value, category: "" }))}/>
              <input placeholder="City or Remote" value={filter.location} onChange={e => setFilter(f => ({ ...f, location: e.target.value }))}/>
              <button>Search jobs →</button>
            </form><small>✓ Explore roles for freshers, students, and professionals</small>
          </div>
          <div className="hero-art"><div className="orbit"/><div className="career-card"><b>✦ YOUR CAREER DASHBOARD</b><h3>Opportunity awaits.</h3><p>One good application can change everything.</p><div className="bar"><i/></div><small>Career progress <strong>On your way</strong></small></div><div className="float top">✓ Application ready</div><div className="float bottom">↗ New opportunities</div></div>
        </div></section>

        <div className="trust"><div className="container trust-inner"><span>Built for your next move</span><b>STUDENTS</b><b>FRESHERS</b><b>CAREER SWITCHERS</b><b>EMPLOYERS</b></div></div>

        <section id="categories" className="section container"><div className="section-head"><div><span className="eyebrow">EXPLORE YOUR OPTIONS</span><h2>Browse by category</h2></div><p>Start with an area you enjoy.<br/>Find a role that fits your skills.</p></div>
          <div className="category-grid">{categories.map(([id, icon, name, desc]) => <button className="category" key={id} onClick={() => { setFilter({ category: id, title: "", location: "" }); goTo("jobs"); }}><span>{icon}</span><h3>{name}</h3><p>{desc} ↗</p></button>)}</div>
        </section>

        <section id="jobs" className="section jobs"><div className="container"><div className="section-head"><div><span className="eyebrow">HAND-PICKED OPPORTUNITIES</span><h2>Latest job openings</h2></div><p>Find your next opportunity<br/>from our current listings.</p></div>
          {(filter.category || filter.title || filter.location) && <div className="filter"><span>Showing {visibleJobs.length} job(s) {filter.category ? `in ${categories.find(c => c[0] === filter.category)?.[2]}` : ""}</span><button className="light" onClick={() => setFilter({ category: "", title: "", location: "" })}>Show all jobs</button></div>}
          <div className="job-grid">{visibleJobs.map((job, index) => <article className="job-card" key={job.id}><div className="job-top"><span className={`job-icon color-${index % 6}`}>{categories.find(c => c[0] === job.category)?.[1] || "✦"}</span><span className="job-type">{job.type}</span></div><h3>{job.title}</h3><p className="company">{job.company} · {job.location}</p><p className="description">{job.description}</p><div className="job-bottom"><span className="tag">{categories.find(c => c[0] === job.category)?.[2] || "Other"}</span><button className="text-btn" onClick={() => chooseJob(job.title)}>View role ↗</button></div></article>)}</div>
          {visibleJobs.length === 0 && <p className="empty">No jobs match your search. Try another keyword or location.</p>}
        </div></section>

        <section id="post-job" className="section dark"><div className="container form-layout"><div className="aside"><span className="eyebrow">FOR EMPLOYERS</span><h2>Meet your next great hire.</h2><p>Share an opening with people ready to learn, contribute, and grow.</p><p>✓ Create a clear job listing<br/>✓ Reach interested candidates<br/>✓ Manage your post from one place</p></div>
          <form className="panel" onSubmit={publishJob}><h3>Post a job</h3><p>Add the details below to publish a listing.</p>
            <label>Job title<input required value={jobForm.title} onChange={e => setJobForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Backend Developer"/></label>
            <div className="two"><label>Company name<input required value={jobForm.company} onChange={e => setJobForm(f => ({ ...f, company: e.target.value }))}/></label><label>Location<input required value={jobForm.location} onChange={e => setJobForm(f => ({ ...f, location: e.target.value }))} placeholder="City or Remote"/></label></div>
            <div className="two"><label>Category<select required value={jobForm.category} onChange={e => setJobForm(f => ({ ...f, category: e.target.value }))}><option value="">Choose category</option>{categories.map(c => <option value={c[0]} key={c[0]}>{c[2]}</option>)}</select></label><label>Job type<select required value={jobForm.type} onChange={e => setJobForm(f => ({ ...f, type: e.target.value }))}><option value="">Choose type</option><option>Full-time</option><option>Part-time</option><option>Internship</option></select></label></div>
            <label>Job description<textarea required rows="4" value={jobForm.description} onChange={e => setJobForm(f => ({ ...f, description: e.target.value }))}/></label><label>Contact email<input required type="email" value={jobForm.email} onChange={e => setJobForm(f => ({ ...f, email: e.target.value }))} placeholder="hr@company.com"/></label><button className="submit">Publish job listing →</button>
          </form>
        </div></section>

        <section id="apply-job" className="section apply"><div className="container form-layout"><div className="aside"><span className="eyebrow">FOR CANDIDATES</span><h2>Your next opportunity is one application away.</h2><p>Tell the employer a little about yourself and share your resume link.</p><div className="tip"><b>Application tip</b><p>Use a resume link that the employer can open. Check its sharing permissions before submitting.</p></div></div>
          <form className="panel" onSubmit={submitApplication}><h3>Apply for a job</h3><p>Complete your candidate details.</p>
            <div className="two"><label>Full name<input required value={applyForm.name} onChange={e => setApplyForm(f => ({ ...f, name: e.target.value }))}/></label><label>Email address<input required type="email" value={applyForm.email} onChange={e => setApplyForm(f => ({ ...f, email: e.target.value }))}/></label></div>
            <label>Phone number<input required type="tel" value={applyForm.phone} onChange={e => setApplyForm(f => ({ ...f, phone: e.target.value }))} placeholder="10-digit phone number"/></label>
            <label>Job you're applying for<select required value={applyForm.jobTitle} onChange={e => setApplyForm(f => ({ ...f, jobTitle: e.target.value }))}><option value="">Select a job</option>{allJobs.map(j => <option key={j.id} value={j.title}>{j.title} - {j.company}</option>)}<option value="Other">Other / Not listed</option></select></label>
            <label>Experience<select required value={applyForm.experience} onChange={e => setApplyForm(f => ({ ...f, experience: e.target.value }))}><option value="">Select experience</option><option>Fresher / No experience</option><option>0–1 years</option><option>1–3 years</option><option>3–5 years</option><option>5+ years</option></select></label>
            <label>Resume link<input required type="url" value={applyForm.resume} onChange={e => setApplyForm(f => ({ ...f, resume: e.target.value }))} placeholder="https://..."/></label>
            <label>Cover letter / message (optional)<textarea rows="4" value={applyForm.message} onChange={e => setApplyForm(f => ({ ...f, message: e.target.value }))}/></label><button className="submit">Submit application →</button>
          </form>
        </div></section>

        <section id="history" className="section container"><div className="section-head"><div><span className="eyebrow">YOUR ACTIVITY</span><h2>My history</h2></div><p>Your job posts and applications,<br/>all in one place on this device.</p></div>
          {!user ? <div className="history-empty"><p>Log in to see the jobs you have posted and applications you have submitted.</p><button onClick={() => setModal("login")}>Log in</button> <button className="light" onClick={() => setModal("signup")}>Sign up</button></div> : <>
            <h3 className="history-title">Jobs I posted ({myJobs.length})</h3>{myJobs.length ? myJobs.map(j => <div className="history-item" key={j.id}><div><b>{j.title}</b><p>{j.company} · {j.location} · {j.type}</p><small>Contact: {j.email}</small></div><button className="delete" onClick={() => deleteJob(j.id)}>Delete</button></div>) : <p>You have not posted any jobs yet.</p>}
            <h3 className="history-title">My applications ({myApplications.length})</h3>{myApplications.length ? myApplications.map(a => <div className="history-item" key={a.id}><div><b>{a.jobTitle}</b><p>{a.name} · {a.email} · {a.phone}</p><small>Experience: {a.experience} · <a href={a.resume} target="_blank" rel="noreferrer">View resume</a></small></div><button className="delete" onClick={() => deleteApplication(a.id)}>Delete</button></div>) : <p>You have not applied for any jobs yet.</p>}
            {(myJobs.length > 0 || myApplications.length > 0) && <button className="light clear" onClick={() => { if (confirm("Delete all your posted jobs and applications?")) { setPostedJobs(old => old.filter(j => j.userEmail !== user.email)); setApplications(old => old.filter(a => a.userEmail !== user.email)); notify("Your history has been cleared."); } }}>Clear my history</button>}
          </>}
        </section>

        <section className="contact"><div className="container contact-inner"><div><span className="eyebrow">WE'RE HERE TO HELP</span><h2>Questions? Let's talk.</h2><p>Need help using JobPoint? Reach out to our demo support team.</p></div><div><a href="mailto:support@jobpoint.example">✉ support@jobpoint.example</a><a href="tel:+919876543210">☎ +91 98765 43210</a></div></div></section>
      </main>
      <footer><div className="container footer"><b>💼 JobPoint</b><span>A student-built job portal demo.</span><span>© 2026 JobPoint. Built for learning.</span></div></footer>

      {modal && <div className="modal" onMouseDown={e => { if (e.target === e.currentTarget) setModal(""); }}><div className="modal-box"><button className="close" onClick={() => setModal("")}>×</button><span className="eyebrow">{modal === "login" ? "WELCOME BACK" : "GET STARTED"}</span><h2>{modal === "login" ? "Log in to JobPoint" : "Create your account"}</h2>
        {modal === "login" ? <form onSubmit={logIn}><label>Email address<input required type="email" value={login.email} onChange={e => setLogin(f => ({ ...f, email: e.target.value }))}/></label><label>Password<input required type="password" value={login.password} onChange={e => setLogin(f => ({ ...f, password: e.target.value }))}/></label><button className="submit">Log in</button><p>New here? <button type="button" className="inline" onClick={() => setModal("signup")}>Create an account</button></p></form> :
        <form onSubmit={signUp}><label>Full name<input required value={signup.name} onChange={e => setSignup(f => ({ ...f, name: e.target.value }))}/></label><label>Email address<input required type="email" value={signup.email} onChange={e => setSignup(f => ({ ...f, email: e.target.value }))}/></label><label>Password<input required minLength="6" type="password" value={signup.password} onChange={e => setSignup(f => ({ ...f, password: e.target.value }))}/></label><label>Confirm password<input required type="password" value={signup.confirm} onChange={e => setSignup(f => ({ ...f, confirm: e.target.value }))}/></label><button className="submit">Create account</button><p>Already registered? <button type="button" className="inline" onClick={() => setModal("login")}>Log in</button></p></form>}
      </div></div>}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}

export default App;
