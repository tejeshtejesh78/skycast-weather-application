// User Management Page
import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, getDocs, doc, updateDoc, deleteDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import type { User } from '../../types/admin';
import { format } from 'date-fns';
import PermissionGate from '../../components/admin/PermissionGate';
import { Edit, Trash2, Ban, CheckCircle, Eye } from 'lucide-react';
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

const UserManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const { adminUser } = useAdmin();
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);
  const [viewingUser, setViewingUser] = useState<User | null>(null);
  const [editForm, setEditForm] = useState({ displayName: '', email: '' });

  const { data: users, isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'users'));
      return snapshot.docs.map(doc => ({ ...doc.data(), uid: doc.id } as User));
    },
  });

  // Edit user mutation
  const editMutation = useMutation({
    mutationFn: async (data: { uid: string; displayName: string; email: string }) => {
      const userRef = doc(db, 'users', data.uid);
      await updateDoc(userRef, {
        displayName: data.displayName,
        email: data.email,
      });

      // Log admin action
      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'user_updated',
        targetResource: `user:${data.uid}`,
        details: { displayName: data.displayName, email: data.email },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User updated successfully');
      setEditingUser(null);
    },
    onError: (error: any) => {
      toast.error(`Failed to update user: ${error.message}`);
    },
  });

  // Delete user mutation
  const deleteMutation = useMutation({
    mutationFn: async (uid: string) => {
      await deleteDoc(doc(db, 'users', uid));

      // Log admin action
      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'user_deleted',
        targetResource: `user:${uid}`,
        details: {},
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User deleted successfully');
      setDeletingUser(null);
    },
    onError: (error: any) => {
      toast.error(`Failed to delete user: ${error.message}`);
    },
  });

  // Block/Unblock user mutation
  const toggleBlockMutation = useMutation({
    mutationFn: async (data: { uid: string; isBlocked: boolean }) => {
      const userRef = doc(db, 'users', data.uid);
      await updateDoc(userRef, {
        isBlocked: !data.isBlocked,
      });

      // Log admin action
      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: data.isBlocked ? 'user_unblocked' : 'user_blocked',
        targetResource: `user:${data.uid}`,
        details: { isBlocked: !data.isBlocked },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('User status updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update user status: ${error.message}`);
    },
  });

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setEditForm({ displayName: user.displayName || '', email: user.email });
  };

  const handleSaveEdit = () => {
    if (editingUser) {
      editMutation.mutate({
        uid: editingUser.uid,
        displayName: editForm.displayName,
        email: editForm.email,
      });
    }
  };

  const handleDelete = (user: User) => {
    setDeletingUser(user);
  };

  const confirmDelete = () => {
    if (deletingUser) {
      deleteMutation.mutate(deletingUser.uid);
    }
  };

  const handleToggleBlock = (user: User) => {
    toggleBlockMutation.mutate({ uid: user.uid, isBlocked: user.isBlocked });
  };

  const handleViewActivity = (user: User) => {
    setViewingUser(user);
  };

  const columns: ColumnDef<User>[] = [
    { key: 'email', header: 'Email', sortable: true },
    { key: 'displayName', header: 'Name', sortable: true },
    {
      key: 'createdAt',
      header: 'Registered',
      sortable: true,
      render: (value) => value ? format(value.toDate(), 'MMM dd, yyyy') : 'N/A',
    },
    {
      key: 'lastLogin',
      header: 'Last Login',
      sortable: true,
      render: (value) => value ? format(value.toDate(), 'MMM dd, yyyy') : 'N/A',
    },
    {
      key: 'isBlocked',
      header: 'Status',
      render: (value) => (
        <span className={`px-2 py-1 rounded text-xs ${value ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'}`}>
          {value ? 'Blocked' : 'Active'}
        </span>
      ),
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl md:text-2xl font-bold">User Management</h2>
        </div>
        <DataTable
          data={users || []}
          columns={columns}
          searchable
          searchPlaceholder="Search users..."
          pagination
          loading={isLoading}
          actions={(row) => (
            <div className="flex items-center gap-1 md:gap-2">
              <button 
                onClick={() => handleViewActivity(row)}
                className="p-2 hover:bg-accent rounded min-h-[44px] min-w-[44px] flex items-center justify-center"
                title="View Activity"
              >
                <Eye className="h-4 w-4" />
              </button>
              <PermissionGate requiredPermission="manage_users">
                <>
                  <button 
                    onClick={() => handleEdit(row)}
                    className="p-2 hover:bg-accent rounded min-h-[44px] min-w-[44px] flex items-center justify-center"
                    title="Edit User"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  <button 
                    onClick={() => handleToggleBlock(row)}
                    className={`p-2 hover:bg-accent rounded min-h-[44px] min-w-[44px] flex items-center justify-center ${row.isBlocked ? 'text-green-600' : 'text-orange-600'}`}
                    title={row.isBlocked ? 'Unblock User' : 'Block User'}
                  >
                    {row.isBlocked ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                  </button>
                  <button 
                    onClick={() => handleDelete(row)}
                    className="p-2 hover:bg-accent rounded text-destructive min-h-[44px] min-w-[44px] flex items-center justify-center"
                    title="Delete User"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </>
              </PermissionGate>
            </div>
          )}
        />
      </div>

      {/* Edit User Dialog */}
      <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update user information
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="text-sm font-medium">Display Name</label>
              <input
                type="text"
                value={editForm.displayName}
                onChange={(e) => setEditForm({ ...editForm, displayName: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <input
                type="email"
                value={editForm.email}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                className="w-full mt-1 px-3 py-2 border rounded-md"
              />
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setEditingUser(null)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveEdit}
              disabled={editMutation.isPending}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              {editMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingUser} onOpenChange={() => setDeletingUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete User</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete {deletingUser?.email}? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => setDeletingUser(null)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
              className="px-4 py-2 bg-destructive text-destructive-foreground rounded-md hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* User Activity Dialog */}
      <Dialog open={!!viewingUser} onOpenChange={() => setViewingUser(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>User Activity</DialogTitle>
            <DialogDescription>
              Activity history for {viewingUser?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <h4 className="font-medium mb-2">Account Information</h4>
              <div className="space-y-1 text-sm">
                <p><span className="font-medium">Email:</span> {viewingUser?.email}</p>
                <p><span className="font-medium">Display Name:</span> {viewingUser?.displayName || 'N/A'}</p>
                <p><span className="font-medium">Registered:</span> {viewingUser?.createdAt ? format(viewingUser.createdAt.toDate(), 'PPP') : 'N/A'}</p>
                <p><span className="font-medium">Last Login:</span> {viewingUser?.lastLogin ? format(viewingUser.lastLogin.toDate(), 'PPP') : 'N/A'}</p>
                <p><span className="font-medium">Status:</span> {viewingUser?.isBlocked ? 'Blocked' : 'Active'}</p>
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Search History</h4>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {viewingUser?.searchHistory && viewingUser.searchHistory.length > 0 ? (
                  viewingUser.searchHistory.slice(0, 10).map((search, index) => (
                    <div key={index} className="text-sm p-2 bg-muted rounded">
                      <p className="font-medium">{search.query}</p>
                      <p className="text-xs text-muted-foreground">
                        {search.timestamp ? format(search.timestamp.toDate(), 'PPp') : 'N/A'}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No search history</p>
                )}
              </div>
            </div>
            <div>
              <h4 className="font-medium mb-2">Saved Locations</h4>
              <div className="max-h-48 overflow-y-auto space-y-2">
                {viewingUser?.savedLocations && viewingUser.savedLocations.length > 0 ? (
                  viewingUser.savedLocations.map((location, index) => (
                    <div key={index} className="text-sm p-2 bg-muted rounded">
                      <p className="font-medium">{location.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {location.country} • Saved {location.savedAt ? format(location.savedAt.toDate(), 'PPp') : 'N/A'}
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">No saved locations</p>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setViewingUser(null)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Close
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default UserManagement;
