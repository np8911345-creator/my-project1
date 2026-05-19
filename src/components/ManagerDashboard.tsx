import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { API_BASE_URL, getAuthHeader } from '../api/config';
import { LeaveRequest, User } from '../api/types';
import { LogOut, CheckCircle, XCircle, Clock, Users, AlertCircle, Settings as SettingsIcon, UserPlus, Save } from 'lucide-react';

type LeaveRequestWithUser = LeaveRequest & {
  user_id: User;
};

interface ManagerSettings {
  min_present_employees: number;
}

export function ManagerDashboard() {
  const { user, signOut } = useAuth();
  const [requests, setRequests] = useState<LeaveRequestWithUser[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [settings, setSettings] = useState<ManagerSettings>({ min_present_employees: 5 });
  const [activeTab, setActiveTab] = useState<'requests' | 'employees' | 'settings'>('requests');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [loading, setLoading] = useState(false);
  
  // Employee form state
  const [empForm, setEmpForm] = useState({
    email: '',
    password: '',
    full_name: '',
    department: '',
    role: 'employee'
  });
  const [formMsg, setFormMsg] = useState({ type: '', text: '' });
  const [settingsMsg, setSettingsMsg] = useState({ type: '', text: '' });
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    loadRequests();
    loadEmployees();
    loadSettings();
  }, [filter, activeTab]);

  const loadRequests = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/leaves`, {
        headers: getAuthHeader()
      });
      if (response.ok) {
        let data = await response.json();
        if (filter !== 'all') {
          data = data.filter((r: LeaveRequest) => r.status === filter);
        }
        setRequests(data);
      }
    } catch (err) {
      console.error('Error loading requests:', err);
    }
  };

  const loadEmployees = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/settings/employees`, {
        headers: getAuthHeader()
      });
      if (response.ok) {
        setEmployees(await response.json());
      }
    } catch (err) {
      console.error('Error loading employees:', err);
    }
  };

  const loadSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/settings`, {
        headers: getAuthHeader()
      });
      if (response.ok) {
        setSettings(await response.json());
      } else {
        const data = await response.json();
        if (data.error === 'Access denied. Managers only.') {
          setSettingsMsg({ type: 'error', text: 'Access denied. Managers only.' });
        }
      }
    } catch (err) {
      console.error('Error loading settings:', err);
    }
  };

  const handleAction = async (requestId: string, action: 'approved' | 'rejected') => {
    if (!user) return;
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/leaves/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify({ status: action })
      });

      if (!response.ok) {
        const data = await response.json();
        alert(data.error || 'Failed to update leave request');
      } else {
        loadRequests();
      }
    } catch (err) {
      console.error('Error updating leave request:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSettingsUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsMsg({ type: '', text: '' });
    setSaveLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/settings`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(settings)
      });
      if (response.ok) {
        setSettingsMsg({ type: 'success', text: 'AI configuration updated successfully' });
      } else {
        const data = await response.json();
        setSettingsMsg({ type: 'error', text: data.error || 'Failed to update settings' });
      }
    } catch (err) {
      console.error('Error updating settings:', err);
      setSettingsMsg({ type: 'error', text: 'Connection error' });
    } finally {
      setSaveLoading(false);
    }
  };

  const handleEmployeeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormMsg({ type: '', text: '' });
    try {
      const response = await fetch(`${API_BASE_URL}/settings/employees`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeader()
        },
        body: JSON.stringify(empForm)
      });
      if (response.ok) {
        setFormMsg({ type: 'success', text: 'Employee account created/updated successfully' });
        setEmpForm({ email: '', password: '', full_name: '', department: '', role: 'employee' });
        loadEmployees();
      } else {
        const data = await response.json();
        setFormMsg({ type: 'error', text: data.error || 'Failed to save employee' });
      }
    } catch (err) {
      setFormMsg({ type: 'error', text: 'Connection error' });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-yellow-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">Welcome, {user?.full_name}</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
          
          <div className="flex gap-8 mt-2">
            <button 
              onClick={() => setActiveTab('requests')}
              className={`pb-4 px-2 font-medium transition ${activeTab === 'requests' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Leave Requests
            </button>
            <button 
              onClick={() => setActiveTab('employees')}
              className={`pb-4 px-2 font-medium transition ${activeTab === 'employees' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              Manage Employees
            </button>
            <button 
              onClick={() => setActiveTab('settings')}
              className={`pb-4 px-2 font-medium transition ${activeTab === 'settings' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
            >
              AI Settings
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'requests' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Leave Requests</h2>
              <div className="flex gap-2">
                {['all', 'pending', 'approved', 'rejected'].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f as any)}
                    className={`px-4 py-2 rounded-lg transition capitalize ${
                      filter === f ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {requests.length === 0 ? (
                <div className="text-center py-12">
                  <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No leave requests found</p>
                </div>
              ) : (
                requests.map((request) => (
                  <div key={request._id} className="border border-gray-200 rounded-lg p-5 hover:border-gray-300 transition">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-3">
                          {getStatusIcon(request.status)}
                          <div>
                            <h3 className="font-semibold text-gray-900">{request.user_id.full_name}</h3>
                            <p className="text-sm text-gray-500">{request.user_id.department} • {request.user_id.email}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                          <div>
                            <p className="text-xs text-gray-500 uppercase">Leave Type</p>
                            <p className="font-medium capitalize flex items-center gap-2">
                              {request.leave_type}
                              {request.leave_type === 'sick' ? 
                                <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded text-[10px] font-bold">MANUAL</span> :
                                <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-[10px] font-bold">AI HANDLED</span>
                              }
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 uppercase">Duration</p>
                            <p className="font-medium">{new Date(request.start_date).toLocaleDateString()} - {new Date(request.end_date).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 uppercase">Days</p>
                            <p className="font-medium">{request.days_count} days</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-500 uppercase">Submitted</p>
                            <p className="font-medium">{new Date(request.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>
                        <div className="mt-4">
                          <p className="text-xs text-gray-500 uppercase">Reason</p>
                          <p className="text-gray-700 mt-1">{request.reason}</p>
                        </div>
                      </div>
                      
                      <div className="flex flex-col gap-2 ml-4">
                        {request.status === 'pending' && request.leave_type === 'sick' && (
                          <>
                            <button
                              onClick={() => handleAction(request._id, 'approved')}
                              disabled={loading}
                              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                            >
                              Approve
                            </button>
                            <button
                              onClick={() => handleAction(request._id, 'rejected')}
                              disabled={loading}
                              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {request.status === 'pending' && request.leave_type !== 'sick' && (
                          <div className="text-xs text-gray-500 italic text-right max-w-[120px]">
                            Awaiting AI auto-approval (Requires {settings.min_present_employees}+ present employees)
                          </div>
                        )}
                        {request.status !== 'pending' && (
                          <div className={`px-4 py-2 rounded-lg border font-medium text-center ${getStatusColor(request.status)}`}>
                            <span className="capitalize">{request.status}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {activeTab === 'employees' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-1">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center gap-2 mb-6">
                  <UserPlus className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-bold text-gray-900">Add/Edit Employee</h2>
                </div>
                
                {formMsg.text && (
                  <div className={`p-3 rounded-lg mb-4 text-sm ${formMsg.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {formMsg.text}
                  </div>
                )}

                <form onSubmit={handleEmployeeSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input 
                      type="text" required value={empForm.full_name} 
                      onChange={e => setEmpForm({...empForm, full_name: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input 
                      type="email" required value={empForm.email} 
                      onChange={e => setEmpForm({...empForm, email: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Password (Leave empty to keep current)</label>
                    <input 
                      type="password" value={empForm.password} 
                      onChange={e => setEmpForm({...empForm, password: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <input 
                      type="text" required value={empForm.department} 
                      onChange={e => setEmpForm({...empForm, department: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                    <select 
                      value={empForm.role} 
                      onChange={e => setEmpForm({...empForm, role: e.target.value})}
                      className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="employee">Employee</option>
                      <option value="manager">Manager</option>
                    </select>
                  </div>
                  <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition">
                    Save Employee
                  </button>
                </form>
              </div>
            </div>

            <div className="md:col-span-2">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-bold text-gray-900">Current Employees</h2>
                </div>
                <table className="w-full text-left">
                  <thead className="bg-gray-50 text-xs font-medium text-gray-500 uppercase">
                    <tr>
                      <th className="px-6 py-3">Name</th>
                      <th className="px-6 py-3">Email</th>
                      <th className="px-6 py-3">Department</th>
                      <th className="px-6 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {employees.map(emp => (
                      <tr key={emp._id} className="text-sm">
                        <td className="px-6 py-4 font-medium text-gray-900">{emp.full_name}</td>
                        <td className="px-6 py-4 text-gray-600">{emp.email}</td>
                        <td className="px-6 py-4 text-gray-600">{emp.department}</td>
                        <td className="px-6 py-4">
                          <button 
                            onClick={() => setEmpForm({ ...emp, password: '', role: emp.role })}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-6">
              <SettingsIcon className="w-5 h-5 text-blue-600" />
              <h2 className="text-xl font-bold text-gray-900">AI Auto-Approval Settings</h2>
            </div>
            
            {settingsMsg.text && (
              <div className={`p-4 rounded-lg mb-6 text-sm flex items-center gap-2 ${settingsMsg.type === 'success' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
                {settingsMsg.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                {settingsMsg.text}
              </div>
            )}
            
            <form onSubmit={handleSettingsUpdate} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Minimum Present Employees Count
                </label>
                <p className="text-sm text-gray-500 mb-4">
                  The AI will only automatically approve leave requests (except Sick Leave) if the number of employees remaining at work will stay above this threshold.
                </p>
                <input 
                  type="number"
                  min="0"
                  value={settings.min_present_employees}
                  onChange={e => setSettings({ ...settings, min_present_employees: parseInt(e.target.value) })}
                  className="w-32 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg font-bold"
                />
              </div>

              <div className="pt-4 border-t">
                <button 
                  type="submit" 
                  disabled={saveLoading}
                  className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saveLoading ? 'Saving...' : 'Save AI Configuration'}
                </button>
              </div>
            </form>

            <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <h4 className="text-sm font-bold text-blue-800 mb-2">How AI Approval Works:</h4>
              <ul className="text-sm text-blue-700 space-y-2 list-disc ml-4">
                <li><strong>Sick Leave:</strong> Always requires manual manager approval.</li>
                <li><strong>Other Leaves:</strong> AI calculates (Total Employees - Employees already on Approved Leave).</li>
                <li>If the result is <strong>greater than</strong> your set minimum, the request is approved instantly.</li>
                <li>Otherwise, it remains pending for manager review or balance changes.</li>
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
