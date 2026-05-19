export interface User {
  _id: string;
  full_name: string;
  email: string;
  role: 'employee' | 'manager';
  department: string;
  created_at: string;
}

export interface LeaveBalance {
  _id: string;
  user_id: string | User;
  sick_leave: number;
  casual_leave: number;
  paid_leave: number;
  year: number;
  created_at: string;
}

export interface LeaveRequest {
  _id: string;
  user_id: string | User;
  leave_type: 'sick' | 'casual' | 'paid';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  days_count: number;
  reviewed_by?: string | User;
  reviewed_at?: string;
  created_at: string;
}

export interface Notification {
  _id: string;
  user_id: string;
  message: string;
  type: string;
  read: boolean;
  created_at: string;
}
