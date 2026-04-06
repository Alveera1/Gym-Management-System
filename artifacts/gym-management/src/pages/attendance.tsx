import React, { useState } from "react";
import {
  useGetAttendance,
  useMarkAttendance,
  useDeleteAttendance,
  useGetMembers,
  getGetAttendanceQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

export default function Attendance() {
  const [date, setDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedMemberId, setSelectedMemberId] = useState("");

  const queryClient = useQueryClient();

  const { data: attendance = [], isLoading } = useGetAttendance({ date });
  const { data: members = [] } = useGetMembers();

  // ✅ MARK ATTENDANCE
  const markMutation = useMarkAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getGetAttendanceQueryKey({ date }),
        });
        setSelectedMemberId("");
      },
      onError: (err: any) => {
        console.error("ERROR:", err);
        alert(
          err?.response?.data?.message ||
          "Failed to mark attendance"
        );
      },
    },
  });

  // ✅ DELETE
  const deleteMutation = useDeleteAttendance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: getGetAttendanceQueryKey({ date }),
        });
      },
    },
  });

  // ✅ HANDLE MARK
  const handleMark = (status: "present" | "absent") => {
    if (!selectedMemberId) {
      alert("Please select a member!");
      return;
    }

    const payload = {
      memberId: Number(selectedMemberId), // 🔥 try member_id if backend error
      date: new Date(date).toISOString(), // 🔥 safest format
      status,
    };

    console.log("SENDING:", payload);

    markMutation.mutate({ data: payload });
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* HEADER */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Attendance
        </h1>
        <p className="text-muted-foreground mt-1 text-sm">
          Track member attendance
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* LEFT PANEL */}
        <div className="glass-panel p-6 rounded-2xl space-y-4">

          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full p-3 rounded bg-black/40 text-white"
          />

          <select
            value={selectedMemberId}
            onChange={(e) => setSelectedMemberId(e.target.value)}
            className="w-full p-3 rounded bg-black/40 text-white"
          >
            <option value="">Select Member</option>
            {members.map((m: any) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleMark("present")}
              className="bg-green-500/20 text-green-400 p-2 rounded"
            >
              Present
            </button>

            <button
              onClick={() => handleMark("absent")}
              className="bg-red-500/20 text-red-400 p-2 rounded"
            >
              Absent
            </button>
          </div>

        </div>

        {/* RIGHT PANEL */}
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl">

          {isLoading ? (
            <p className="text-white/50">Loading...</p>
          ) : attendance.length === 0 ? (
            <p className="text-white/50">No records</p>
          ) : (
            attendance.map((a: any) => (
              <div
                key={a.id}
                className="flex justify-between p-3 border-b border-white/10"
              >
                <div>
                  <p className="text-white">{a.memberName}</p>
                  <p
                    className={
                      a.status === "present"
                        ? "text-green-400"
                        : "text-red-400"
                    }
                  >
                    {a.status}
                  </p>
                </div>

                <button
                  onClick={() => deleteMutation.mutate({ id: a.id })}
                  className="text-red-400"
                >
                  Delete
                </button>
              </div>
            ))
          )}

        </div>

      </div>
    </div>
  );
}