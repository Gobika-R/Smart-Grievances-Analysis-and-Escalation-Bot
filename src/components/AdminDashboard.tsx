import { useState, useEffect } from 'react';
import { LogOut, AlertTriangle, BarChart3, CheckCircle, Clock } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { ComplaintCard } from './ComplaintCard';
import { Complaint, ComplaintStatus } from '../types';
import { subscribeToAdminComplaints } from '../services/firestore';

export function AdminDashboard() {
  const { userData, logout } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [filter, setFilter] = useState<'all' | ComplaintStatus>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userData) return;

    const unsubscribe = subscribeToAdminComplaints(userData.department, (fetchedComplaints) => {
      setComplaints(fetchedComplaints);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [userData]);

  // Only show complaints assigned to this admin
  const assignedComplaints = complaints.filter(
    (c) => c.assignedStaffId === userData?.uid
  );

  // For HOD, only show assigned complaints
  const isHod = userData?.role === 'HOD';
  const hodComplaints = assignedComplaints;


  // Sort by urgency: CRITICAL > HIGH > MEDIUM > LOW, then by createdAt desc
  const urgencyOrder = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
  const sortedComplaints = [...hodComplaints].sort((a, b) => {
    const ua = urgencyOrder[a.urgency] || 0;
    const ub = urgencyOrder[b.urgency] || 0;
    if (ub !== ua) return ub - ua;
    return b.createdAt.getTime() - a.createdAt.getTime();
  });

  // Add urgency filter
  const [urgencyFilter, setUrgencyFilter] = useState<'all' | 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'>('all');
  const urgencyFilteredComplaints =
    urgencyFilter === 'all'
      ? sortedComplaints
      : sortedComplaints.filter((c) => c.urgency === urgencyFilter);

  const filteredComplaints =
    filter === 'all'
      ? urgencyFilteredComplaints
      : urgencyFilteredComplaints.filter((c) => c.status === filter);

  const urgentComplaints = hodComplaints.filter(
    (c) => (c.urgency === 'HIGH' || c.urgency === 'CRITICAL') && c.status !== 'COMPLETED'
  );

  const stats = {
    total: hodComplaints.length,
    notStarted: hodComplaints.filter((c) => c.status === 'NOT_STARTED').length,
    ongoing: hodComplaints.filter((c) => c.status === 'ONGOING').length,
    completed: hodComplaints.filter((c) => c.status === 'COMPLETED').length,
  // removed escalated
    urgent: urgentComplaints.length
  };

  const feedbackStats = {
    total: complaints.filter((c) => c.feedback).length,
    avgRating:
      complaints.filter((c) => c.feedbackRating).length > 0
        ? (
            complaints.reduce((sum, c) => sum + (c.feedbackRating || 0), 0) /
            complaints.filter((c) => c.feedbackRating).length
          ).toFixed(1)
        : '0',
    refiles: complaints.filter((c) => c.isRefiled).length
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
      <nav className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-10">
  <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-sm text-gray-600">
              {userData?.name} | {userData?.department}
            </p>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
        
      </nav>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Total</p>
              <BarChart3 className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Not Started</p>
              <Clock className="w-5 h-5 text-gray-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.notStarted}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Ongoing</p>
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-blue-600">{stats.ongoing}</p>
          </div>

          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-600">Completed</p>
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-green-600">{stats.completed}</p>
          </div>



          <div className="bg-white rounded-xl shadow-md p-4 border border-red-200 bg-red-50">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-red-700 font-medium">Urgent</p>
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-2xl font-bold text-red-600">{stats.urgent}</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 mb-8">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Feedback Summary</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-sm text-gray-600">Total Feedback</p>
              <p className="text-2xl font-bold text-gray-900">{feedbackStats.total}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Average Rating</p>
              <p className="text-2xl font-bold text-yellow-600">{feedbackStats.avgRating}/5</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Refiled Complaints</p>
              <p className="text-2xl font-bold text-red-600">{feedbackStats.refiles}</p>
            </div>
          </div>
        </div>

        {urgentComplaints.length > 0 && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <h3 className="font-semibold text-red-900">Urgent Complaints Requiring Attention</h3>
            </div>
            <p className="text-sm text-red-700">
              You have {urgentComplaints.length} urgent complaint(s) that need immediate attention.
            </p>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-6">
          <select
            value={urgencyFilter}
            onChange={e => setUrgencyFilter(e.target.value as any)}
            className="px-4 py-2 rounded-lg font-medium transition-colors border border-gray-200 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
            style={{ minWidth: 140, maxWidth: 180 }}
          >
            <option value="all">All Urgencies</option>
            <option value="CRITICAL">Critical</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
            <option value="LOW">Low</option>
          </select>
        </div>
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            All ({stats.total})
          </button>
          <button
            onClick={() => setFilter('NOT_STARTED')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'NOT_STARTED'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Not Started ({stats.notStarted})
          </button>
          <button
            onClick={() => setFilter('ONGOING')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'ONGOING'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Ongoing ({stats.ongoing})
          </button>
          <button
            onClick={() => setFilter('COMPLETED')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === 'COMPLETED'
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-200'
            }`}
          >
            Completed ({stats.completed})
          </button>

        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <p className="text-gray-600">Loading complaints...</p>
            </div>
          ) : filteredComplaints.length === 0 ? (
            <div className="bg-white rounded-xl shadow-md p-8 text-center">
              <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600">
                {filter === 'all'
                  ? 'No complaints yet in your department.'
                  : `No ${filter.toLowerCase().replace('_', ' ')} complaints.`}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredComplaints.map((complaint) => (
                <ComplaintCard key={complaint.id} complaint={complaint} userRole="ADMIN" />
              ))}
            </div>
          )}
        </div>
      </div>
    
  );
}
