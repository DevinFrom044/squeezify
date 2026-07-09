export type StatsRow = {
  total_users: number;
  total_images_processed: number;
  total_batches_processed: number;
};

export function toStatsPayload(row: StatsRow) {
  const totalImagesProcessed = Number(row.total_images_processed);

  return {
    totalUsers: Number(row.total_users),
    totalImagesProcessed,
    totalBatchesProcessed: Number(row.total_batches_processed),
    totalTimeSavedSeconds: totalImagesProcessed * 20,
  };
}
