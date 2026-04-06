import React from "react";
import { useAuth } from "@/lib/auth-context";
import { useGetMembers, useGetWorkouts } from "@workspace/api-client-react";

export default function TrainerPanel() {
  const { user } = useAuth();

  // ✅ user.trainerId is the trainer's record ID in the trainers table
  const trainerId = user?.trainerId;

  // Fetch only members assigned to this trainer
  const { data: members = [], isLoading: loadingMembers } = useGetMembers(
    { trainerId: String(trainerId) },
    { query: { enabled: !!trainerId } }
  );

  // Fetch only workouts assigned to this trainer
  const { data: workouts = [], isLoading: loadingWorkouts } = useGetWorkouts(
    { trainerId: trainerId },
    { query: { enabled: !!trainerId } }
  );

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Trainer Dashboard
        </h1>
        <p className="text-white/50 mt-1">Welcome, {user?.name}</p>
      </div>

      {/* ASSIGNED MEMBERS */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h2 className="text-white font-semibold text-lg">My Assigned Members</h2>

        {loadingMembers ? (
          <p className="text-white/50">Loading members...</p>
        ) : members.length === 0 ? (
          <p className="text-white/50">No members assigned to you yet</p>
        ) : (
          <div className="space-y-3">
            {members.map((m: any) => (
              <div
                key={m.id}
                className="flex justify-between items-center p-4 bg-white/5 rounded"
              >
                <div className="space-y-1">
                  <p className="text-white font-medium">{m.name}</p>
                  <p className="text-gray-400 text-sm">{m.phone} · Age {m.age}</p>
                  <p className="text-gray-400 text-sm">
                    {m.membershipPlan} · {m.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* WORKOUT SCHEDULES */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h2 className="text-white font-semibold text-lg">Workout Schedules</h2>

        {loadingWorkouts ? (
          <p className="text-white/50">Loading workouts...</p>
        ) : workouts.length === 0 ? (
          <p className="text-white/50">No workout schedules assigned yet</p>
        ) : (
          <div className="space-y-3">
            {workouts.map((w: any) => (
              <div
                key={w.id}
                className="p-4 bg-white/5 rounded space-y-1"
              >
                <p className="text-white font-medium">{w.exerciseName}</p>
                <p className="text-gray-400 text-sm">Member: {w.memberName}</p>
                <p className="text-gray-400 text-sm">
                  Sets: {w.sets} · Reps: {w.reps}
                </p>
                <p className="text-gray-400 text-sm">
                  Date: {new Date(w.scheduleDate).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}