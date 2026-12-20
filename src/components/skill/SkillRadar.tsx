// The 7-axis competency radar, shared by the student's Peta Kompetensi and Hubin's student detail.
import React from 'react';
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip } from 'recharts';

export type RadarPoint = { axis: string; full: string; score: number; prev: number; target: number };

const SkillRadar: React.FC<{ data: RadarPoint[]; showPrev?: boolean; showTarget?: boolean; radius?: string }> = ({ data, showPrev, showTarget, radius = '70%' }) => (
  <ResponsiveContainer>
    <RadarChart data={data} outerRadius={radius}>
      <PolarGrid stroke="#E4E4E7" />
      <PolarAngleAxis dataKey="axis" tick={{ fontSize: 12, fill: '#71717A' }} />
      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
      <Tooltip
        formatter={(v, name) => [v, name === 'score' ? 'Skor' : name === 'prev' ? 'Kuesioner lalu' : 'Target rencana']}
        labelFormatter={(_, pl) => pl?.[0]?.payload.full}
        contentStyle={{ borderRadius: 12, border: '1px solid #E4E4E7', fontSize: 12 }}
      />
      {showPrev && <Radar dataKey="prev" stroke="#A1A1AA" strokeWidth={1} fill="none" isAnimationActive={false} />}
      {showTarget && <Radar dataKey="target" stroke="#18181B" strokeWidth={1.5} strokeDasharray="4 4" fill="none" isAnimationActive={false} />}
      <Radar dataKey="score" stroke="#E52535" strokeWidth={2} fill="#E52535" fillOpacity={0.12} dot={{ r: 3.5, fill: '#E52535', strokeWidth: 0 }} />
    </RadarChart>
  </ResponsiveContainer>
);

export default SkillRadar;
