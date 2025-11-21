import React, { useState } from 'react';
import AdminLayout from '../../components/admin/AdminLayout';
import DataTable, { type ColumnDef } from '../../components/admin/DataTable';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { collection, getDocs, doc, updateDoc, addDoc, Timestamp } from 'firebase/firestore';
import { db } from '../../firebase';
import type { Feedback } from '../../types/admin';
import { format } from 'date-fns';
import { MessageSquare, CheckCircle } from 'lucide-react';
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

const FeedbackSupport: React.FC = () => {
  const queryClient = useQueryClient();
  const { adminUser, hasPermission } = useAdmin();
  const [activeTab, setActiveTab] = useState<'feedback' | 'bugs'>('feedback');
  const [respondingTo, setRespondingTo] = useState<Feedback | null>(null);
  const [response, setResponse] = useState('');

  // Fetch feedback
  const { data: feedbackList, isLoading } = useQuery({
    queryKey: ['feedback'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'feedback'));
      return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as Feedback));
    },
  });

  // Respond to feedback mutation
  const respondMutation = useMutation({
    mutationFn: async (data: { id: string; response: string; status: 'in_progress' | 'resolved' }) => {
      const feedbackRef = doc(db, 'feedback', data.id);
      await updateDoc(feedbackRef, {
        response: data.response,
        respondedBy: adminUser?.uid,
        respondedAt: Timestamp.now(),
        status: data.status,
      });

      await addDoc(collection(db, 'adminLogs'), {
        adminUid: adminUser?.uid,
        adminEmail: adminUser?.email,
        action: 'settings_updated',
        targetResource: `feedback:${data.id}`,
        details: { status: data.status },
        timestamp: Timestamp.now(),
        ipAddress: 'N/A',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      toast.success('Response submitted successfully');
      setRespondingTo(null);
      setResponse('');
    },
    onError: (error: any) => {
      toast.error(`Failed to submit response: ${error.message}`);
    },
  });

  // Mark as resolved mutation
  const markResolvedMutation = useMutation({
    mutationFn: async (id: string) => {
      const feedbackRef = doc(db, 'feedback', id);
      await updateDoc(feedbackRef, {
        status: 'resolved',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['feedback'] });
      toast.success('Marked as resolved');
    },
    onError: (error: any) => {
      toast.error(`Failed to update status: ${error.message}`);
    },
  });

  const handleRespond = (item: Feedback) => {
    setRespondingTo(item);
    setResponse(item.response || '');
  };

  const handleSubmitResponse = (status: 'in_progress' | 'resolved') => {
    if (respondingTo && response.trim()) {
      respondMutation.mutate({
        id: respondingTo.id,
        response: response.trim(),
        status,
      });
    }
  };

  const filteredData = feedbackList?.filter(item => 
    activeTab === 'feedback' ? item.type === 'feedback' : item.type === 'bug_report'
  ) || [];

  const columns: ColumnDef<Feedback>[] = [
    { key: 'userEmail', header: 'User Email', sortable: true },
    { key: 'subject', header: 'Subject', sortable: true },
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
          low: 'bg-blue-100 text-blue-800',
          medium: 'bg-yellow-100 text-yellow-800',
          high: 'bg-orange-100 text-orange-800',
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
      key: 'status',
      header: 'Status',
      render: (value) => {
        const colors = {
          pending: 'bg-gray-100 text-gray-800',
          in_progress: 'bg-blue-100 text-blue-800',
          resolved: 'bg-green-100 text-green-800',
        };
        return (
          <span className={`px-2 py-1 rounded text-xs ${colors[value as keyof typeof colors]}`}>
            {value.replace('_', ' ')}
          </span>
        );
      },
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      render: (value) => format(value.toDate(), 'MMM dd, yyyy'),
    },
  ];

  const canRespond = hasPermission('edit_settings') || hasPermission('manage_users');

  return (
    <AdminLayout>
      <div className="space-y-6">
        <h2 className="text-2xl font-bold">Feedback & Support</h2>

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          <button
            onClick={() => setActiveTab('feedback')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'feedback'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Feedback
          </button>
          <button
            onClick={() => setActiveTab('bugs')}
            className={`px-4 py-2 font-medium transition-colors ${
              activeTab === 'bugs'
                ? 'border-b-2 border-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Bug Reports
          </button>
        </div>

        <DataTable
          data={filteredData}
          columns={columns}
          searchable
          searchPlaceholder="Search feedback..."
          pagination
          loading={isLoading}
          actions={canRespond ? (row) => (
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleRespond(row)}
                className="p-1 hover:bg-accent rounded"
                title="Respond"
              >
                <MessageSquare className="h-4 w-4" />
              </button>
              {row.status !== 'resolved' && (
                <button
                  onClick={() => markResolvedMutation.mutate(row.id)}
                  className="p-1 hover:bg-accent rounded text-green-600"
                  title="Mark as Resolved"
                >
                  <CheckCircle className="h-4 w-4" />
                </button>
              )}
            </div>
          ) : undefined}
        />
      </div>

      {/* Response Dialog */}
      <Dialog open={!!respondingTo} onOpenChange={() => setRespondingTo(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Respond to {respondingTo?.type === 'feedback' ? 'Feedback' : 'Bug Report'}</DialogTitle>
            <DialogDescription>
              From: {respondingTo?.userEmail}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <p className="text-sm font-medium">Subject</p>
              <p className="text-sm text-muted-foreground">{respondingTo?.subject}</p>
            </div>
            <div>
              <p className="text-sm font-medium">Message</p>
              <p className="text-sm text-muted-foreground">{respondingTo?.message}</p>
            </div>
            <div>
              <label className="text-sm font-medium">Your Response</label>
              <textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                className="w-full mt-2 px-3 py-2 border rounded-md"
                rows={4}
                placeholder="Enter your response..."
              />
            </div>
          </div>
          <DialogFooter>
            <button
              onClick={() => setRespondingTo(null)}
              className="px-4 py-2 border rounded-md hover:bg-accent"
            >
              Cancel
            </button>
            <button
              onClick={() => handleSubmitResponse('in_progress')}
              disabled={!response.trim() || respondMutation.isPending}
              className="px-4 py-2 border rounded-md hover:bg-accent disabled:opacity-50"
            >
              Save as In Progress
            </button>
            <button
              onClick={() => handleSubmitResponse('resolved')}
              disabled={!response.trim() || respondMutation.isPending}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 disabled:opacity-50"
            >
              {respondMutation.isPending ? 'Submitting...' : 'Resolve'}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default FeedbackSupport;
