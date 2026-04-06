import React from 'react';
import { useGetDashboardStats } from '@workspace/api-client-react';
import { 
  Users, 
  Dumbbell, 
  UserCheck, 
  UserX, 
  Activity, 
  AlertTriangle,
  ClipboardCheck,
  BarChart2
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const cards = [
    { title: 'Total Members', value: stats?.totalMembers || 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-400/10' },
    { title: 'Active Trainers', value: stats?.totalTrainers || 0, icon: Dumbbell, color: 'text-primary', bg: 'bg-primary/10' },
    { title: 'Present Today', value: stats?.presentToday || 0, icon: UserCheck, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { title: 'Absent Today', value: stats?.absentToday || 0, icon: UserX, color: 'text-rose-400', bg: 'bg-rose-400/10' },
    { title: 'Active Memberships', value: stats?.activeMembers || 0, icon: Activity, color: 'text-violet-400', bg: 'bg-violet-400/10' },
    { title: 'Expired Memberships', value: stats?.expiredMemberships || 0, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-400/10' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white">Overview</h1>
        <p className="text-muted-foreground mt-1">Welcome back. Here's what's happening at NeonFit today.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="glass-panel p-6 rounded-2xl relative overflow-hidden group hover:border-primary/30 transition-colors"
          >
            {/* Background glow effect on hover */}
            <div className={`absolute -right-12 -top-12 w-32 h-32 rounded-full ${card.bg} blur-3xl group-hover:scale-150 transition-transform duration-500`} />
            
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground mb-1">{card.title}</p>
                <h3 className="text-4xl font-display font-bold text-white">{card.value}</h3>
              </div>
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg} border border-white/5`}>
                <card.icon className={`w-6 h-6 ${card.color}`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <span className="w-2 h-6 bg-primary rounded-full"></span>
            Quick Actions
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <a href="/members" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-primary/10 hover:border-primary/30 transition-all text-center flex flex-col items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <span className="font-medium text-sm text-white/80">Manage Members</span>
            </a>
            <a href="/attendance" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-emerald-500/10 hover:border-emerald-500/30 transition-all text-center flex flex-col items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <ClipboardCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="font-medium text-sm text-white/80">Mark Attendance</span>
            </a>
            <a href="/trainers" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-violet-500/10 hover:border-violet-500/30 transition-all text-center flex flex-col items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-violet-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Dumbbell className="w-5 h-5 text-violet-400" />
              </div>
              <span className="font-medium text-sm text-white/80">Manage Trainers</span>
            </a>
            <a href="/reports" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:bg-amber-500/10 hover:border-amber-500/30 transition-all text-center flex flex-col items-center gap-3 group">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <BarChart2 className="w-5 h-5 text-amber-400" />
              </div>
              <span className="font-medium text-sm text-white/80">View Reports</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}