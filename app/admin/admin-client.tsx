"use client";

import { useQuery } from "@tanstack/react-query";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MetricCard } from "@/components/MetricCard";
import { DateText } from "@/components/DateText";
import { apiClient } from "@/services/api-client";
import styles from "../dashboard/dashboard.module.css";

type AnyRecord = Record<string, any>;

export function AdminClient({
  users,
  payments,
  attendance
}: {
  users: AnyRecord[];
  payments: AnyRecord[];
  attendance: AnyRecord[];
}) {
  const analytics = useQuery({
    queryKey: ["admin-analytics"],
    queryFn: () => apiClient<{ metrics: AnyRecord; monthlyRevenue: AnyRecord[] }>("/api/admin/analytics")
  });

  const metrics = analytics.data?.metrics || {
    users: users.length,
    trainers: users.filter((user) => user.role === "TRAINER").length,
    activeSubscriptions: 0,
    revenue: payments.reduce((sum, payment) => sum + Number(payment.amount), 0),
    attendance: attendance.filter((item) => item.type === "CHECK_IN").length
  };
  const chartData = analytics.data?.monthlyRevenue || [];

  return (
    <>
      <div className={styles.header}>
        <div>
          <span className="eyebrow">Admin analytics</span>
          <h1>Operations command center</h1>
          <p className="muted">Monitor members, trainers, attendance, payments, and revenue trends.</p>
        </div>
      </div>

      <div className={styles.metrics}>
        <MetricCard label="Users" value={metrics.users} hint="All roles" />
        <MetricCard label="Trainers" value={metrics.trainers} hint="Coach profiles" />
        <MetricCard label="Active memberships" value={metrics.activeSubscriptions} hint="Unexpired" />
        <MetricCard label="Revenue" value={`₹${Number(metrics.revenue).toLocaleString("en-IN")}`} hint="Paid invoices" />
      </div>

      <section className={styles.panel}>
        <h2>Revenue trend</h2>
        <div style={{ width: "100%", height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--line)" />
              <XAxis dataKey="label" stroke="var(--muted)" />
              <YAxis stroke="var(--muted)" />
              <Tooltip />
              <Bar dataKey="total" fill="var(--brand)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className={styles.grid2}>
        <section className={styles.panel} id="users">
          <h2>Users</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td>{user.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className={styles.panel} id="payments">
          <h2>Payments</h2>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>User</th>
                <th>Purpose</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{payment.user.name}</td>
                  <td>{payment.purpose}</td>
                  <td>₹{Number(payment.amount).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <section className={styles.panel} id="attendance">
        <h2>Attendance monitor</h2>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Member</th>
              <th>Type</th>
              <th>Checked at</th>
            </tr>
          </thead>
          <tbody>
            {attendance.map((item) => (
              <tr key={item.id}>
                <td>{item.user.name}</td>
                <td>{item.type}</td>
                <td><DateText value={item.checkedAt} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
