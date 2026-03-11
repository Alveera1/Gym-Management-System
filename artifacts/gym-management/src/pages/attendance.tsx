import React, { useState } from 'react';
import { useGetAttendance, useMarkAttendance, useDeleteAttendance, useGetMembers, getGetAttendanceQueryKey } from '@workspace/api-client-react';
import type { MarkAttendanceRequest } from '@workspace/api-client-react/src/generated/api.schemas';
import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Check, X, Calendar as CalendarIcon, User, Search, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Attendance() {
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedMemberId, setSelectedMemberId] = useState<number | ''>('');
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: attendance, isLoading } = useGetAttendance({ date });
  const { data: members } = useGetMembers();

  const markMutation = useMarkAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAttendanceQueryKey() });
        toast({ title: "Recorded", description: "Attendance marked successfully." });
      }
    }
  });

  const deleteMutation = useDeleteAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetAttendanceQueryKey() });
        toast({ title: "Deleted", description: "Record removed." });
      }
    }
  });

  const handleMark = (status: 'present' | 'absent') => {
    if (!selectedMemberId) {
      toast({ variant: "destructive", title: "Error", description: "Please select a member first." });
      return;
    }
    markMutation.mutate({
      data: {
        memberId: Number(selectedMemberId),
        date: date,
        status: status
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-white">Daily Attendance</h1>
        <p className="text-muted-foreground mt-1">Track member visits and gym activity.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Action Panel */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col gap-6">
          <h3 className="text-xl font-bold text-white mb-2">Record Entry</h3>
          
          <div className="space-y-4 flex-1">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Select Date</label>
              <div className="relative">
                <CalendarIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input 
                  type="date" 
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Select Member</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <select 
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full pl-10 pr-4 py-3 bg-black/40 border border-white/10 rounded-xl text-white focus:outline-none focus:border-primary transition-colors appearance-none"
                >
                  <option value="">-- Choose Member --</option>
                  {members?.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-auto">
            <button 
              onClick={() => handleMark('present')}
              disabled={markMutation.isPending || !selectedMemberId}
              className="py-4 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 transition-all flex items-center justify-center gap-2 font-semibold disabled:opacity-50"
            >
              <Check className="w-5 h-5" /> Present
            </button>
            <button 
              onClick={() => handleMark('absent')}
              disabled={markMutation.isPending || !selectedMemberId}
              className="py-4 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 transition-all flex items-center justify-center gap-2 font-semibold disabled:opacity-50"
            >
              <X className="w-5 h-5" /> Absent
            </button>
          </div>
        </div>

        {/* List Panel */}
        <div className="lg:col-span-2 glass-panel rounded-2xl overflow-hidden flex flex-col">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">Records for {format(new Date(date), 'MMM d, yyyy')}</h3>
            <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-medium text-white/80">
              {attendance?.length || 0} Entries
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4">
            {isLoading ? (
              <div className="text-center p-8 text-muted-foreground">Loading...</div>
            ) : attendance?.length === 0 ? (
              <div className="text-center p-12 text-muted-foreground flex flex-col items-center">
                <Search className="w-12 h-12 mb-4 opacity-20" />
                <p>No attendance recorded for this date.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {attendance?.map(record => (
                  <div key={record.id} className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-2 h-2 rounded-full shadow-[0_0_10px_currentColor] ${record.status === 'present' ? 'bg-emerald-400 text-emerald-400' : 'bg-rose-400 text-rose-400'}`} />
                      <span className="font-medium text-white">{record.memberName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-semibold uppercase tracking-wider ${record.status === 'present' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {record.status}
                      </span>
                      <button 
                        onClick={() => {
                          if(confirm('Remove this record?')) deleteMutation.mutate({ id: record.id });
                        }}
                        className="p-2 rounded-md hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
