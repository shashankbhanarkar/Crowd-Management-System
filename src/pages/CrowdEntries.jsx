import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useEntries } from '../hooks/useEntries';
import { useSite } from '../hooks/useSite';
import PageHeader from '../components/layout/PageHeader.jsx';
import EntriesTable from '../components/entries/EntriesTable.jsx';
import Pagination from '../components/entries/Pagination.jsx';
import ErrorState from '../components/common/ErrorState.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { ENTRIES_PAGE_SIZE } from '../utils/constants';
import { formatErrorDetails } from '../utils/formatters';

export default function CrowdEntries() {
  const [page, setPage] = useState(1);
  const { data, isPending, isFetching, error, refetch } = useEntries(page);
  const site = useSite();

  // A different site or day has its own pages: go back to page 1.
  useEffect(() => setPage(1), [site.siteId, site.dateKey]);

  if (site.error) {
    return <div className="card"><ErrorState message={site.error.message} details={formatErrorDetails(site.error.details)} onRetry={site.refetch} /></div>;
  }
  if (!site.isLoading && !site.siteId) {
    return <div className="card"><EmptyState title="No sites available" description="GET /api/sites returned no sites for this account." /></div>;
  }

  const records = data?.records ?? [];
  // Total pages: prefer the server's number, else derive from total, else unknown (Next is
  // enabled while a full page comes back).
  const totalPages = data?.totalPages ?? (data?.total ? Math.ceil(data.total / ENTRIES_PAGE_SIZE) : null);
  const hasNext = records.length >= ENTRIES_PAGE_SIZE;
  const failed = error && !data;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="space-y-4">
      {/* The reference design titles this page "Overview"; change the string to "Crowd Entries" if preferred. */}
      <PageHeader title="Overview" />
      <section className="overflow-hidden rounded-[4px] border border-[#eaeaea] bg-white" aria-label="Crowd entries">
        <EntriesTable
          records={records}
          loading={isPending}
          error={failed ? error : null}
          onRetry={refetch}
          pageSize={ENTRIES_PAGE_SIZE}
          timezone={site.timezone}
        />
      </section>
      {!failed && <div className="!mt-3.5"><Pagination page={page} totalPages={totalPages} hasNext={hasNext} disabled={isFetching} onChange={setPage} /></div>}
    </motion.div>
  );
}
