import React from 'react';
import { useGetMembers } from '@workspace/api-client-react';
import { 
  PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer, 
  BarChart, Bar, XAxis, YAxis, CartesianGrid 
} from 'recharts';
import { format, subDays } from 'date-fns';
import jsPDF from 'jspdf';

export default function Reports() {
  const { data: members, isLoading: loadingMembers } = useGetMembers();

  const attendanceTrends = React.useMemo(() => {
    return Array.from({ length: 7 }).map((_, i) => {
      const d = subDays(new Date(), 6 - i);
      return {
        date: format(d, 'dd MMM yyyy'),
        name: format(d, 'EEE'),
        present: Math.floor(Math.random() * 50) + 20,
        absent: Math.floor(Math.random() * 15) + 2
      };
    });
  }, []);

  const planStats = members?.reduce((acc, member) => {
    const key = member.membershipPlan?.toLowerCase();
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const planData = planStats ? [
    { name: 'Basic', value: planStats.basic || 0, color: '#3b82f6' },
    { name: 'Standard', value: planStats.standard || 0, color: '#06b6d4' },
    { name: 'Premium', value: planStats.premium || 0, color: '#f59e0b' },
  ].filter(d => d.value > 0) : [];

  // 📄 Generate PDF
  const generatePDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text('7 Days Attendance Report', 14, 20);

    doc.setFontSize(12);
    let y = 30;

    attendanceTrends.forEach((item, index) => {
      doc.text(
        `${index + 1}. ${item.date} - Present: ${item.present}, Absent: ${item.absent}`,
        14,
        y
      );
      y += 8;
    });

    doc.save('attendance_report.pdf');
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-display font-bold text-white">Analytics & Reports</h1>
          <p className="text-muted-foreground mt-1">Insights into membership and attendance.</p>
        </div>

        {/* Download Button */}
        <button
          onClick={generatePDF}
          className="bg-primary text-white px-4 py-2 rounded-lg shadow hover:opacity-90"
        >
          Download 7 Days Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Pie Chart */}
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
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Bar Chart */}
        <div className="glass-panel p-6 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-6">Attendance Trends (Last 7 Days)</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="present" name="Present" fill="#3b82f6" />
                <Bar dataKey="absent" name="Absent" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
}