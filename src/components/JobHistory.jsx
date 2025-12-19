// File: src/components/JobHistory.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";

const JobHistory = ({ userEmail }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userEmail) return;

    const fetchJobs = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/jobs/history?email=${userEmail}`);
        setJobs(res.data.jobs || []);
      } catch (err) {
        console.error("Error fetching jobs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, [userEmail]);

  return (
    <div className="bg-[#1a1a1a] text-white p-6 rounded-lg border border-borderGray">
      <h2 className="text-2xl font-bold mb-4">Your Build History</h2>

      {loading ? (
        <p className="text-mutedText">Loading...</p>
      ) : jobs.length === 0 ? (
        <p className="text-mutedText">No builds yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-borderGray">
                <th className="py-2">Job ID</th>
                <th>Status</th>
                <th>Output</th>
                <th>Error</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, idx) => (
                <tr key={idx} className="border-b border-borderGray">
                  <td className="py-2">{job.job_id}</td>
                  <td className={`text-${job.status === "success" ? "green" : "red"}-500`}>{job.status}</td>
                  <td>
                    {job.output_url ? (
                      <a href={job.output_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                        Download
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                  <td className="text-mutedText">{job.error || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default JobHistory;
