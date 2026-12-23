"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, Trash2, UserPlus } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function AdminOperatorsPage() {
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [creating, setCreating] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [vehicleCode, setVehicleCode] = useState("");

  async function loadOperators() {
    setLoading(true);
    try {
      const res = await apiFetch("/operators");
      setOperators(res.operators || []);
    } catch (err) {
      toast.error(err.message || "Failed to load operators");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOperators();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    try {
      await apiFetch("/operators", {
        method: "POST",
        body: {
          name: name.trim(),
          email: email.trim(),
          password,
          phone: phone.trim(),
          vehicleCode: vehicleCode.trim(),
        },
      });
      toast.success("Operator account created and ready for login.");
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setVehicleCode("");
      setShowForm(false);
      await loadOperators();
    } catch (err) {
      toast.error(err.message || "Failed to create operator");
    } finally {
      setCreating(false);
    }
  }

  async function toggleStatus(op) {
    try {
      await apiFetch(`/operators/${op.id || op._id}`, {
        method: "PATCH",
        body: { isActive: op.isActive === false },
      });
      toast.success("Operator status updated.");
      await loadOperators();
    } catch (err) {
      toast.error(err.message || "Failed to update operator");
    }
  }

  async function handleDelete(op) {
    if (
      !window.confirm(
        `Remove operator "${op.name}"? If they have existing collection records, they will be deactivated instead.`
      )
    ) {
      return;
    }
    try {
      const res = await apiFetch(`/operators/${op.id || op._id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Operator updated.");
      await loadOperators();
    } catch (err) {
      toast.error(err.message || "Failed to delete operator");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-heading text-2xl font-bold text-foreground">
            Manage Field Operators
          </h1>
          <p className="text-sm text-muted-foreground">
            Provision operator accounts, assign vehicles, and track completed
            pickups.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-container"
        >
          <UserPlus className="h-4 w-4" />
          <span>{showForm ? "Close Form" : "Add Operator"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-3"
        >
          <input
            type="text"
            required
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Initial Password (min 6)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm"
          />
          <input
            type="text"
            placeholder="Vehicle Code (e.g. CL-TRK-04)"
            value={vehicleCode}
            onChange={(e) => setVehicleCode(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 font-mono text-sm"
          />
          <button
            type="submit"
            disabled={creating}
            className="h-10 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary-container disabled:opacity-50"
          >
            {creating ? "Creating..." : "Create Operator"}
          </button>
        </form>
      )}

      <section className="overflow-hidden rounded-lg border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-8 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading operators...</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-surface-low text-xs font-semibold text-muted-foreground">
                  <th className="px-5 py-3">Operator</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Phone</th>
                  <th className="px-5 py-3 text-right">Completed</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {operators.map((op) => {
                  const active = op.isActive !== false;
                  return (
                    <tr key={op.id || op._id} className="hover:bg-surface-low/60">
                      <td className="px-5 py-3">
                        <p className="font-medium text-foreground">{op.name}</p>
                        <p className="text-xs text-muted-foreground">{op.email}</p>
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-primary">
                        {op.vehicleCode || "—"}
                      </td>
                      <td className="px-5 py-3 font-mono text-xs text-muted-foreground">
                        {op.phone || "—"}
                      </td>
                      <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums">
                        {op.completedPickups ?? 0}
                      </td>
                      <td className="px-5 py-3">
                        <span
                          className={
                            active
                              ? "rounded bg-success-container px-2 py-0.5 font-mono text-[11px] font-semibold text-on-success-container"
                              : "rounded bg-destructive/15 px-2 py-0.5 font-mono text-[11px] font-semibold text-destructive"
                          }
                        >
                          {active ? "ACTIVE" : "DISABLED"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleStatus(op)}
                            className="rounded border border-border px-3 py-1 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                          >
                            {active ? "Deactivate" : "Activate"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(op)}
                            aria-label={`Delete ${op.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded border border-destructive/30 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {operators.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-5 py-8 text-center text-sm text-muted-foreground"
                    >
                      No operators provisioned yet. Click &ldquo;Add Operator&rdquo;
                      above to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
