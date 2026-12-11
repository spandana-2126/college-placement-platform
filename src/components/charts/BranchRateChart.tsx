import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

interface Props {
  data: { branch: string; rate: number }[];
  highlight?: string;
}

/** Placement rate by branch. The student's own branch is highlighted in purple. */
export function BranchRateChart({ data, highlight }: Props) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
        <XAxis dataKey="branch" tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: '#64748B', fontSize: 12 }} axisLine={false} tickLine={false} />
        <Tooltip
          formatter={(value: number) => [`${value}%`, 'Placement rate']}
          contentStyle={{ borderRadius: 12, border: '1px solid #E2E8F0' }}
        />
        <Bar dataKey="rate" radius={[8, 8, 0, 0]} barSize={36}>
          {data.map((entry) => (
            <Cell key={entry.branch} fill={entry.branch === highlight ? '#7C5CFA' : '#13294B'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
