import React, { useState } from 'react';
import { useGetMembers, useCreateMember, useUpdateMember, useDeleteMember, getGetMembersQueryKey } from '@workspace/api-client-react';
import type { Member, CreateMemberRequest } from '@workspace/api-client-react/src/generated/api.schemas';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit2, Trash2, Dumbbell, Calendar, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function Members() {
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: members, isLoading } = useGetMembers({
    search: search || undefined,
    plan: planFilter || undefined
  });

  const createMutation = useCreateMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMembersQueryKey() });
        toast({ title: "Success", description: "Member created successfully." });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const updateMutation = useUpdateMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMembersQueryKey() });
        toast({ title: "Success", description: "Member updated successfully." });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const deleteMutation = useDeleteMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMembersQueryKey() });
        toast({ title: "Deleted", description: "Member removed successfully." });
      }
    }
  });

  // Form State
  const [formData, setFormData] = useState<CreateMemberRequest>({
    name: '',
    age: 25,
    gender: 'male',
    phone: '',
    membershipPlan: 'basic',
    joinDate: new Date().toISOString().split('T')[0],
    status: 'active',
  });

  const resetForm = () => {
    setEditingMember(null);
    setFormData({
      name: '', age: 25, gender: 'male', phone: '', membershipPlan: 'basic', joinDate: new Date().toISOString().split('T')[0], status: 'active',
    });
  };

  const openEdit = (member: Member) => {
    setEditingMember(member);
    setFormData({
      name: member.name,
      age: member.age,
      gender: member.gender,
      phone: member.phone,
      membershipPlan: member.membershipPlan,
      joinDate: member.joinDate.split('T')[0],
      status: member.status,
      assignedTrainerId: member.assignedTrainerId
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingMember) {
      updateMutation.mutate({ id: editingMember.id, data: formData });
    } else {
      createMutation.mutate({ data: formData });
    }
  };

  const getPlanBadgeColor = (plan: string) => {
    switch(plan) {
      case 'premium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'standard': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Members</h1>
          <p className="text-muted-foreground mt-1">Manage gym memberships and details.</p>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl px-6">
              <Plus className="w-5 h-5 mr-2" /> Add Member
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px] glass-panel border-white/10 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">{editingMember ? 'Edit Member' : 'New Member'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-white/80">Full Name</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Age</label>
                  <input required type="number" value={formData.age} onChange={e => setFormData({...formData, age: Number(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Gender</label>
                  <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value as any})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none appearance-none">
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-white/80">Phone</label>
                  <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Plan</label>
                  <select value={formData.membershipPlan} onChange={e => setFormData({...formData, membershipPlan: e.target.value as any})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none appearance-none">
                    <option value="basic">Basic</option>
                    <option value="standard">Standard</option>
                    <option value="premium">Premium</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Status</label>
                  <select value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as any})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none appearance-none">
                    <option value="active">Active</option>
                    <option value="expired">Expired</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
                <div className="col-span-2 space-y-2">
                  <label className="text-sm font-medium text-white/80">Join Date</label>
                  <input required type="date" value={formData.joinDate} onChange={e => setFormData({...formData, joinDate: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-primary text-primary-foreground">
                  {editingMember ? 'Save Changes' : 'Create Member'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input 
            type="text" 
            placeholder="Search members..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-black/20 border border-white/5 rounded-xl text-white focus:outline-none focus:border-primary/50 transition-colors"
          />
        </div>
        <select 
          value={planFilter} 
          onChange={(e) => setPlanFilter(e.target.value)}
          className="bg-black/20 border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-primary/50 appearance-none min-w-[150px]"
        >
          <option value="">All Plans</option>
          <option value="basic">Basic</option>
          <option value="standard">Standard</option>
          <option value="premium">Premium</option>
        </select>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading members...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="p-4 font-medium text-white/70">Member</th>
                  <th className="p-4 font-medium text-white/70">Plan</th>
                  <th className="p-4 font-medium text-white/70">Status</th>
                  <th className="p-4 font-medium text-white/70">Join Date</th>
                  <th className="p-4 font-medium text-white/70 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {members?.length === 0 ? (
                  <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No members found.</td></tr>
                ) : (
                  members?.map(member => (
                    <tr key={member.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-blue-500/20 border border-white/5 flex items-center justify-center text-primary font-bold">
                            {member.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-semibold text-white group-hover:text-primary transition-colors">{member.name}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-2 mt-0.5">
                              <Phone className="w-3 h-3" /> {member.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border uppercase tracking-wider ${getPlanBadgeColor(member.membershipPlan)}`}>
                          {member.membershipPlan}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${member.status === 'active' ? 'bg-emerald-500' : member.status === 'expired' ? 'bg-amber-500' : 'bg-red-500'}`} />
                          <span className="capitalize text-sm text-white/80">{member.status}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-white/70">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {new Date(member.joinDate).toLocaleDateString()}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEdit(member)} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors">
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this member?')) {
                                deleteMutation.mutate({ id: member.id });
                              }
                            }} 
                            className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
