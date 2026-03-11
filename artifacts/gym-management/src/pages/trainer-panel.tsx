import React from 'react';
import { useAuth } from '@/lib/auth-context';
import { useGetWorkouts } from '@workspace/api-client-react';
import { Dumbbell, Calendar, Clock, User } from 'lucide-react';
import { format } from 'date-fns';

export default function TrainerPanel() {
  const { user } = useAuth();
  
  // Fetch workouts specifically assigned to this trainer
  const { data: workouts, isLoading } = useGetWorkouts(
    user?.trainerId ? { trainerId: user.trainerId } : undefined
  );

  // Group workouts by date for a schedule view
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayWorkouts = workouts?.filter(w => w.scheduleDate.split('T')[0] === today) || [];
  const upcomingWorkouts = workouts?.filter(w => w.scheduleDate.split('T')[0] > today) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white">My Panel</h1>
        <p className="text-muted-foreground mt-1">Manage your assigned sessions and clients.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Today's Schedule */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="w-2 h-6 bg-primary rounded-full"></span>
              Today's Sessions
            </h2>
            <span className="text-primary font-medium">{format(new Date(), 'EEEE, MMM d')}</span>
          </div>

          {isLoading ? (
            <div className="text-center p-8">Loading schedule...</div>
          ) : todayWorkouts.length === 0 ? (
            <div className="glass-panel p-12 rounded-2xl flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-medium text-white mb-1">No sessions today</h3>
              <p className="text-muted-foreground text-sm">Enjoy your free time or check upcoming schedules.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {todayWorkouts.map(workout => (
                <div key={workout.id} className="glass-panel p-5 rounded-2xl flex items-center gap-6 border-l-4 border-l-primary hover:bg-white/[0.03] transition-colors">
                  <div className="flex flex-col items-center justify-center min-w-[80px] px-4 border-r border-white/10">
                    <Clock className="w-6 h-6 text-primary mb-1" />
                    <span className="text-xs font-bold text-muted-foreground uppercase">Session</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-bold text-white">{workout.exerciseName}</h3>
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      <span className="flex items-center gap-1.5 text-white/80">
                        <User className="w-4 h-4 text-blue-400" /> {workout.memberName}
                      </span>
                      <span className="flex items-center gap-1.5 text-white/80">
                        <Dumbbell className="w-4 h-4 text-amber-400" /> {workout.sets}x{workout.reps}
                      </span>
                    </div>
                  </div>
                  <button className="hidden sm:block px-4 py-2 rounded-lg bg-primary/10 text-primary font-medium hover:bg-primary/20 transition-colors">
                    View Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming */}
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <h2 className="text-xl font-bold text-white">Upcoming</h2>
          </div>
          
          <div className="glass-panel p-2 rounded-2xl h-[400px] overflow-y-auto custom-scrollbar">
            {upcomingWorkouts.length === 0 ? (
               <div className="p-8 text-center text-muted-foreground text-sm">No upcoming sessions.</div>
            ) : (
              <div className="space-y-2">
                {upcomingWorkouts.map(workout => (
                  <div key={workout.id} className="p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                    <p className="text-xs font-bold text-primary mb-1">{format(new Date(workout.scheduleDate), 'MMM d, yyyy')}</p>
                    <p className="font-medium text-white truncate">{workout.exerciseName}</p>
                    <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                      <User className="w-3 h-3" /> {workout.memberName}
                    </p>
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
