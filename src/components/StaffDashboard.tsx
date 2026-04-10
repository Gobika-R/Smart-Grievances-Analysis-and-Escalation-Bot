import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { ComplaintCard } from './ComplaintCard';
import { Complaint, ComplaintStatus } from '../types';
import { subscribeToStaffComplaints } from '../services/staffComplaints';

export function StaffDashboard() {
  const { userData, logout } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<'all' | ComplaintStatus>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData) return;
    const unsubscribe = subscribeToStaffComplaints(userData.uid, (fetchedComplaints) => {
      setComplaints(fetchedComplaints);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [userData]);

  const filteredComplaints =
    filter === 'all' ? complaints : complaints.filter((c) => c.status === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50 flex items-center justify-center p-4">
      <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8 w-full max-w-2xl border border-gray-200">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">My Assigned Complaints</h2>
          <button onClick={logout} className="text-sm text-blue-600 hover:underline">Logout</button>
        </div>
        <div className="flex gap-2 mb-4">
          <button onClick={() => setFilter('all')} className={`px-3 py-1 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>All</button>
          <button onClick={() => setFilter('NOT_STARTED')} className={`px-3 py-1 rounded ${filter === 'NOT_STARTED' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>Not Started</button>
          <button onClick={() => setFilter('ONGOING')} className={`px-3 py-1 rounded ${filter === 'ONGOING' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>Ongoing</button>
          <button onClick={() => setFilter('COMPLETED')} className={`px-3 py-1 rounded ${filter === 'COMPLETED' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>Completed</button>
          <button onClick={() => setFilter('ESCALATED')} className={`px-3 py-1 rounded ${filter === 'ESCALATED' ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-200'}`}>Escalated</button>
        </div>
        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <p className="text-gray-600">Loading complaints...</p>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <p className="text-gray-600">No complaints assigned to you.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} userRole="STAFF" />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
