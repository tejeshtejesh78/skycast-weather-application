import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import PermissionGate from '../../components/admin/PermissionGate';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, getDocs, query, where, orderBy, limit, Timestamp, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import type { AdminLog, APILog } from '../../types/admin';
import { format } from 'date-fns';
import { Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useAdmin } from '../../context/AdminContext';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';

const AuditLogs: React.FC = () => {
  const queryClient = useQueryClient();
  const { adminUser } = useAdmin();
  const [activeTab, setActiveTab] = useState<'logins' | 'actions' | 'errors'>('logins');
  const [showClearDialog, setShowClearDialog] = useState(false);

  // Fetch login events
  const { data: loginLogs, isLoading: loginLoading } = useQuery({
    queryKey: ['loginLogs'],
    queryFn: async () => {
      const logsQuery = query(
        collection(db, 'adminLogs'),
        where('action', '==', 'login'),
        orderBy('timestamp', 'desc'),
        limit(100)
      );
      const snapshot = await getDocs(logsQuery);
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as AdminLog));
    },
  });

  // Fetch admin actions
  const { data: actionLogs, isLoading: actionsLoading } = useQuery({
    queryKey: ['actionLogs'],
    queryFn: async () => {
      const logsQuery = query(
        collection(db, 'adminLogs'),
        orderBy('timestamp', 'desc'),
        limit(100)
      );
      const snapshot = await getDocs(logsQuery);
      return snapshot.docs
        .map(doc => ({ ...doc.data(), id: doc.id } as AdminLog))
        .filter(log => log.action !== 'login');
    },
  });

  // Fetch system errors
  const { data: errorLogs, isLoading: errorsLoading } = useQuery({
    queryKey: ['systemErrors'],
    queryFn: async () => {
      // Fetch recent logs and filter for server errors client-side
      const logsQuery = query(
        collection(db, 'apiLogs'),
        orderBy('timestamp', 'desc'),
        limit(200)
      );
      const snapshot = await getDocs(logsQuery);
      const allLogs = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as APILog));
      
      // Filter for server errors (status code >= 500) and take first 100
      return allLogs.filter(log => log.statusCode >= 500).slice(0, 100);
    },
  });

  // Clear old logs mutation
  const clearLogsMutation = useMutation({
    mutationFn: async () => {
      const ninetyDaysAgo = new Date();
      ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
      
      const oldLogsQuery = query(
        collection(db, 'adminLogs'),
        where('timestamp', '<', Timestamp.fromDate(ninetyDaysAgo))
      );
      const snapshot = await getDocs(oldLogsQuery);
      
      const deletePromises = snapshot.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);

      // Log the action
      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'logs_cleared',
        targetResource: 'adminLogs',
        details: { deletedCount: snapshot.size },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });

      return snapshot.size;
    },
    onSuccess: (count) => {
      queryClient.invalidateQueries({ queryKey: ['loginLogs'] });
      queryClient.invalidateQueries({ queryKey: ['actionLogs'] });
      toast.success(`Cleared ${count} old logs`);
      setShowClearDialog(false);
    },
    onError: (error: any) => {
      toast.error(`Failed to clear logs: ${error.message}`);
    },
  });

  const handleExportCSV = () => {
    let data: any[] = [];
    let headers: string[] = [];
    
    if (activeTab === 'logins') {
      data = loginLogs || [];
      headers = ['Timestamp', 'Admin Email', 'IP Address'];
    } else if (activeTab === 'actions') {
      data = actionLogs || [];
      headers = ['Timestamp', 'Admin Email', 'Action', 'Target Resource'];
    } else {
      data = errorLogs || [];
      headers = ['Timestamp', 'Endpoint', 'Status Code', 'Error'];
    }
    
    const csvContent = [
      headers.join(','),
      ...data.map(item => {
        if (activeTab === 'logins') {
          return `${format(item.timestamp.toDate(), 'yyyy-MM-dd HH:mm:ss')},${item.adminEmail},${item.ipAddress}`;
        } else if (activeTab === 'actions') {
          return `${format(item.timestamp.toDate(), 'yyyy-MM-dd HH:mm:ss')},${item.adminEmail},${item.action},${item.targetResource}`;
        } else {
          return `${format(item.timestamp.toDate(), 'yyyy-MM-dd HH:mm:ss')},${item.endpoint},${item.statusCode},${item.error || 'N/A'}`;
        }
      }),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${activeTab}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast.success('Logs exported successfully');
  };

  const loginColumns: ColumnDef<AdminLog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      render: (value) => format(value.toDate(), 'MMM dd, yyyy HH:mm:ss'),
    },
    { key: 'adminEmail', header: 'Admin Email', sortable: true },
    { key: 'ipAddress', header: 'IP Address' },
  ];

  const actionColumns: ColumnDef<AdminLog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      render: (value) => format(value.toDate(), 'MMM dd, yyyy HH:mm:ss'),
    },
    { key: 'adminEmail', header: 'Admin Email', sortable: true },
    { key: 'action', header: 'Action', sortable: true },
    { key: 'targetResource', header: 'Target Resource' },
  ];

  const errorColumns: ColumnDef<APILog>[] = [
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      render: (value) => format(value.toDate(), 'MMM dd, yyyy HH:mm:ss'),
    },
    { key: 'endpoint', header: 'Endpoint', sortable: true },
    {
      key: 'statusCode',
      header: 'Status Code',
      render: (value) => (
        <span className="px-2 py-1 rounded text-xs bg-red-100 text-red-800">
          {value}
        </span>
      ),
    },
    { key: 'error', header: 'Error Message' },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Audit Logs</h2>
          <div className="flex gap-2">
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 border rounded-md hover:bg-accent"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <PermissionGate requiredPermission="delete_logs">
              <button
                onClick={() => setShowClearDialog(true)}
                className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
              >
                <Trash2 className="h-4 w-4" />
                Clear Old Logs
              </button>
            </PermissionGate>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('logins')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'logins'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Login Events
          </button>
          <button
            onClick={() => setActiveTab('actions')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'actions'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Admin Actions
          </button>
          <button
            onClick={() => setActiveTab('errors')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'errors'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            System Errors
          </button>
        </div>

        {/* Tables */}
        {activeTab === 'logins' && (
          <DataTable
            data={loginLogs || []}
            columns={loginColumns}
            searchable
            searchPlaceholder="Search login events..."
            pagination
            loading={loginLoading}
          />
        )}

        {activeTab === 'actions' && (
          <DataTable
            data={actionLogs || []}
            columns={actionColumns}
            searchable
            searchPlaceholder="Search admin actions..."
            pagination
            loading={actionsLoading}
          />
        )}

        {activeTab === 'errors' && (
          <DataTable
            data={errorLogs || []}
            columns={errorColumns}
            searchable
            searchPlaceholder="Search errors..."
            pagination
            loading={errorsLoading}
          />
        )}
      </div>

      {/* Clear Logs Confirmation Dialog */}
      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear Old Logs</DialogTitle>
            <DialogDescription>
              This will permanently delete all logs older than 90 days. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => setShowClearDialog(false)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={() => clearLogsMutation.mutate()}
              disabled={clearLogsMutation.isPending}
              className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
            >
              {clearLogsMutation.isPending ? 'Clearing...' : 'Clear Logs'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AuditLogs;
