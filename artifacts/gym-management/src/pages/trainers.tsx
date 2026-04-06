import React, { useState } from 'react';
import { useGetTrainers, useCreateTrainer, useUpdateTrainer, useDeleteTrainer, getGetTrainersQueryKey } from '@workspace/api-client-react';
import type { Trainer, CreateTrainerRequest } from '@workspace/api-client-react/src/generated/api.schemas';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Edit2, Trash2, Dumbbell, Award, Users, KeyRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth-context';

export default function Trainers() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);

  // ✅ Login account modal state
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);
  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginLoading, setLoginLoading] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { user } = useAuth();

  const { data: trainers, isLoading } = useGetTrainers();

  const createMutation = useCreateTrainer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTrainersQueryKey() });
        toast({ title: "Success", description: "Trainer created successfully." });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const updateMutation = useUpdateTrainer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTrainersQueryKey() });
        toast({ title: "Success", description: "Trainer updated successfully." });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const deleteMutation = useDeleteTrainer({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTrainersQueryKey() });
        toast({ title: "Deleted", description: "Trainer removed successfully." });
      }
    }
  });

  const [formData, setFormData] = useState<CreateTrainerRequest>({
    name: '',
    specialization: '',
    phone: '',
    experience: 0,
  });

  const resetForm = () => {
    setEditingTrainer(null);
    setFormData({ name: '', specialization: '', phone: '', experience: 0 });
  };

  const openEdit = (trainer: Trainer) => {
    setEditingTrainer(trainer);
    setFormData({
      name: trainer.name,
      specialization: trainer.specialization,
      phone: trainer.phone,
      experience: trainer.experience,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTrainer) {
      updateMutation.mutate({ id: editingTrainer.id, data: formData });
    } else {
      createMutation.mutate({ data: formData });
    }
  };

  // ✅ Create login account for trainer
  const handleCreateLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTrainer) return;
    setLoginLoading(true);
    try {
      const token = localStorage.getItem("gym_token");
      const res = await fetch("http://localhost:8080/api/auth/create-trainer-account", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          email: loginForm.email,
          password: loginForm.password,
          trainerId: selectedTrainer.id,
          name: selectedTrainer.name,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({ variant: "destructive", title: "Error", description: data.error });
      } else {
        toast({ title: "✅ Login Created!", description: `${selectedTrainer.name} can now log in with ${loginForm.email}` });
        setLoginModalOpen(false);
        setLoginForm({ email: "", password: "" });
      }
    } catch (err) {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong." });
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Trainers</h1>
          <p className="text-muted-foreground mt-1">Manage fitness staff and specialists.</p>
        </div>

        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl px-6">
              <Plus className="w-5 h-5 mr-2" /> Add Trainer
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] glass-panel border-white/10 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">{editingTrainer ? 'Edit Trainer' : 'New Trainer'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Full Name</label>
                  <input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" placeholder="e.g. John Doe" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Specialization</label>
                  <input required value={formData.specialization} onChange={e => setFormData({...formData, specialization: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" placeholder="e.g. Weightlifting, Yoga" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Experience (Yrs)</label>
                    <input required type="number" min="0" value={formData.experience} onChange={e => setFormData({...formData, experience: Number(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Phone</label>
                    <input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                  </div>
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="bg-primary text-primary-foreground">
                  {editingTrainer ? 'Save Changes' : 'Create Trainer'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* ✅ Create Login Modal */}
      <Dialog open={loginModalOpen} onOpenChange={(open) => {
        setLoginModalOpen(open);
        if (!open) setLoginForm({ email: "", password: "" });
      }}>
        <DialogContent className="sm:max-w-[400px] glass-panel border-white/10 rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-display">
              Create Login for {selectedTrainer?.name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCreateLogin} className="space-y-4 mt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Email</label>
              <input
                required
                type="email"
                value={loginForm.email}
                onChange={e => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none"
                placeholder="trainer@email.com"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-white/80">Password</label>
              <input
                required
                type="password"
                value={loginForm.password}
                onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none"
                placeholder="Min 6 characters"
                minLength={6}
              />
            </div>
            <div className="pt-2 flex justify-end gap-3">
              <Button type="button" variant="ghost" onClick={() => setLoginModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={loginLoading} className="bg-primary text-primary-foreground">
                {loginLoading ? "Creating..." : "Create Login"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* TRAINER CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full p-8 text-center text-muted-foreground">Loading trainers...</div>
        ) : trainers?.length === 0 ? (
          <div className="col-span-full p-8 text-center text-muted-foreground glass-panel rounded-2xl">No trainers found. Add your first trainer to get started.</div>
        ) : (
          trainers?.map(trainer => (
            <div key={trainer.id} className="glass-panel p-6 rounded-2xl relative group">
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">

                {/* ✅ Create Login button */}
                <button
                  onClick={() => {
                    setSelectedTrainer(trainer);
                    setLoginModalOpen(true);
                  }}
                  className="p-2 rounded-lg bg-black/40 hover:bg-green-500/20 text-white/70 hover:text-green-400 transition-colors backdrop-blur-sm"
                  title="Create Login Account"
                >
                  <KeyRound className="w-4 h-4" />
                </button>

                <button onClick={() => openEdit(trainer)} className="p-2 rounded-lg bg-black/40 hover:bg-primary/20 text-white/70 hover:text-primary transition-colors backdrop-blur-sm">
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    if (confirm('Delete this trainer?')) deleteMutation.mutate({ id: trainer.id });
                  }}
                  className="p-2 rounded-lg bg-black/40 hover:bg-red-500/20 text-white/70 hover:text-red-400 transition-colors backdrop-blur-sm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-primary/20 border border-primary/20 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
                  {trainer.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">{trainer.name}</h3>
                  <p className="text-sm text-primary flex items-center gap-1 mt-1 font-medium">
                    <Dumbbell className="w-3.5 h-3.5" /> {trainer.specialization}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Experience</p>
                  <p className="text-white flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    {trainer.experience} Years
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Assigned</p>
                  <p className="text-white flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-400" />
                    {trainer.assignedMembersCount} Members
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}