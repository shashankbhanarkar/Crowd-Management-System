import { memo, useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { PersonStanding } from 'lucide-react';

const MALE = '#5b9f9a';
const FEMALE = '#b4e0dc';

// Share of male vs female, computed from the backend demographics series
// (sum of each gender's counts over the selected day). Nothing is hardcoded.
function DemographicsDonut({ data }) {
  const reduce = useReducedMotion();
  const { male, female, total } = useMemo(() => {
    const m = data.reduce((sum, p) => sum + (p.male ?? 0), 0);
    const f = data.reduce((sum, p) => sum + (p.female ?? 0), 0);
    return { male: m, female: f, total: m + f };
  }, [data]);

  if (total <= 0) return <p className="py-10 text-center text-sm text-ink-500">No demographic data for this period.</p>;

  const malePct = Math.round((male / total) * 100);
  const femalePct = 100 - malePct;
  const slices = [{ name: 'Male', value: male, color: MALE }, { name: 'Female', value: female, color: FEMALE }];

  return (
    <div className="flex flex-col items-center gap-4 py-2">
      <div className="relative h-44 w-44" role="img" aria-label={`${malePct}% male, ${femalePct}% female`}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={slices} dataKey="value" innerRadius="68%" outerRadius="100%" startAngle={90} endAngle={-270} paddingAngle={2} cornerRadius={4} stroke="none" isAnimationActive={!reduce}>
              {slices.map((s) => <Cell key={s.name} fill={s.color} />)}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[11px] text-ink-500">Total Crowd</span>
          <span className="text-lg font-semibold text-ink-900">100%</span>
        </div>
      </div>
      <ul className="space-y-2 text-xs text-ink-700">
        <li className="flex items-center gap-2"><PersonStanding className="h-4 w-4" style={{ color: MALE }} aria-hidden="true" /><span className="font-semibold">{malePct}% Males</span></li>
        <li className="flex items-center gap-2"><PersonStanding className="h-4 w-4" style={{ color: FEMALE }} aria-hidden="true" /><span className="font-semibold">{femalePct}% Females</span></li>
      </ul>
    </div>
  );
}
export default memo(DemographicsDonut);
