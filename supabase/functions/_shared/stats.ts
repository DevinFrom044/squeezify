export type StatsRow = {
  total_users: number;
  total_images_processed: number;
  total_batches_processed: number;
};

const SECONDS_SAVED_PER_IMAGE = 30;

export function toStatsPayload(row: StatsRow) {
  const totalImagesProcessed = Number(row.total_images_processed);

  return {
    totalUsers: Number(row.total_users),
    totalImagesProcessed,
    totalBatchesProcessed: Number(row.total_batches_processed),
    totalTimeSavedSeconds: totalImagesProcessed * SECONDS_SAVED_PER_IMAGE,
  };
}
