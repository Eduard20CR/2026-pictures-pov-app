import type { SQSEvent, SQSRecord } from "aws-lambda";
import { claim, findOriginals, findSuperseded, markAvailable, markFailed, markRemoved } from "./exports";
import { removeZip, writeZip } from "./zip";

const bucket = process.env.PHOTOS_BUCKET!;
// The queue's maxReceiveCount, set in Terraform: after this receive the message goes to the dead-letter queue.
const maxReceiveCount = Number(process.env.MAX_RECEIVE_COUNT!);

// One message per run (batch size 1 in Terraform): { "exportId": "<uuid>" }, plus the API request's
// correlationId attribute (SqsZipExportQueue), logged so the ZIP is traced to its request (RNF-OPE-04).
export async function handler(event: SQSEvent): Promise<void> {
  for (const record of event.Records) {
    await exportZip(record);
  }
}

async function exportZip(record: SQSRecord): Promise<void> {
  const { exportId } = JSON.parse(record.body) as { exportId: string };
  const correlationId = record.messageAttributes?.correlationId?.stringValue;
  console.info("ZIP export started", { exportId, correlationId });

  try {
    // Null once available or failed: a redelivered message leaves the single ZIP as it is.
    const job = await claim(exportId);
    if (!job) return;

    const originals = await findOriginals(job.eventId);
    // One key per export: a retry overwrites the same ZIP.
    const key = `zips/${exportId}.zip`;
    const size = await writeZip(bucket, key, originals);
    await markAvailable(exportId, key, originals.length, size);
    await removeSuperseded(job.eventId, exportId, correlationId);
  } catch (error) {
    // Earlier receives throw only: SQS retries. The last one also records why.
    if (Number(record.attributes.ApproximateReceiveCount) >= maxReceiveCount) {
      await markFailed(exportId, error instanceof Error ? error.message : String(error));
    }
    throw error;
  }
}

// Best effort: the new ZIP is already available. One not removed now is found again after the next ZIP.
async function removeSuperseded(eventId: string, exportId: string, correlationId?: string): Promise<void> {
  try {
    for (const old of await findSuperseded(eventId, exportId)) {
      await removeZip(bucket, old.s3Key);
      await markRemoved(old.id);
    }
  } catch (error) {
    console.error(`Older ZIPs of event ${eventId} not removed`, { correlationId, error });
  }
}
