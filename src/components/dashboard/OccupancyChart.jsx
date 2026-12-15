import { memo } from 'react';
import { motion } from 'framer-motion';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatAxisTime, formatDateTime } from '../../utils/formatters';

const AXIS = { fontSize: 11, fill: '#6b7280' };
const AXIS_TITLE = { fontSize: 11, fill: '#6b7280' };

// Red "LIVE" tag drawn on top of the reference line.
function LiveTag({ viewBox }) {
  if (!viewBox) return null;
  const { x, y } = viewBox;
  return (
    <g>
      <rect x={x - 16} y={y - 18} width={32} height={16} rx={3} fill="#dc2626" />
      <text x={x} y={y - 7} textAnchor="middle" fill="#fff" fontSize={9} fontWeight={700}>LIVE</text>
    </g>
  );
}

// memo: the chart only redraws when its data actually changes.
function OccupancyChart({ data, timezone, showLive }) {
  const last = data[data.length - 1];
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15, ease: 'easeOut' }} className="h-60 w-full sm:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 24, right: 16, left: 0, bottom: 4 }}>
          <defs>
            <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5b9f9a" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#5b9f9a" stopOpacity={0.03} />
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
            label={{ value: 'Time', position: 'insideBottom', offset: 0, ...AXIS_TITLE }}
          />
          <YAxis
            allowDecimals={false}
            tick={AXIS}
            tickLine={false}
            axisLine={false}
            width={52}
            label={{ value: 'Count', angle: -90, position: 'insideLeft', offset: 14, ...AXIS_TITLE }}
          />
          <Tooltip labelFormatter={(v) => formatDateTime(v, timezone)} contentStyle={{ borderRadius: 8, borderColor: '#e6e9ed', fontSize: 12 }} />
          <Area type="monotone" dataKey="occupancy" name="Occupancy" stroke="#5b9f9a" fill="url(#occupancyFill)" strokeWidth={1.75} dot={false} isAnimationActive={false} />
          {showLive && last && (
            <ReferenceLine x={last.time} stroke="#dc2626" strokeDasharray="3 3" label={<LiveTag />} ifOverflow="extendDomain" />
          )}
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
export default memo(OccupancyChart);
