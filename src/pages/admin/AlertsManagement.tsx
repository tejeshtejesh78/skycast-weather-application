import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import PermissionGate from '../../components/admin/PermissionGate';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import type { Alert } from '../../types/admin';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { useAdmin } from '../../context/AdminContext';
import { format } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';

const AlertsManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const { adminUser } = useAdmin();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAlert, setEditingAlert] = useState<Alert | null>(null);
  const [deletingAlert, setDeletingAlert] = useState<Alert | null>(null);
  const [alertForm, setAlertForm] = useState({
    title: '',
    message: '',
    severity: 'info' as 'info' | 'warning' | 'critical',
    scheduledFor: '',
    expiresAt: '',
  });

  const { data: alerts, isLoading } = useQuery({
    queryKey: ['alerts'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'alerts'));
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Alert));
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: typeof alertForm) => {
      await addDoc(collection(db, 'alerts'), {
        title: data.title,
        message: data.message,
        severity: data.severity,
        isActive: true,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        createdBy: adminUser?.uid,
        scheduledFor: data.scheduledFor ? Timestamp.fromDate(new Date(data.scheduledFor)) : null,
        expiresAt: data.expiresAt ? Timestamp.fromDate(new Date(data.expiresAt)) : null,
        targetUsers: 'all',
      });

      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'alert_created',
        targetResource: `alert:new`,
        details: { title: data.title },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      toast.success('Alert created successfully');
      setIsCreateOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Failed to create alert: ${error.message}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string; form: typeof alertForm }) => {
      const alertRef = doc(db, 'alerts', data.id);
      await updateDoc(alertRef, {
        title: data.form.title,
        message: data.form.message,
        severity: data.form.severity,
        updatedAt: Timestamp.now(),
        scheduledFor: data.form.scheduledFor ? Timestamp.fromDate(new Date(data.form.scheduledFor)) : null,
        expiresAt: data.form.expiresAt ? Timestamp.fromDate(new Date(data.form.expiresAt)) : null,
      });

      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'alert_updated',
        targetResource: `alert:${data.id}`,
        details: { title: data.form.title },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      toast.success('Alert updated successfully');
      setEditingAlert(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(`Failed to update alert: ${error.message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await deleteDoc(doc(db, 'alerts', id));

      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'alert_deleted',
        targetResource: `alert:${id}`,
        details: {},
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] });
      toast.success('Alert deleted successfully');
      setDeletingAlert(null);
    },
    onError: (error: any) => {
      toast.error(`Failed to delete alert: ${error.message}`);
    },
  });

  const resetForm = () => {
    setAlertForm({
      title: '',
      message: '',
      severity: 'info',
      scheduledFor: '',
      expiresAt: '',
    });
  };

  const handleCreate = () => {
    setIsCreateOpen(true);
    resetForm();
  };

  const handleEdit = (alert: Alert) => {
    setEditingAlert(alert);
    setAlertForm({
      title: alert.title,
      message: alert.message,
      severity: alert.severity,
      scheduledFor: alert.scheduledFor ? format(alert.scheduledFor.toDate(), "yyyy-MM-dd'T'HH:mm") : '',
      expiresAt: alert.expiresAt ? format(alert.expiresAt.toDate(), "yyyy-MM-dd'T'HH:mm") : '',
    });
  };

  const handleSave = () => {
    if (editingAlert) {
      updateMutation.mutate({ id: editingAlert.id, form: alertForm });
    } else {
      createMutation.mutate(alertForm);
    }
  };

  const columns: ColumnDef<Alert>[] = [
    { key: 'title', header: 'Title', sortable: true },
    {
      key: 'message',
      header: 'Message',
      render: (value) => (
        <span className="line-clamp-2">{value}</span>
      ),
    },
    {
      key: 'severity',
      header: 'Severity',
      render: (value) => {
        const colors = {
          info: 'bg-blue-100 text-blue-800',
          warning: 'bg-yellow-100 text-yellow-800',
          critical: 'bg-red-100 text-red-800',
        };
        return (
          <span className={`px-2 py-1 rounded text-xs ${colors[value as keyof typeof colors]}`}>
            {value}
          </span>
        );
      },
    },
    {
      key: 'isActive',
      header: 'Status',
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs ${value ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
          {value ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'scheduledFor',
      header: 'Scheduled',
      render: (value) => value ? format(value.toDate(), 'MMM dd, yyyy HH:mm') : 'Now',
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold">Alerts & Notifications</h2>
          <PermissionGate requiredPermission="edit_alerts">
            <button
              onClick={handleCreate}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Create Alert
            </button>
          </PermissionGate>
        </div>

        <DataTable
          data={alerts || []}
          columns={columns}
          searchable
          searchPlaceholder="Search alerts..."
          pagination
          loading={isLoading}
          actions={(row) => (
            <PermissionGate requiredPermission="edit_alerts">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(row)}
                  className="p-1 hover:bg-accent rounded"
                  title="Edit Alert"
                >
                  <Edit className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setDeletingAlert(row)}
                  className="p-1 hover:bg-accent rounded text-destructive"
                  title="Delete Alert"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </PermissionGate>
          )}
        />
      </div>

      {/* Create/Edit Alert Dialog */}
      <Dialog open={isCreateOpen || !!editingAlert} onOpenChange={() => { setIsCreateOpen(false); setEditingAlert(null); }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingAlert ? 'Edit Alert' : 'Create Alert'}</DialogTitle>
            <DialogDescription>
              {editingAlert ? 'Update alert information' : 'Create a new alert for users'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Title</label>
              <input
                type="text"
                value={alertForm.title}
                onChange={(e) => setAlertForm({ ...alertForm, title: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                placeholder="Alert title"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Message</label>
              <textarea
                value={alertForm.message}
                onChange={(e) => setAlertForm({ ...alertForm, message: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
                rows={4}
                placeholder="Alert message"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Severity</label>
              <select
                value={alertForm.severity}
                onChange={(e) => setAlertForm({ ...alertForm, severity: e.target.value as any })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              >
                <option value="info">Info</option>
                <option value="warning">Warning</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Schedule For (Optional)</label>
                <input
                  type="datetime-local"
                  value={alertForm.scheduledFor}
                  onChange={(e) => setAlertForm({ ...alertForm, scheduledFor: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Expires At (Optional)</label>
                <input
                  type="datetime-local"
                  value={alertForm.expiresAt}
                  onChange={(e) => setAlertForm({ ...alertForm, expiresAt: e.target.value })}
                  className="w-full mt-1 px-3 py-2 border rounded-md"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => { setIsCreateOpen(false); setEditingAlert(null); }}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={createMutation.isPending || updateMutation.isPending}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              {(createMutation.isPending || updateMutation.isPending) ? 'Saving...' : 'Save'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingAlert} onOpenChange={() => setDeletingAlert(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Alert</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingAlert?.title}"? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => setDeletingAlert(null)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={() => deletingAlert && deleteMutation.mutate(deletingAlert.id)}
              disabled={deleteMutation.isPending}
              className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AlertsManagement;
