import { memo } from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatAxisTime, formatDateTime } from '../../utils/formatters';

const AXIS = { fontSize: 11, fill: '#6b7280' };

// Male vs Female over time (overlaid, not stacked - same as the reference).
function DemographicsChart({ data, timezone }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }} className="h-60 w-full sm:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id="maleFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b9f9a" stopOpacity={0.3} />
              <stop offset="100%" stopColor="#5b9f9a" stopOpacity={0.03} />
            </linearGradient>
            <linearGradient id="femaleFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ed6d0" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#9ed6d0" stopOpacity={0.04} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#eef0f2" vertical={false} />
          <XAxis
            dataKey="time"
            tickFormatter={(v) => formatAxisTime(v, timezone)}
            minTickGap={36}
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            height={38}
            label={{ value: 'Time', position: 'insideBottom', offset: 0, ...AXIS }}
          />
          <YAxis
            allowDecimals={false}
            domain={[0, 'auto']}
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            width={52}
            label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 14, ...AXIS }}
          />
          <Tooltip labelFormatter={(v) => formatDateTime(v, timezone)} contentStyle={{ borderRadius: 8, borderColor: '#e6e9ed', fontSize: 12 }} />
          <Area type="monotone" dataKey="male" name="Male" stroke="#5b9f9a" fill="url(#maleFill)" strokeWidth={1.75} dot={false} connectNulls isAnimationActive={false} />
          <Area type="monotone" dataKey="female" name="Female" stroke="#9ed6d0" fill="url(#femaleFill)" strokeWidth={1.75} dot={false} connectNulls isAnimationActive={false} />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
export default memo(DemographicsChart);
