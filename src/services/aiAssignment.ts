import { User, UrgencyLevel } from '../types';

// Assign based on explicit role/level
export function selectStaffForComplaint(admins: User[], urgency: UrgencyLevel): User | undefined {
  if (!admins || admins.length === 0) return undefined;

  // Prefer explicit level if available
  const hod = admins.find((admin) => admin.role === 'HOD' || admin.level === 3);
  const coordinator = admins.find((admin) => admin.role === 'COORDINATOR' || admin.level === 2);
  const staff = admins.find((admin) => admin.role === 'STAFF' || admin.level === 1);

  if (urgency === 'CRITICAL' && hod) {
    return hod;
  }
  if (urgency === 'HIGH' && coordinator) {
    return coordinator;
  }
  if ((urgency === 'MEDIUM' || urgency === 'LOW') && staff) {
    return staff;
  }
  // Fallback: HOD > Coordinator > Staff > any
  return hod || coordinator || staff || admins[0];
}