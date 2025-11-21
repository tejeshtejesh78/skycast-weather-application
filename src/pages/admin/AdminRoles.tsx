import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, getDocs, query, where, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import type { User, AdminRole } from '../../types/admin';
import { format } from 'date-fns';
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

const AdminRoles: React.FC = () => {
  const queryClient = useQueryClient();
  const { adminUser, hasPermission } = useAdmin();
  const [changingRole, setChangingRole] = useState<User | null>(null);
  const [newRole, setNewRole] = useState<AdminRole>('support_admin');

  // Fetch all admin users
  const { data: adminUsers, isLoading } = useQuery({
    queryKey: ['adminUsers'],
    queryFn: async () => {
      const usersQuery = query(
        collection(db, 'users'),
        where('role', 'in', ['super_admin', 'admin', 'support_admin'])
      );
      const snapshot = await getDocs(usersQuery);
      return snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as User));
    },
  });

  // Change role mutation
  const changeRoleMutation = useMutation({
    mutationFn: async (data: { uid: string; role: AdminRole }) => {
      const userRef = doc(db, 'users', data.uid);
      await updateDoc(userRef, {
        role: data.role,
      });

      // Log admin action
      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'role_changed',
        targetResource: `user:${data.uid}`,
        details: { newRole: data.role },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminUsers'] });
      toast.success('Role updated successfully');
      setChangingRole(null);
    },
    onError: (error: any) => {
      toast.error(`Failed to update role: ${error.message}`);
    },
  });

  const handleChangeRole = (user: User) => {
    setChangingRole(user);
    setNewRole(user.role as AdminRole);
  };

  const confirmRoleChange = () => {
    if (changingRole) {
      changeRoleMutation.mutate({ uid: changingRole.uid, role: newRole });
    }
  };

  const columns: ColumnDef<User>[] = [
    { key: 'email', header: 'Email', sortable: true },
    { key: 'displayName', header: 'Name', sortable: true },
    {
      key: 'role',
      header: 'Current Role',
      render: (value) => {
        const colors = {
          super_admin: 'bg-purple-100 text-purple-800',
          admin: 'bg-blue-100 text-blue-800',
          support_admin: 'bg-green-100 text-green-800',
        };
        const labels = {
          super_admin: 'Super Admin',
          admin: 'Admin',
          support_admin: 'Support Admin',
        };
        return (
          <span className={`px-2 py-1 rounded text-xs ${colors[value as keyof typeof colors]}`}>
            {labels[value as keyof typeof labels]}
          </span>
        );
      },
    },
    {
      key: 'lastLogin',
      header: 'Last Login',
      sortable: true,
      render: (value) => value ? format(value.toDate(), 'MMM dd, yyyy HH:mm') : 'Never',
    },
  ];

  const canManageRoles = hasPermission('manage_roles');

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Admin Roles</h2>
        
        <DataTable
          data={adminUsers || []}
          columns={columns}
          searchable
          searchPlaceholder="Search admins..."
          pagination
          loading={isLoading}
          actions={canManageRoles ? (row) => (
            <button
              onClick={() => handleChangeRole(row)}
              className="px-3 py-1 text-sm border rounded-md hover:bg-accent"
            >
              Change Role
            </button>
          ) : undefined}
        />

        {!canManageRoles && (
          <div className="liquid-glass-medium p-6">
            <p className="text-sm text-muted-foreground">
              You have read-only access to this page. Only Super Admins can change roles.
            </p>
          </div>
        )}
      </div>

      {/* Change Role Dialog */}
      <Dialog open={!!changingRole} onOpenChange={() => setChangingRole(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Admin Role</DialogTitle>
            <DialogDescription>
              Change the role for {changingRole?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="text-sm font-medium">New Role</label>
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value as AdminRole)}
              className="w-full mt-2 px-3 py-2 border rounded-md"
            >
              <option value="super_admin">Super Admin</option>
              <option value="admin">Admin</option>
              <option value="support_admin">Support Admin</option>
            </select>
            <p className="mt-2 text-xs text-muted-foreground">
              Note: This will update the user's role in Firestore. Custom claims should be updated separately via Cloud Functions.
            </p>
          </div>
          <DialogFooter>
            <button
              onClick={() => setChangingRole(null)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={confirmRoleChange}
              disabled={changeRoleMutation.isPending}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              {changeRoleMutation.isPending ? 'Updating...' : 'Update Role'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminRoles;
