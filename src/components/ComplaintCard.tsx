import { useState } from 'react';
import { Clock, AlertCircle, CheckCircle, ArrowUpCircle, User, Star, Trash2 } from 'lucide-react';
import { Complaint, ComplaintStatus } from '../types';
import { updateComplaintStatus, addComplaintFeedback, assignComplaint, getStaffByDepartment, refileComplaint, deleteComplaint } from '../services/firestore';
import { User as UserType } from '../types';

interface ComplaintCardProps {
  complaint: Complaint;
  userRole: 'STUDENT' | 'ADMIN' | 'STAFF';
}

const statusColors: Record<ComplaintStatus, string> = {
  NOT_STARTED: 'bg-gray-100 text-gray-700',
  ONGOING: 'bg-blue-100 text-blue-700',
  COMPLETED: 'bg-green-100 text-green-700'
};

const urgencyColors = {
  LOW: 'bg-green-100 text-green-700',
  MEDIUM: 'bg-yellow-100 text-yellow-700',
  HIGH: 'bg-orange-100 text-orange-700',
  CRITICAL: 'bg-red-100 text-red-700'
};

export function ComplaintCard({ complaint, userRole }: ComplaintCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showRefile, setShowRefile] = useState(false);
  const [showReassign, setShowReassign] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState(5);
  const [refileDescription, setRefileDescription] = useState('');
  const [admins, setAdmins] = useState<UserType[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState('');
  const [loading, setLoading] = useState(false);

  const handleStatusChange = async (newStatus: ComplaintStatus) => {
    setLoading(true);
    try {
      await updateComplaintStatus(complaint.id, newStatus);
    } catch (error) {
      console.error('Status update error:', error);
      alert('Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async () => {
    if (!feedback.trim()) return;
    setLoading(true);
    try {
      await addComplaintFeedback(complaint.id, feedback, rating);
      setShowFeedback(false);
      setFeedback('');
      setRating(5);
    } catch (error) {
      console.error('Feedback error:', error);
      alert('Failed to submit feedback');
    } finally {
      setLoading(false);
    }
  };

  const handleRefile = async () => {
    if (!refileDescription.trim()) return;
    setLoading(true);
    try {
      await refileComplaint(complaint, refileDescription);
      setShowRefile(false);
      setRefileDescription('');
      alert('Complaint refiled successfully!');
    } catch (error) {
      console.error('Refile error:', error);
      alert('Failed to refile complaint');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadAdmins = async () => {
    setShowReassign(true);
    if (admins.length === 0) {
      try {
        const fetchedAdmins = await getStaffByDepartment(complaint.department);
        setAdmins(fetchedAdmins);
      } catch (error) {
        console.error('Load admins error:', error);
      }
    }
  };

  const handleReassign = async () => {
    if (!selectedAdmin) return;
    setLoading(true);
    try {
      const admin = admins.find((a) => a.uid === selectedAdmin);
      if (admin) {
        await assignComplaint(complaint.id, admin.uid, admin.name, admin.email);
        setShowReassign(false);
        alert('Complaint reassigned successfully!');
      }
    } catch (error) {
      console.error('Reassign error:', error);
      alert('Failed to reassign complaint');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this complaint? This action cannot be undone.')) {
      return;
    }
    setLoading(true);
    try {
      await deleteComplaint(complaint.id);
      alert('Complaint deleted successfully!');
    } catch (error) {
      console.error('Delete error:', error);
      alert('Failed to delete complaint');
    } finally {
      setLoading(false);
    }
  };

  return (
  <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6 m-3 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 mb-1">{complaint.title}</h3>
          <div className="flex flex-wrap gap-2 mb-2">
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[complaint.status]}`}>
              {complaint.status.replace('_', ' ')}
            </span>
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${urgencyColors[complaint.urgency]}`}>
              {complaint.urgency}
            </span>
            <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
              {complaint.category}
            </span>
          </div>
        </div>
        {complaint.urgency === 'CRITICAL' && (
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
        )}
      </div>

      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{complaint.description}</p>

      <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {complaint.createdAt.toLocaleDateString()}
        </div>
        {complaint.assignedStaffName && (
          <div className="flex items-center gap-1">
            <User className="w-4 h-4" />
            {complaint.assignedStaffName}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors"
        >
          {showDetails ? 'Hide Details' : 'View Details'}
        </button>

        {userRole === 'ADMIN' && (
          <>
            {complaint.status !== 'COMPLETED' && (
              <select
                value={complaint.status}
                onChange={e => handleStatusChange(e.target.value as ComplaintStatus)}
                disabled={loading}
                className="px-3 py-1.5 bg-green-50 text-green-600 rounded-lg text-sm font-medium hover:bg-green-100 transition-colors disabled:opacity-50"
              >
                {complaint.status === 'NOT_STARTED' && <option value="ONGOING">Start</option>}
                <option value="COMPLETED">Complete</option>
              </select>
            )}
          </>
        )}

        {userRole === 'STUDENT' && (
          <>
            {complaint.status === 'COMPLETED' && !complaint.feedback && (
              <button
                onClick={() => setShowFeedback(!showFeedback)}
                className="px-3 py-1.5 bg-yellow-50 text-yellow-600 rounded-lg text-sm font-medium hover:bg-yellow-100 transition-colors flex items-center gap-1"
              >
                <Star className="w-4 h-4" />
                Feedback
              </button>
            )}
            {complaint.status === 'COMPLETED' && complaint.feedback && !complaint.isRefiled && (
              <button
                onClick={() => setShowRefile(!showRefile)}
                className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
              >
                Refile
              </button>
            )}
            <button
              onClick={handleLoadAdmins}
              className="px-3 py-1.5 bg-cyan-50 text-cyan-600 rounded-lg text-sm font-medium hover:bg-cyan-100 transition-colors"
            >
              Reassign
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-3 py-1.5 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-1 disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </>
        )}
      </div>

      {showDetails && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm">
          <div>
            <span className="font-medium text-gray-700">Full Description:</span>
            <p className="text-gray-600 mt-1">{complaint.description}</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">AI Response:</span>
            <p className="text-gray-600 mt-1">{complaint.aiResponse}</p>
          </div>
          {userRole === 'ADMIN' && (
            <>
              <div>
                <span className="font-medium text-gray-700">Student:</span>
                <p className="text-gray-600">{complaint.studentName} ({complaint.studentEmail})</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Department:</span>
                <p className="text-gray-600">{complaint.studentDepartment}</p>
              </div>
              <div>
                <span className="font-medium text-gray-700">Sentiment:</span>
                <p className="text-gray-600">{complaint.sentiment}</p>
              </div>
            </>
          )}
          {complaint.feedback && (
            <div>
              <span className="font-medium text-gray-700">Feedback ({complaint.feedbackRating}/5):</span>
              <p className="text-gray-600 mt-1">{complaint.feedback}</p>
            </div>
          )}
        </div>
      )}

      {showFeedback && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Rating (1-5)
            </label>
            <input
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Feedback
            </label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Share your experience..."
            />
          </div>
          <button
            onClick={handleFeedbackSubmit}
            disabled={loading || !feedback.trim()}
            className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            Submit Feedback
          </button>
        </div>
      )}

      {showRefile && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Additional Details for Refiling
            </label>
            <textarea
              value={refileDescription}
              onChange={(e) => setRefileDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="What additional issues would you like to report?"
            />
          </div>
          <button
            onClick={handleRefile}
            disabled={loading || !refileDescription.trim()}
            className="w-full bg-red-600 text-white py-2 rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
          >
            Refile Complaint
          </button>
        </div>
      )}

      {showReassign && (
        <div className="mt-4 pt-4 border-t border-gray-200 space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Staff Member
            </label>
            <select
              value={selectedAdmin}
              onChange={(e) => setSelectedAdmin(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Choose staff...</option>
              {admins.map((admin) => (
                <option key={admin.uid} value={admin.uid}>
                  {admin.name} - {admin.email}
                </option>
              ))}
            </select>
          </div>
          <button
            onClick={handleReassign}
            disabled={loading || !selectedAdmin}
            className="w-full bg-cyan-600 text-white py-2 rounded-lg font-medium hover:bg-cyan-700 transition-colors disabled:opacity-50"
          >
            Reassign Complaint
          </button>
        </div>
      )}
    </div>
  );
}
