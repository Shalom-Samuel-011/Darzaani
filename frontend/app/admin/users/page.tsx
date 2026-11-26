"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import API from "@/lib/api";
import SelectDropdown from "@/components/ui/SelectDropdown";

type AdminRole = "master-admin" | "branch-manager" | "tailor" | "customer";

interface BranchOption {
  _id: string;
  name: string;
  code: string;
}

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: AdminRole;
  branch?: string | { _id: string; name: string; code: string } | null;
}

interface UpdateRoleResponse {
  data?: {
    user?: AdminUser;
  };
}

const roleLabels: Record<AdminRole, string> = {
  "master-admin": "Master admin",
  "branch-manager": "Branch manager",
  tailor: "Tailor",
  customer: "Customer",
};

const getBranchId = (branch: AdminUser["branch"]) =>
  typeof branch === "string" ? branch : branch?._id || "";

export default function AdminUsersPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [usersError, setUsersError] = useState("");
  const [usersSearch, setUsersSearch] = useState("");
  const [usersSearchQuery, setUsersSearchQuery] = useState("");
  const [usersRole, setUsersRole] = useState<"all" | AdminRole>("all");
  const [usersBranch, setUsersBranch] = useState("all");
  const [usersPage, setUsersPage] = useState(1);
  const [usersPages, setUsersPages] = useState(0);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersRetry, setUsersRetry] = useState(0);
  const [branchesError, setBranchesError] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [roleDraft, setRoleDraft] = useState<AdminRole>("customer");
  const [roleBranchDraft, setRoleBranchDraft] = useState("");
  const [roleSaving, setRoleSaving] = useState(false);
  const [roleSaveError, setRoleSaveError] = useState("");
  const [roleSaveSuccess, setRoleSaveSuccess] = useState("");

  const openUserDetails = (adminUser: AdminUser) => {
    setSelectedUser(adminUser);
    setRoleDraft(adminUser.role);
    setRoleBranchDraft(getBranchId(adminUser.branch));
    setRoleSaveError("");
    setRoleSaveSuccess("");
  };

  const closeUserDetails = () => {
    if (roleSaving) return;
    setSelectedUser(null);
    setRoleSaveError("");
    setRoleSaveSuccess("");
  };

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login?redirect=/admin/users");
      return;
    }
    if (user.role !== "master-admin") return;

    let isCurrent = true;
    API.get("/branches")
      .then((response) => {
        if (!isCurrent) return;
        setBranches(response.data.data?.branches || []);
        setBranchesError("");
      })
      .catch((err) => {
        if (!isCurrent) return;
        const apiError = err as { response?: { data?: { message?: string } } };
        setBranchesError(apiError.response?.data?.message || "Could not load branches. Please try again.");
      });

    return () => {
      isCurrent = false;
    };
  }, [authLoading, user, router]);

  useEffect(() => {
    if (!selectedUser) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !roleSaving) {
        setSelectedUser(null);
        setRoleSaveError("");
        setRoleSaveSuccess("");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedUser, roleSaving]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setUsersSearchQuery(usersSearch.trim());
      setUsersPage(1);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [usersSearch]);

  useEffect(() => {
    if (authLoading || user?.role !== "master-admin") return;

    let isCurrent = true;
    const loadUsers = async () => {
      setUsersLoading(true);
      setUsersError("");
      try {
        const response = await API.get("/admin/users", {
          params: {
            page: usersPage,
            limit: 10,
            ...(usersRole !== "all" ? { role: usersRole } : {}),
            ...(usersBranch !== "all" ? { branch: usersBranch } : {}),
            ...(usersSearchQuery ? { search: usersSearchQuery } : {}),
          },
        });

        if (!isCurrent) return;
        setAdminUsers(response.data.data?.users || []);
        setUsersTotal(response.data.results || 0);
        setUsersPages(response.data.pages || 0);
      } catch (err) {
        if (!isCurrent) return;
        const apiError = err as { response?: { data?: { message?: string } } };
        setUsersError(apiError.response?.data?.message || "Could not load users. Please try again.");
      } finally {
        if (isCurrent) setUsersLoading(false);
      }
    };

    void loadUsers();
    return () => {
      isCurrent = false;
    };
  }, [authLoading, user, usersRetry, usersPage, usersRole, usersBranch, usersSearchQuery]);

  const handleRoleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedUser) return;

    const requiresBranch = roleDraft === "branch-manager" || roleDraft === "tailor";
    if (requiresBranch && !roleBranchDraft) {
      setRoleSaveError("Select a branch for this role.");
      return;
    }

    setRoleSaving(true);
    setRoleSaveError("");
    setRoleSaveSuccess("");
    try {
      const response = await API.patch<UpdateRoleResponse>(
        `/admin/users/${selectedUser._id}/role`,
        {
          role: roleDraft,
          ...(requiresBranch ? { branch: roleBranchDraft } : {}),
        },
      );
      const updatedUser = response.data.data?.user;
      if (!updatedUser) {
        throw new Error("The server did not return the updated account. Please refresh and try again.");
      }

      setAdminUsers((current) =>
        current.map((adminUser) => adminUser._id === updatedUser._id ? updatedUser : adminUser),
      );
      setSelectedUser(updatedUser);
      setRoleDraft(updatedUser.role);
      setRoleBranchDraft(getBranchId(updatedUser.branch));
      setRoleSaveSuccess("User role updated.");
      setUsersRetry((current) => current + 1);
    } catch (err) {
      const apiError = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      setRoleSaveError(
        apiError.response?.data?.message ||
          apiError.message ||
          "Could not update this user's role. Please try again.",
      );
    } finally {
      setRoleSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fdfcf8]">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-stone-300 border-t-orange-700" />
          <p className="text-sm text-stone-500">Verifying admin credentials...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== "master-admin") {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-[#fdfcf8] p-6">
        <div className="w-full max-w-md rounded-3xl border border-[#e8dcc8] bg-white p-8 text-center shadow-sm">
          <h1 className="font-serif text-2xl font-semibold text-stone-900">Access restricted</h1>
          <p className="mt-3 text-sm text-stone-600">User management is available to Master Administrators only.</p>
          <Link href={user ? "/admin" : "/login"} className="mt-6 inline-flex rounded-xl bg-[#873b20] px-5 py-3 text-sm font-medium text-white transition hover:bg-orange-800">
            {user ? "Return to dashboard" : "Log in"}
          </Link>
        </div>
      </div>
    );
  }

  const selectedUserBranchId = selectedUser ? getBranchId(selectedUser.branch) : "";
  const selectedUserBranchName = selectedUser
    ? typeof selectedUser.branch === "object" && selectedUser.branch
      ? selectedUser.branch.name
      : branches.find((branch) => branch._id === selectedUserBranchId)?.name || "Not assigned"
    : "";
  const roleRequiresBranch = roleDraft === "branch-manager" || roleDraft === "tailor";
  const roleHasChanges = selectedUser
    ? roleDraft !== selectedUser.role ||
      (roleRequiresBranch && roleBranchDraft !== selectedUserBranchId)
    : false;

  return (
    <div className="min-h-screen bg-[#fdfcf8] px-5 py-8 text-stone-900 sm:px-8">
      <main className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link href="/admin" className="text-sm font-medium text-orange-800 hover:underline">← Admin dashboard</Link>
            <h1 className="mt-3 font-serif text-3xl font-semibold">Users &amp; Team</h1>
            <p className="mt-1 text-sm text-stone-500">Customers, tailors, branch managers, and administrators</p>
            <p className="mt-1 text-sm text-stone-500">Select any account to review its details and update its role or branch.</p>
          </div>
          <span className="text-sm text-stone-500" aria-live="polite">
            {usersTotal} {usersTotal === 1 ? "account" : "accounts"}
          </span>
        </div>

        <section className="relative rounded-2xl border border-[#e8dcc8] bg-white shadow-sm">
          <div className="grid gap-3 rounded-t-2xl border-b border-[#eee5d7] bg-[#fffdf8] p-4 sm:grid-cols-2 lg:grid-cols-[minmax(220px,1fr)_200px_220px]">
            <label className="flex items-center gap-2 rounded-xl border border-[#e8dcc8] bg-white px-3.5 py-2.5 text-stone-500">
              <Search className="h-4 w-4 shrink-0" />
              <span className="sr-only">Search users by name, email, or phone</span>
              <input
                value={usersSearch}
                onChange={(event) => setUsersSearch(event.target.value)}
                placeholder="Search name, email, phone"
                className="w-full bg-transparent text-sm text-stone-800 outline-none placeholder:text-stone-400"
              />
            </label>
            <SelectDropdown
              label="Filter by user role"
              value={usersRole}
              options={[
                { value: "all", label: "All roles" },
                ...Object.entries(roleLabels).map(([role, label]) => ({ value: role, label })),
              ]}
              onChange={(value) => {
                setUsersRole(value as "all" | AdminRole);
                setUsersPage(1);
              }}
            />
            <SelectDropdown
              label="Filter by branch"
              value={usersBranch}
              options={[
                { value: "all", label: "All branches" },
                ...branches.map((branch) => ({ value: branch._id, label: branch.name })),
              ]}
              onChange={(value) => {
                setUsersBranch(value);
                setUsersPage(1);
              }}
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px]">
              <thead className="bg-[#fdfcf8]">
                <tr>
                  {["Name", "Email", "Phone", "Role", "Branch"].map((heading) => (
                    <th key={heading} className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-stone-500">{heading}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee5d7]">
                {usersLoading ? (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-stone-500">Loading accounts...</td></tr>
                ) : usersError ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center">
                      <p role="alert" className="text-sm text-red-700">{usersError}</p>
                      <button type="button" onClick={() => setUsersRetry((count) => count + 1)} className="mt-3 rounded-lg border border-[#e8dcc8] px-4 py-2 text-sm font-medium text-stone-700 hover:bg-[#fdfcf8]">Try again</button>
                    </td>
                  </tr>
                ) : adminUsers.length ? (
                  adminUsers.map((adminUser) => {
                    const assignedBranch = typeof adminUser.branch === "object" ? adminUser.branch : null;
                    return (
                      <tr key={adminUser._id} onClick={() => openUserDetails(adminUser)} className="cursor-pointer transition-colors hover:bg-[#fdfcf8]">
                        <td className="px-6 py-4 text-sm font-medium text-stone-900">
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              openUserDetails(adminUser);
                            }}
                            aria-label={`View details for ${adminUser.name}`}
                            className="text-left hover:text-orange-800 hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-600"
                          >
                            {adminUser.name}
                          </button>
                        </td>
                        <td className="px-6 py-4 text-sm text-stone-600">{adminUser.email}</td>
                        <td className="px-6 py-4 text-sm text-stone-600">{adminUser.phone || "—"}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-full bg-orange-50 px-2.5 py-1 text-xs font-medium text-orange-900">{roleLabels[adminUser.role]}</span>
                        </td>
                        <td className="px-6 py-4 text-sm text-stone-600">{assignedBranch ? `${assignedBranch.name} (${assignedBranch.code})` : "Unassigned"}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={5} className="px-6 py-12 text-center text-sm text-stone-500">No accounts match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {!usersLoading && !usersError && usersPages > 1 && (
            <div className="flex items-center justify-between border-t border-[#eee5d7] px-5 py-3">
              <p className="text-xs text-stone-500">Page {usersPage} of {usersPages} · 10 accounts per page</p>
              <div className="flex gap-2">
                <button type="button" aria-label="Previous users page" disabled={usersPage <= 1} onClick={() => setUsersPage((page) => Math.max(1, page - 1))} className="rounded-lg border border-[#e8dcc8] p-2 text-stone-600 hover:bg-[#fdfcf8] disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button type="button" aria-label="Next users page" disabled={usersPage >= usersPages} onClick={() => setUsersPage((page) => Math.min(usersPages, page + 1))} className="rounded-lg border border-[#e8dcc8] p-2 text-stone-600 hover:bg-[#fdfcf8] disabled:cursor-not-allowed disabled:opacity-40">
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
      {selectedUser && (
        <div
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-stone-950/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeUserDetails();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="user-details-title"
            className="my-auto max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-[#e8dcc8] bg-[#fffdf8] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-[#e8dcc8] bg-[#fffdf8]/95 px-6 py-5 backdrop-blur">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-orange-800">User account</p>
                <h2 id="user-details-title" className="mt-1 font-serif text-2xl text-stone-900">{selectedUser.name}</h2>
                <p className="mt-1 text-sm text-stone-500">Review account details and manage role access.</p>
              </div>
              <button
                type="button"
                aria-label="Close user details"
                disabled={roleSaving}
                onClick={closeUserDetails}
                className="rounded-full p-2 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900 disabled:opacity-50"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 p-6 sm:grid-cols-2">
              {[
                ["Email", selectedUser.email],
                ["Phone", selectedUser.phone || "Not provided"],
                ["Current role", roleLabels[selectedUser.role]],
                ["Current branch", selectedUserBranchName],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-[#eee5d7] bg-white p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
                  <p className="mt-1 break-words text-sm font-medium text-stone-800">{value}</p>
                </div>
              ))}
            </div>

            {selectedUser.role === "master-admin" ? (
              <p className="mx-6 mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                Master Admin roles cannot be changed from this screen.
              </p>
            ) : (
              <form onSubmit={handleRoleSubmit} className="space-y-5 border-t border-[#eee5d7] p-6">
                <div>
                  <span className="mb-1.5 block text-sm font-medium text-stone-700">New role</span>
                  <SelectDropdown
                    label="New role"
                    value={roleDraft}
                    onChange={(value) => {
                      setRoleDraft(value);
                      setRoleSaveError("");
                      setRoleSaveSuccess("");
                    }}
                    disabled={roleSaving}
                    options={Object.entries(roleLabels).map(([value, label]) => ({ value: value as AdminRole, label }))}
                  />
                </div>

                {roleDraft === "master-admin" && (
                  <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
                    Master Admin grants platform-wide access. Assign this role only to trusted administrators.
                  </p>
                )}

                {roleRequiresBranch && (
                  <div>
                    <span className="mb-1.5 block text-sm font-medium text-stone-700">Assigned branch</span>
                    <SelectDropdown
                      label="Assigned branch"
                      value={roleBranchDraft}
                      onChange={(value) => {
                        setRoleBranchDraft(value);
                        setRoleSaveError("");
                        setRoleSaveSuccess("");
                      }}
                      disabled={roleSaving || Boolean(branchesError)}
                      placeholder="Select a branch"
                      options={branches.map((branch) => ({ value: branch._id, label: `${branch.name} (${branch.code})` }))}
                    />
                    {branchesError ? (
                      <span role="alert" className="mt-1.5 block text-xs text-red-700">{branchesError}</span>
                    ) : branches.length === 0 ? (
                      <span className="mt-1.5 block text-xs text-stone-500">No branches are available. Add a branch before assigning this role.</span>
                    ) : null}
                  </div>
                )}

                {roleSaveError && (
                  <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{roleSaveError}</p>
                )}
                {roleSaveSuccess && (
                  <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{roleSaveSuccess}</p>
                )}

                <div className="flex flex-col-reverse justify-end gap-3 border-t border-[#eee5d7] pt-5 sm:flex-row">
                  <button
                    type="button"
                    disabled={roleSaving}
                    onClick={closeUserDetails}
                    className="rounded-xl border border-[#e8dcc8] px-5 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-white disabled:opacity-50"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    disabled={roleSaving || !roleHasChanges || (roleRequiresBranch && (!roleBranchDraft || Boolean(branchesError)))}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#873b20] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {roleSaving && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                    {roleSaving ? "Saving role..." : "Save role"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
