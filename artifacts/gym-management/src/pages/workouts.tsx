import React, { useState } from 'react';
import { useGetWorkouts, useCreateWorkout, useDeleteWorkout, useGetMembers, useGetTrainers, getGetWorkoutsQueryKey } from '@workspace/api-client-react';
import type { CreateWorkoutRequest } from '@workspace/api-client-react/src/generated/api.schemas';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Dumbbell, Calendar, User, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

export default function Workouts() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: workouts, isLoading } = useGetWorkouts();
  const { data: members } = useGetMembers();
  const { data: trainers } = useGetTrainers();

  const createMutation = useCreateWorkout({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWorkoutsQueryKey() });
        toast({ title: "Success", description: "Workout scheduled successfully." });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const deleteMutation = useDeleteWorkout({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWorkoutsQueryKey() });
        toast({ title: "Deleted", description: "Schedule removed." });
      }
    }
  });

  const [formData, setFormData] = useState<CreateWorkoutRequest>({
    memberId: 0,
    trainerId: null,
    exerciseName: '',
    sets: 3,
    reps: 10,
    scheduleDate: new Date().toISOString().split('T')[0],
  });

  const resetForm = () => {
    setFormData({
      memberId: 0, trainerId: null, exerciseName: '', sets: 3, reps: 10, scheduleDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.memberId === 0) {
      toast({ variant: "destructive", title: "Error", description: "Please select a member." });
      return;
    }
    createMutation.mutate({ data: formData });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Workout Schedules</h1>
          <p className="text-muted-foreground mt-1">Assign and track member routines.</p>
        </div>
        
        <Dialog open={isModalOpen} onOpenChange={(open) => {
          setIsModalOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl px-6">
              <Plus className="w-5 h-5 mr-2" /> Assign Workout
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[450px] glass-panel border-white/10 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Assign Workout</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Member</label>
                  <select 
                    required 
                    value={formData.memberId} 
                    onChange={e => setFormData({...formData, memberId: Number(e.target.value)})} 
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none appearance-none"
                  >
                    <option value={0}>Select Member...</option>
                    {members?.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Trainer (Optional)</label>
                  <select 
                    value={formData.trainerId || ''} 
                    onChange={e => setFormData({...formData, trainerId: e.target.value ? Number(e.target.value) : null})} 
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none appearance-none"
                  >
                    <option value="">No specific trainer...</option>
                    {trainers?.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Exercise / Routine Name</label>
                  <input required value={formData.exerciseName} onChange={e => setFormData({...formData, exerciseName: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" placeholder="e.g. Upper Body Power" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Sets</label>
                    <input required type="number" min="1" value={formData.sets} onChange={e => setFormData({...formData, sets: Number(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white/80">Reps</label>
                    <input required type="number" min="1" value={formData.reps} onChange={e => setFormData({...formData, reps: Number(e.target.value)})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-white/80">Date</label>
                  <input required type="date" value={formData.scheduleDate} onChange={e => setFormData({...formData, scheduleDate: e.target.value})} className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:border-primary outline-none" />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={createMutation.isPending} className="bg-primary text-primary-foreground">Assign Routine</Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full p-8 text-center text-muted-foreground">Loading schedules...</div>
        ) : workouts?.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted-foreground glass-panel rounded-2xl flex flex-col items-center">
            <Activity className="w-12 h-12 mb-4 opacity-20" />
            <p>No workouts scheduled.</p>
          </div>
        ) : (
          workouts?.map(workout => (
            <div key={workout.id} className="glass-panel p-6 rounded-2xl relative border-l-4 border-l-primary">
              <button 
                onClick={() => { if(confirm('Remove this schedule?')) deleteMutation.mutate({ id: workout.id }); }}
                className="absolute top-4 right-4 p-2 rounded-lg hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="mb-4">
                <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider border border-primary/20">
                  {new Date(workout.scheduleDate).toLocaleDateString()}
                </span>
                <h3 className="text-xl font-bold text-white mt-3 leading-tight">{workout.exerciseName}</h3>
                <p className="text-muted-foreground text-sm mt-1">{workout.sets} Sets × {workout.reps} Reps</p>
              </div>

              <div className="space-y-2 pt-4 border-t border-white/5">
                <div className="flex items-center gap-3 text-sm text-white/80">
                  <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-400" />
                  </div>
                  <span className="font-medium">{workout.memberName}</span>
                </div>
                {workout.trainerName && (
                  <div className="flex items-center gap-3 text-sm text-white/80">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center">
                      <Dumbbell className="w-4 h-4 text-amber-400" />
                    </div>
                    <span className="text-muted-foreground">with</span>
                    <span className="font-medium">{workout.trainerName}</span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
