import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useDemographics, useDwell, useFootfall, useOccupancySeries } from '../hooks/useDashboard';
import { useSocket } from '../hooks/useSocket';
import { useSite } from '../hooks/useSite';
import PageHeader from '../components/layout/PageHeader.jsx';
import StatCard, { StatItem } from '../components/dashboard/StatCard.jsx';
import DashboardGrid, { ChartCard } from '../components/dashboard/DashboardGrid.jsx';
import OccupancyChart from '../components/dashboard/OccupancyChart.jsx';
import DemographicsChart from '../components/dashboard/DemographicsChart.jsx';
import DemographicsDonut from '../components/dashboard/DemographicsDonut.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { staggerContainer } from '../utils/motion';
import { formatDwellKpi, formatErrorDetails, formatNumber } from '../utils/formatters';

// Module-level so the references are stable (the animated counter lists `format` as a dependency).
const formatDwell = (v) => formatDwellKpi(v);

const OCCUPANCY_LEGEND = [{ label: 'Occupancy', color: '#5b9f9a' }];
const DEMOGRAPHICS_LEGEND = [{ label: 'Male', color: '#5b9f9a' }, { label: 'Female', color: '#9ed6d0' }];

export default function Overview() {
  const dwell = useDwell();
  const footfall = useFootfall();
  const occupancy = useOccupancySeries();
  const demographics = useDemographics();
  const { liveOccupancy, samples, status } = useSocket();
  const site = useSite();

  // Timeline = backend series + (today only) points pushed through `live_occupancy` since the page opened.
  const timeline = useMemo(
    () => (site.isToday ? [...(occupancy.data ?? []), ...samples] : occupancy.data ?? []),
    [occupancy.data, samples, site.isToday],
  );

  // Live KPI: socket value wins. Until the first socket event (today only), show the latest backend timeline point.
  const latestPoint = occupancy.data?.length ? occupancy.data[occupancy.data.length - 1].occupancy : null;
  const liveValue = liveOccupancy ?? (site.isToday ? latestPoint : null);
  const liveWaiting = site.isToday && liveOccupancy === null;

  // Analytics need a real site id from GET /api/sites; without it show why instead of fake data.
  if (site.error) {
    return <div className="card"><ErrorState message={site.error.message} details={formatErrorDetails(site.error.details)} onRetry={site.refetch} /></div>;
  }
  if (!site.isLoading && !site.siteId) {
    return <div className="card"><EmptyState title="No sites available" description="GET /api/sites returned no sites for this account." /></div>;
  }

  return (
    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="space-y-5">
      <PageHeader title="Overview" />

      <section aria-labelledby="occupancy-heading">
        <h2 id="occupancy-heading" className="mb-2 text-sm font-semibold text-ink-900">Occupancy</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <StatCard className="md:col-span-2">
            <StatItem
              title="Live Occupancy"
              value={liveValue}
              format={formatNumber}
              loading={liveWaiting && occupancy.isPending}
              error={liveWaiting && occupancy.isError ? occupancy.error : null}
              onRetry={occupancy.refetch}
            />
            <StatItem
              title="Today's Footfall"
              value={footfall.data?.value ?? null}
              format={formatNumber}
              change={footfall.data?.change}
              loading={footfall.isPending}
              error={footfall.error}
              onRetry={footfall.refetch}
            />
          </StatCard>
          <StatCard>
            <StatItem
              title="Avg Dwell Time"
              value={dwell.data?.value ?? null}
              format={formatDwell}
              change={dwell.data?.change}
              loading={dwell.isPending}
              error={dwell.error}
              onRetry={dwell.refetch}
            />
          </StatCard>
        </div>
      </section>

      <ChartCard
        title="Overall Occupancy"
        legend={OCCUPANCY_LEGEND}
        loading={occupancy.isPending}
        error={occupancy.error}
        onRetry={occupancy.refetch}
        isEmpty={timeline.length === 0}
      >
        <OccupancyChart data={timeline} timezone={site.timezone} showLive={site.isToday && status === 'connected'} />
      </ChartCard>

      <section aria-labelledby="demographics-heading">
        <h2 id="demographics-heading" className="mb-2 text-sm font-semibold text-ink-900">Demographics</h2>
        <DashboardGrid>
          <ChartCard
            title="Chart of Demographics"
            loading={demographics.isPending}
            error={demographics.error}
            onRetry={demographics.refetch}
            isEmpty={!demographics.data?.length}
          >
            <DemographicsDonut data={demographics.data ?? []} />
          </ChartCard>
          <ChartCard
            title="Demographics Analysis"
            legend={DEMOGRAPHICS_LEGEND}
            loading={demographics.isPending}
            error={demographics.error}
            onRetry={demographics.refetch}
            isEmpty={!demographics.data?.length}
          >
            <DemographicsChart data={demographics.data ?? []} timezone={site.timezone} />
          </ChartCard>
        </DashboardGrid>
      </section>
    </motion.div>
  );
}
