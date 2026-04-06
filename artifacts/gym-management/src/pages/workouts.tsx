import React, { useState } from 'react';
import {
  useGetWorkouts,
  useCreateWorkout,
  useDeleteWorkout,
  useGetMembers,
  useGetTrainers,
  getGetWorkoutsQueryKey
} from '@workspace/api-client-react';
import { useQueryClient } from '@tanstack/react-query';
import { Plus, Dumbbell, User, Calendar, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog';
import { useAuth } from "@/lib/auth-context";

export default function Workouts() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: workouts = [], isLoading } = useGetWorkouts();
  const { data: members = [] } = useGetMembers();
  const { data: trainers = [] } = useGetTrainers();

  const createMutation = useCreateWorkout({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWorkoutsQueryKey() });
        toast({ title: "✅ Success", description: "Workout assigned!" });
        setIsModalOpen(false);
        resetForm();
      },
      onError: (err: any) => {
        console.error(err);
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to create workout. Check console.",
        });
      }
    }
  });

  const deleteMutation = useDeleteWorkout({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWorkoutsQueryKey() });
        toast({ title: "Deleted", description: "Workout removed." });
      }
    }
  });

  const [formData, setFormData] = useState({
    memberId: "",
    trainerId: "",
    exerciseName: "",
    sets: 3,
    reps: 10,
    scheduleDate: new Date().toISOString().split('T')[0],
  });

  const resetForm = () => {
    setFormData({
      memberId: "",
      trainerId: "",
      exerciseName: "",
      sets: 3,
      reps: 10,
      scheduleDate: new Date().toISOString().split('T')[0],
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.memberId) {
      toast({ variant: "destructive", title: "Please select a member" });
      return;
    }
    if (!formData.exerciseName) {
      toast({ variant: "destructive", title: "Please enter exercise name" });
      return;
    }

    const payload = {
      memberId: Number(formData.memberId),
      trainerId: formData.trainerId ? Number(formData.trainerId) : null,
      exerciseName: formData.exerciseName,
      sets: Number(formData.sets),
      reps: Number(formData.reps),
      scheduleDate: formData.scheduleDate, // ✅ plain date string "2026-03-30"
    };

    createMutation.mutate({ data: payload });
  };

  const filteredWorkouts =
    user?.role === "trainer"
      ? workouts.filter((w: any) => w.trainerId === user.trainerId)
      : workouts;

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl sm:text-3xl text-white font-bold">
          Workout Schedules
        </h1>

        {user?.role === "admin" && (
          <Dialog open={isModalOpen} onOpenChange={(open) => {
            setIsModalOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Assign Workout
              </Button>
            </DialogTrigger>

            <DialogContent className="glass-panel border-white/10 rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-white text-xl">Assign Workout</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4 mt-2">

                {/* Member */}
                <div className="space-y-1">
                  <label className="text-sm text-white/70">Member *</label>
                  <select
                    value={formData.memberId}
                    onChange={(e) => setFormData({ ...formData, memberId: e.target.value })}
                    className="w-full p-3 rounded-xl bg-black/40 text-white border border-white/10"
                    required
                  >
                    <option value="">Select Member</option>
                    {members.map((m: any) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                </div>

                {/* Trainer */}
                <div className="space-y-1">
                  <label className="text-sm text-white/70">Trainer (optional)</label>
                  <select
                    value={formData.trainerId}
                    onChange={(e) => setFormData({ ...formData, trainerId: e.target.value })}
                    className="w-full p-3 rounded-xl bg-black/40 text-white border border-white/10"
                  >
                    <option value="">No Trainer</option>
                    {trainers.map((t: any) => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>

                {/* Exercise Name */}
                <div className="space-y-1">
                  <label className="text-sm text-white/70">Exercise Name *</label>
                  <input
                    placeholder="e.g. Bench Press, Squats"
                    value={formData.exerciseName}
                    onChange={(e) => setFormData({ ...formData, exerciseName: e.target.value })}
                    className="w-full p-3 rounded-xl bg-black/40 text-white border border-white/10"
                    required
                  />
                </div>

                {/* Sets & Reps */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-sm text-white/70">Sets *</label>
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={formData.sets}
                      onChange={(e) => setFormData({ ...formData, sets: Number(e.target.value) })}
                      className="w-full p-3 rounded-xl bg-black/40 text-white border border-white/10"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-sm text-white/70">Reps *</label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={formData.reps}
                      onChange={(e) => setFormData({ ...formData, reps: Number(e.target.value) })}
                      className="w-full p-3 rounded-xl bg-black/40 text-white border border-white/10"
                      required
                    />
                  </div>
                </div>

                {/* Schedule Date */}
                <div className="space-y-1">
                  <label className="text-sm text-white/70">Schedule Date *</label>
                  <input
                    type="date"
                    value={formData.scheduleDate}
                    onChange={(e) => setFormData({ ...formData, scheduleDate: e.target.value })}
                    className="w-full p-3 rounded-xl bg-black/40 text-white border border-white/10"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="w-full bg-primary"
                >
                  {createMutation.isPending ? "Saving..." : "Assign Workout"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* WORKOUT LIST */}
      {isLoading ? (
        <p className="text-white/50">Loading workouts...</p>
      ) : filteredWorkouts.length === 0 ? (
        <p className="text-white/50">No workouts scheduled yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredWorkouts.map((w: any) => (
            <div key={w.id} className="p-5 glass-panel rounded-xl space-y-3">

              <div className="flex justify-between items-start">
                <h3 className="text-white font-bold text-lg flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-primary" />
                  {w.exerciseName}
                </h3>
                {user?.role === "admin" && (
                  <button
                    onClick={() => {
                      if (confirm("Delete this workout?"))
                        deleteMutation.mutate({ id: w.id });
                    }}
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-white/5 rounded-lg p-2 text-center">
                  <p className="text-white/50 text-xs">Sets</p>
                  <p className="text-white font-bold">{w.sets}</p>
                </div>
                <div className="bg-white/5 rounded-lg p-2 text-center">
                  <p className="text-white/50 text-xs">Reps</p>
                  <p className="text-white font-bold">{w.reps}</p>
                </div>
              </div>

              <div className="space-y-1 text-sm">
                <p className="text-blue-400 flex items-center gap-1">
                  <User className="w-3 h-3" /> Member: {w.memberName}
                </p>
                {w.trainerName && (
                  <p className="text-yellow-400 flex items-center gap-1">
                    <User className="w-3 h-3" /> Trainer: {w.trainerName}
                  </p>
                )}
                <p className="text-white/50 flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(w.scheduleDate).toLocaleDateString()}
                </p>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}