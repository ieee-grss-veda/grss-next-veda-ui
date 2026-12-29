import React from 'react';
import dynamic from 'next/dynamic';
import { notFound } from 'next/navigation';
import { APPS_META } from 'app/viz-apps/apps-meta';
import { VizAppRenderer } from 'app/viz-apps/registry';
import {
  getDatasets,
  getTransformedDatasetMetadata,
} from 'app/content/utils/mdx';
import type { DatasetWithViz, VizKey } from 'app/types/viz-app';

// veda-ui reads `window` when it is imported, so the shell must not load on the server.
const VizAppShell = dynamic(() => import('app/viz-apps/shell'), {
  ssr: false,
  loading: () => <p className='p-8 text-center'>Loading…</p>,
});

interface PageProps {
  params: { app: string; dataset: string };
}

export default function Page({ params }: PageProps) {
  const meta = (
    APPS_META as Record<
      string,
      { key: VizKey; shape: 'single' | 'multi' } | undefined
    >
  )[params.app];
  if (!meta) notFound();
  if (meta.shape !== 'single') notFound();

  const dataset = getDatasets().find((ds) => ds.metadata.id === params.dataset);
  if (!dataset) notFound();
  // Only serve datasets that are configured for this app.
  if ((dataset.metadata as DatasetWithViz).viz !== meta.key) notFound();

  const datasets: any[] = getTransformedDatasetMetadata();

  return (
    <section>
      <VizAppShell datasets={datasets}>
        <VizAppRenderer
          vizKey={meta.key}
          dataset={dataset.metadata as DatasetWithViz}
        />
      </VizAppShell>
    </section>
  );
}
