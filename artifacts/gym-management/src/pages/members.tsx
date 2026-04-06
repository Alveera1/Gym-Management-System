import React, { useState } from "react";
import {
  useGetMembers,
  useCreateMember,
  useUpdateMember,
  useDeleteMember,
  useGetTrainers,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const PLANS = ["basic", "standard", "premium"] as const;
const GENDERS = ["male", "female", "other"] as const;
const STATUSES = ["active", "expired", "suspended"] as const;

const defaultForm = {
  name: "",
  phone: "",
  age: "",
  gender: "male",
  membershipPlan: "basic",
  joinDate: new Date().toISOString().split("T")[0],
  status: "active",
  assignedTrainerId: "",
};

export default function Members() {
  const queryClient = useQueryClient();
  const { data: members = [], isLoading } = useGetMembers();
  const { data: trainers = [] } = useGetTrainers();

  const [form, setForm] = useState(defaultForm);
  const [editingMember, setEditingMember] = useState<any>(null);

  const set = (field: string, value: string) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  // CREATE
  const createMutation = useCreateMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries();
        setForm(defaultForm);
      },
      onError: (err: any) => {
        console.error("Create error:", err?.response?.data);
        alert("Failed to add member. Check console for details.");
      },
    },
  });

  // UPDATE
  const updateMutation = useUpdateMember({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries();
        setEditingMember(null);
        setForm(defaultForm);
      },
      onError: (err: any) => {
        console.error("Update error:", err?.response?.data);
        alert("Failed to update member.");
      },
    },
  });

  // DELETE
  const deleteMutation = useDeleteMember({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries(),
    },
  });

  const buildPayload = () => ({
    name: form.name,
    phone: form.phone,
    age: parseInt(form.age),
    gender: form.gender as any,
    membershipPlan: form.membershipPlan as any,
    //joinDate: new Date(form.joinDate),
    joinDate: form.joinDate, // just send the string "2026-03-29"
    status: form.status as any,
    assignedTrainerId: form.assignedTrainerId
      ? parseInt(form.assignedTrainerId)
      : undefined,
  });

  const handleAdd = () => {
    if (!form.name || !form.phone || !form.age || !form.joinDate) {
      alert("Please fill all required fields");
      return;
    }
    const age = parseInt(form.age);
    if (age < 1 || age > 100) {
      alert("Please enter a valid age between 1 and 100");
      return;
    }
    createMutation.mutate({ data: buildPayload() });
  };

  const handleEdit = (member: any) => {
    setEditingMember(member);
    setForm({
      name: member.name ?? "",
      phone: member.phone ?? "",
      age: String(member.age ?? ""),
      gender: member.gender ?? "male",
      membershipPlan: member.membershipPlan ?? "basic",
      joinDate: member.joinDate?.split("T")[0] ?? new Date().toISOString().split("T")[0],
      status: member.status ?? "active",
      assignedTrainerId: member.assignedTrainerId ? String(member.assignedTrainerId) : "",
    });
  };

  const handleUpdate = () => {
    updateMutation.mutate({
      id: editingMember.id,
      data: buildPayload(),
    });
  };

  const handleDelete = (id: number) => {
    if (!confirm("Delete this member?")) return;
    deleteMutation.mutate({ id });
  };

  const handleCancel = () => {
    setEditingMember(null);
    setForm(defaultForm);
  };

  return (
    <div className="space-y-6 p-4 sm:p-6">

      {/* HEADER */}
      <h1 className="text-2xl sm:text-3xl font-bold text-white">Members</h1>

      {/* FORM */}
      <div className="glass-panel p-6 rounded-2xl space-y-4">
        <h2 className="text-white font-semibold text-lg">
          {editingMember ? "Edit Member" : "Add Member"}
        </h2>

        {/* Row 1 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Name *"
            className="w-full p-3 rounded bg-black/40 text-white"
          />
          <input
            value={form.phone}
            onChange={(e) => set("phone", e.target.value)}
            placeholder="Phone *"
            className="w-full p-3 rounded bg-black/40 text-white"
          />
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            value={form.age}
            onChange={(e) => set("age", e.target.value)}
            placeholder="Age *"
            type="number"
            min="1"
            max="100"
            className="w-full p-3 rounded bg-black/40 text-white"
          />
          <input
            value={form.joinDate}
            onChange={(e) => set("joinDate", e.target.value)}
            placeholder="Join Date *"
            type="date"
            className="w-full p-3 rounded bg-black/40 text-white"
          />
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <select
            value={form.gender}
            onChange={(e) => set("gender", e.target.value)}
            className="w-full p-3 rounded bg-black/40 text-white"
          >
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={form.membershipPlan}
            onChange={(e) => set("membershipPlan", e.target.value)}
            className="w-full p-3 rounded bg-black/40 text-white"
          >
            {PLANS.map((p) => (
              <option key={p} value={p}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={form.status}
            onChange={(e) => set("status", e.target.value)}
            className="w-full p-3 rounded bg-black/40 text-white"
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Trainer Dropdown */}
        <select
          value={form.assignedTrainerId}
          onChange={(e) => set("assignedTrainerId", e.target.value)}
          className="w-full p-3 rounded bg-black/40 text-white"
        >
          <option value="">No Trainer (optional)</option>
          {trainers.map((t: any) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>

        {/* Buttons */}
        {editingMember ? (
          <div className="flex gap-3">
            <button
              onClick={handleUpdate}
              disabled={updateMutation.isPending}
              className="bg-green-500 px-4 py-2 rounded text-white disabled:opacity-50"
            >
              {updateMutation.isPending ? "Updating..." : "Update"}
            </button>
            <button onClick={handleCancel} className="text-red-400">
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={handleAdd}
            disabled={createMutation.isPending}
            className="bg-blue-500 px-4 py-2 rounded text-white disabled:opacity-50"
          >
            {createMutation.isPending ? "Adding..." : "Add Member"}
          </button>
        )}
      </div>

      {/* LIST */}
      <div className="glass-panel p-6 rounded-2xl">
        {isLoading ? (
          <p className="text-white/50">Loading...</p>
        ) : members.length === 0 ? (
          <p className="text-white/50">No members yet</p>
        ) : (
          <div className="space-y-4">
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
                    {m.assignedTrainerName ? ` · Trainer: ${m.assignedTrainerName}` : ""}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => handleEdit(m)} className="text-blue-400">
                    Edit
                  </button>
                  <button onClick={() => handleDelete(m.id)} className="text-red-400">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}