import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { UploadCloud, LogOut, User, FileText } from "lucide-react";

const Dashboard = () => {
  const [file, setFile] = useState(null);
  const [buildMode, setBuildMode] = useState("simulator");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [email, setEmail] = useState("");
  const [activeTab, setActiveTab] = useState("builds");
  const [logJobId, setLogJobId] = useState(null);
  const [liveLog, setLiveLog] = useState("");

  const wsRef = useRef(null);

  // Authentication + fetch job history
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setEmail(decoded.email);
        fetchJobs(decoded.email);
      } catch (err) {
        console.error("Invalid token", err);
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    } else {
      window.location.href = "/login";
    }
  }, []);

  const fetchJobs = async (userEmail) => {
    try {
      const res = await axios.get(
        `https://macbridge-backend.onrender.com/jobs/history?email=${userEmail}`
      );
      setJobs(res.data.jobs || []);
    } catch (err) {
      console.error("Failed to fetch jobs:", err);
    }
  };

  // WebSocket for live logs
  useEffect(() => {
    if (!logJobId) return;

    if (wsRef.current) wsRef.current.close();

    const ws = new WebSocket(
      process.env.NODE_ENV === "development"
        ? "ws://localhost:3100"
        : "wss://your-production-websocket-url"
    );
    wsRef.current = ws;

    ws.onopen = () => {
      console.log("WebSocket connected");
      ws.send(JSON.stringify({ type: "subscribe", jobId: logJobId }));
      setLiveLog("Waiting for logs...\n");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.jobId === logJobId && data.log) {
          setLiveLog((prev) => prev + data.log + "\n");
        }
      } catch {
        setLiveLog((prev) => prev + event.data + "\n");
      }
    };

    ws.onerror = (err) => console.error("WebSocket error:", err);
    ws.onclose = () => console.log("WebSocket disconnected");

    return () => ws.close();
  }, [logJobId]);

  const handleFileChange = (e) => setFile(e.target.files[0]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file || !email) return setMessage("Please select a file.");

    const formData = new FormData();
    formData.append("job", file);
    formData.append("build_mode", buildMode);
    formData.append("email", email);

    try {
      setLoading(true);
      setMessage("");
      const response = await axios.post(
        "https://macbridge-backend.onrender.com/jobs/upload",
        formData
      );
      setMessage(`Job submitted! ID: ${response.data.job_id}`);
      fetchJobs(email);

      // Switch to Logs tab automatically
      setActiveTab("logs");
      setLogJobId(response.data.job_id);
      setLiveLog("Waiting for logs to start...\n");
    } catch {
      setMessage("Upload failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <div className="flex h-screen bg-background text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-[#111] border-r border-borderGray p-6 flex flex-col justify-between">
        <div>
          <h2 className="text-xl font-bold mb-8">MacBridge</h2>
          <nav className="space-y-4">
            <button
              onClick={() => setActiveTab("builds")}
              className={`flex items-center w-full text-left px-3 py-2 rounded ${
                activeTab === "builds"
                  ? "bg-primary text-white"
                  : "hover:bg-[#222] text-mutedText"
              }`}
            >
              <UploadCloud className="w-5 h-5 mr-3" />
              Builds
            </button>
            <button
              onClick={() => setActiveTab("logs")}
              className={`flex items-center w-full text-left px-3 py-2 rounded ${
                activeTab === "logs"
                  ? "bg-primary text-white"
                  : "hover:bg-[#222] text-mutedText"
              }`}
            >
              <FileText className="w-5 h-5 mr-3" />
              Logs
            </button>
            <button
              onClick={() => setActiveTab("account")}
              className={`flex items-center w-full text-left px-3 py-2 rounded ${
                activeTab === "account"
                  ? "bg-primary text-white"
                  : "hover:bg-[#222] text-mutedText"
              }`}
            >
              <User className="w-5 h-5 mr-3" />
              Account
            </button>
          </nav>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
        >
          <LogOut className="w-5 h-5 mr-2" />
          Logout
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-10 overflow-y-auto">
        {activeTab === "builds" && (
          <>
            <h1 className="text-3xl font-bold mb-6">Upload iOS Build</h1>

            <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
              <div>
                <label className="block mb-2">Select ZIP File</label>
                <input
                  type="file"
                  accept=".zip"
                  onChange={handleFileChange}
                  className="bg-[#1a1a1a] border border-borderGray p-3 rounded w-full"
                />
              </div>

              <div>
                <label className="block mb-2">Build Mode</label>
                <select
                  value={buildMode}
                  onChange={(e) => setBuildMode(e.target.value)}
                  className="bg-[#1a1a1a] border border-borderGray p-3 rounded w-full text-white"
                >
                  <option value="simulator">Simulator</option>
                  <option value="release">Release</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="bg-primary hover:bg-purple-700 transition text-white px-6 py-3 rounded-lg"
              >
                {loading ? "Uploading..." : "Upload & Build"}
              </button>

              {message && <p className="mt-4 text-mutedText">{message}</p>}
            </form>

            {/* Job History */}
            <section className="mt-12">
              <h2 className="text-2xl font-semibold mb-4">Recent Builds</h2>
              {jobs.length === 0 ? (
                <p className="text-mutedText">No builds yet.</p>
              ) : (
                <div className="space-y-4">
                  {jobs.map((job) => (
                    <div
                      key={job.job_id}
                      className="bg-[#1a1a1a] p-4 rounded border border-borderGray"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className="text-white font-semibold">{job.job_id}</p>
                          <p className="text-sm text-mutedText">
                            Mode: {job.build_mode}
                          </p>
                          <p className="text-sm text-mutedText">Status: {job.status}</p>
                          {job.error && (
                            <p className="text-sm text-red-500">Error: {job.error}</p>
                          )}
                        </div>
                        {job.output_url && (
                          <a
                            href={job.output_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="bg-primary px-4 py-2 rounded text-white text-sm hover:bg-purple-700 transition"
                          >
                            Download
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {activeTab === "logs" && (
          <>
            <h1 className="text-3xl font-bold mb-6">
              Live Logs {logJobId ? `- Job: ${logJobId}` : ""}
            </h1>
            <div className="bg-black p-4 rounded border border-borderGray max-h-[400px] overflow-y-auto font-mono text-green-400 text-sm whitespace-pre-wrap">
              {liveLog || "Select a job to view logs..."}
            </div>
          </>
        )}

        {activeTab === "account" && (
          <div className="bg-[#1a1a1a] p-6 rounded border border-borderGray max-w-lg">
            <h2 className="text-xl font-semibold mb-4">Account Details</h2>
            <p className="text-mutedText mb-2">
              <strong>Email:</strong>{" "}
              <span className="text-white">{email}</span>
            </p>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;



// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { jwtDecode } from "jwt-decode";
// import { UploadCloud, LogOut, User } from "lucide-react";

// const Dashboard = () => {
//   const [file, setFile] = useState(null);
//   const [buildMode, setBuildMode] = useState("simulator");
//   const [message, setMessage] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [jobs, setJobs] = useState([]);
//   const [email, setEmail] = useState("");
//   const [activeTab, setActiveTab] = useState("builds");
//   const [logJobId, setLogJobId] = useState(null);
//   const [logs, setLogs] = useState("");
//   const [liveLog, setLiveLog] = useState("");

//   useEffect(() => {
//     const token = localStorage.getItem("token");
//     if (token) {
//       try {
//         const decoded = jwtDecode(token);
//         setEmail(decoded.email);
//         fetchJobs(decoded.email);
//       } catch (err) {
//         console.error("Invalid token", err);
//         localStorage.removeItem("token");
//         window.location.href = "/login";
//       }
//     } else {
//       window.location.href = "/login";
//     }
//   }, []);

//   useEffect(() => {
//     const ws = new WebSocket(
//       process.env.NODE_ENV === "development"
//         ? "ws://localhost:3000"
//         : "wss://your-production-websocket-url"
//     );
//     ws.onmessage = (event) => {
//       setLiveLog((prev) => prev + event.data + "\n");
//     };
//     return () => ws.close();
//   }, []);

//   const fetchJobs = async (userEmail) => {
//     try {
//       const res = await axios.get(
//         `https://macbridge-backend.onrender.com/jobs/history?email=${userEmail}`
//       );
//       setJobs(res.data.jobs || []);
//     } catch (err) {
//       console.error("Failed to fetch jobs:", err);
//     }
//   };

//   const handleFileChange = (e) => setFile(e.target.files[0]);

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!file || !email) return setMessage("Please select a file.");
//     const formData = new FormData();
//     formData.append("job", file);
//     formData.append("build_mode", buildMode);
//     formData.append("email", email);

//     try {
//       setLoading(true);
//       setMessage("");
//       const response = await axios.post(
//         "https://macbridge-backend.onrender.com/jobs/upload",
//         formData
//       );
//       setMessage(`Job submitted! ID: ${response.data.job_id}`);
//       fetchJobs(email);
//     } catch (err) {
//       setMessage("Upload failed. Try again.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const fetchLogs = async (jobId) => {
//     setLogJobId(jobId);
//     setLogs(
//       `🔧 Starting build...\n📦 Unzipping...\n📡 Running flutter pub get...\n🚀 Building...\n✅ Done`
//     );
//   };

//   const handleLogout = () => {
//     localStorage.removeItem("token");
//     window.location.href = "/login";
//   };

//   return (
//     <div className="flex h-screen bg-background text-white">
//       {/* Sidebar */}
//       <aside className="w-64 bg-[#111] border-r border-borderGray p-6 flex flex-col justify-between">
//         <div>
//           <h2 className="text-xl font-bold mb-8">MacBridge</h2>
//           <nav className="space-y-4">
//             <button
//               onClick={() => setActiveTab("builds")}
//               className={`flex items-center w-full text-left px-3 py-2 rounded ${
//                 activeTab === "builds"
//                   ? "bg-primary text-white"
//                   : "hover:bg-[#222] text-mutedText"
//               }`}
//             >
//               <UploadCloud className="w-5 h-5 mr-3" />
//               Builds
//             </button>
//             <button
//               onClick={() => setActiveTab("account")}
//               className={`flex items-center w-full text-left px-3 py-2 rounded ${
//                 activeTab === "account"
//                   ? "bg-primary text-white"
//                   : "hover:bg-[#222] text-mutedText"
//               }`}
//             >
//               <User className="w-5 h-5 mr-3" />
//               Account
//             </button>
//           </nav>
//         </div>
//         <button
//           onClick={handleLogout}
//           className="flex items-center px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded"
//         >
//           <LogOut className="w-5 h-5 mr-2" />
//           Logout
//         </button>
//       </aside>

//       {/* Main content */}
//       <main className="flex-1 p-10 overflow-y-auto">
//         {activeTab === "builds" && (
//           <>
//             <h1 className="text-3xl font-bold mb-6">Upload iOS Build</h1>

//             <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
//               <div>
//                 <label className="block mb-2">Select ZIP File</label>
//                 <input
//                   type="file"
//                   accept=".zip"
//                   onChange={handleFileChange}
//                   className="bg-[#1a1a1a] border border-borderGray p-3 rounded w-full"
//                 />
//               </div>

//               <div>
//                 <label className="block mb-2">Build Mode</label>
//                 <select
//                   value={buildMode}
//                   onChange={(e) => setBuildMode(e.target.value)}
//                   className="bg-[#1a1a1a] border border-borderGray p-3 rounded w-full text-white"
//                 >
//                   <option value="simulator">Simulator</option>
//                   <option value="release">Release</option>
//                 </select>
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className="bg-primary hover:bg-purple-700 transition text-white px-6 py-3 rounded-lg"
//               >
//                 {loading ? "Uploading..." : "Upload & Build"}
//               </button>

//               {message && (
//                 <p className="mt-4 text-mutedText">{message}</p>
//               )}

//               {liveLog && (
//                 <div className="mt-8 bg-black p-4 rounded border border-borderGray max-h-72 overflow-y-scroll font-mono text-green-400 text-sm">
//                   <pre>{liveLog}</pre>
//                 </div>
//               )}
//             </form>

//             {/* Job History */}
//             <section className="mt-12">
//               <h2 className="text-2xl font-semibold mb-4">Recent Builds</h2>
//               {jobs.length === 0 ? (
//                 <p className="text-mutedText">No builds yet.</p>
//               ) : (
//                 <div className="space-y-4">
//                   {jobs.map((job) => (
//                     <div
//                       key={job.job_id}
//                       className="bg-[#1a1a1a] p-4 rounded border border-borderGray"
//                     >
//                       <div className="flex justify-between items-center">
//                         <div>
//                           <p className="text-white font-semibold">{job.job_id}</p>
//                           <p className="text-sm text-mutedText">Mode: {job.build_mode}</p>
//                           <p className="text-sm text-mutedText">Status: {job.status}</p>
//                           {job.error && (
//                             <p className="text-sm text-red-500">Error: {job.error}</p>
//                           )}
//                         </div>
//                         <div className="flex gap-3">
//                           {job.output_url && (
//                             <a
//                               href={job.output_url}
//                               target="_blank"
//                               rel="noopener noreferrer"
//                               className="bg-primary px-4 py-2 rounded text-white text-sm hover:bg-purple-700 transition"
//                             >
//                               Download
//                             </a>
//                           )}
//                           <button
//                             onClick={() => fetchLogs(job.job_id)}
//                             className="bg-[#333] border border-borderGray px-4 py-2 rounded text-white text-sm hover:bg-[#444] transition"
//                           >
//                             View Logs
//                           </button>
//                         </div>
//                       </div>

//                       {/* Logs Viewer */}
//                       {logJobId === job.job_id && (
//                         <div className="mt-4 bg-black border border-borderGray rounded p-4 max-h-60 overflow-y-auto text-green-400 font-mono text-sm">
//                           <pre>{logs}</pre>
//                         </div>
//                       )}
//                     </div>
//                   ))}
//                 </div>
//               )}
//             </section>
//           </>
//         )}

//         {activeTab === "account" && (
//           <div className="bg-[#1a1a1a] p-6 rounded border border-borderGray max-w-lg">
//             <h2 className="text-xl font-semibold mb-4">Account Details</h2>
//             <p className="text-mutedText mb-2">
//               <strong>Email:</strong> <span className="text-white">{email}</span>
//             </p>
//           </div>
//         )}
//       </main>
//     </div>
//   );
// };

// export default Dashboard;
