import React, { useState, useMemo } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, getDocs, doc, updateDoc, arrayRemove } from 'firebase/firestore';
import { db } from '../../firebase';
import type { User, SavedLocation } from '../../types/admin';
import PermissionGate from '../../components/admin/PermissionGate';
import { Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../../components/ui/dialog';

interface LocationWithCount extends SavedLocation {
  saveCount: number;
  userIds: string[];
}

const SavedLocations: React.FC = () => {
  const queryClient = useQueryClient();
  const [deletingLocation, setDeletingLocation] = useState<LocationWithCount | null>(null);

  // Fetch all saved locations across users
  const { data: locations, isLoading } = useQuery({
    queryKey: ['savedLocations'],
    queryFn: async () => {
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const locationMap = new Map<string, LocationWithCount>();

      usersSnapshot.forEach((doc) => {
        const userData = doc.data() as User;
        if (userData.savedLocations && Array.isArray(userData.savedLocations)) {
          userData.savedLocations.forEach((location) => {
            const key = `${location.name}-${location.lat}-${location.lon}`;
            if (locationMap.has(key)) {
              const existing = locationMap.get(key)!;
              existing.saveCount++;
              existing.userIds.push(doc.id);
            } else {
              locationMap.set(key, {
                ...location,
                saveCount: 1,
                userIds: [doc.id],
              });
            }
          });
        }
      });

      return Array.from(locationMap.values());
    },
  });

  // Popular locations (top 20)
  const popularLocations = useMemo(() => {
    if (!locations) return [];
    return [...locations]
      .sort((a, b) => b.saveCount - a.saveCount)
      .slice(0, 20);
  }, [locations]);

  // Delete location mutation
  const deleteMutation = useMutation({
    mutationFn: async (location: LocationWithCount) => {
      // Remove location from all users who have it saved
      const promises = location.userIds.map(async (userId) => {
        const userRef = doc(db, 'users', userId);
        const userDoc = await getDocs(collection(db, 'users'));
        const userData = userDoc.docs.find(d => d.id === userId)?.data() as User;
        
        if (userData?.savedLocations) {
          const locationToRemove = userData.savedLocations.find(
            l => l.name === location.name && l.lat === location.lat && l.lon === location.lon
          );
          if (locationToRemove) {
            await updateDoc(userRef, {
              savedLocations: arrayRemove(locationToRemove)
            });
          }
        }
      });

      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedLocations'] });
      toast.success('Location deleted successfully');
      setDeletingLocation(null);
    },
    onError: (error: any) => {
      toast.error(`Failed to delete location: ${error.message}`);
    },
  });

  const handleDelete = (location: LocationWithCount) => {
    setDeletingLocation(location);
  };

  const confirmDelete = () => {
    if (deletingLocation) {
      deleteMutation.mutate(deletingLocation);
    }
  };

  const columns: ColumnDef<LocationWithCount>[] = [
    { key: 'name', header: 'Location', sortable: true },
    { 
      key: 'country', 
      header: 'Country', 
      sortable: true,
      render: (value) => value || 'Unknown'
    },
    {
      key: 'lat',
      header: 'Coordinates',
      render: (value, row) => `${value.toFixed(4)}, ${row.lon.toFixed(4)}`,
    },
    { key: 'saveCount', header: 'Times Saved', sortable: true },
  ];

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Saved Locations Management</h2>

        {/* Popular Locations Panel */}
        <div className="liquid-glass-medium p-6">
          <h3 className="text-lg font-semibold mb-4">Top 20 Most Popular Locations</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularLocations.map((location, index) => (
              <div key={index} className="p-3 bg-muted rounded-lg">
                <p className="font-medium text-sm">{location.name}</p>
                <p className="text-xs text-muted-foreground">{location.country}</p>
                <p className="text-xs text-primary mt-1">{location.saveCount} saves</p>
              </div>
            ))}
          </div>
        </div>

        {/* All Locations Table */}
        <DataTable
          data={locations || []}
          columns={columns}
          searchable
          searchPlaceholder="Search locations..."
          pagination
          loading={isLoading}
          actions={(row) => (
            <PermissionGate requiredPermission="manage_users">
              <button
                onClick={() => handleDelete(row)}
                className="p-1 hover:bg-accent rounded text-destructive"
                title="Delete Location"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </PermissionGate>
          )}
        />
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingLocation} onOpenChange={() => setDeletingLocation(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Location</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingLocation?.name}"? This will remove it from all users who have saved it ({deletingLocation?.saveCount} users).
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              onClick={() => setDeletingLocation(null)}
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
    </AdminLayout>
  );
};

export default SavedLocations;
