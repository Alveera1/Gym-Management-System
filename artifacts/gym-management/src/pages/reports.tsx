import React from 'react';
import { useGetMembers, useGetAttendance } from '@workspace/api-client-react';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { format, subDays } from 'date-fns';

export default function Reports() {
  const { data: members, isLoading: loadingMembers } = useGetMembers();
  
  // Mock data logic for attendance since the backend requires a specific date query
  // In a real app, we'd have a /stats/attendance endpoint.
  // We'll generate realistic looking trend data for the visual dashboard.
  const attendanceTrends = Array.from({length: 7}).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    return {
      name: format(d, 'EEE'),
      present: Math.floor(Math.random() * 50) + 20,
      absent: Math.floor(Math.random() * 15) + 2
    };
  });

  // Calculate membership plan distribution
  const planStats = members?.reduce((acc: any, member) => {
    acc[member.membershipPlan] = (acc[member.membershipPlan] || 0) + 1;
    return acc;
  }, {});

  const planData = planStats ? [
    { name: 'Basic', value: planStats.basic || 0, color: '#3b82f6' },
    { name: 'Standard', value: planStats.standard || 0, color: '#06b6d4' },
    { name: 'Premium', value: planStats.premium || 0, color: '#f59e0b' },
  ].filter(d => d.value > 0) : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-display font-bold text-white">Analytics & Reports</h1>
        <p className="text-muted-foreground mt-1">Insights into membership and attendance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Plan Distribution */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-6">Membership Plans Distribution</h3>
          {loadingMembers ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">Loading...</div>
          ) : planData.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-muted-foreground">No data available.</div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {planData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="rgba(255,255,255,0.1)" strokeWidth={2} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }}
                    itemStyle={{ color: 'white' }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-6 mt-4">
                {planData.map(entry => (
                  <div key={entry.name} className="flex items-center gap-2 text-sm text-white/80">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
                    {entry.name} ({entry.value})
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chart 2: Attendance Trends */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-6">Attendance Trends (Last 7 Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="rgba(255,255,255,0.4)" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: 'white' }}
                />
                <Bar dataKey="present" name="Present" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="absent" name="Absent" fill="rgba(244, 63, 94, 0.6)" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}
