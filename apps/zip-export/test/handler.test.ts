import type { SQSEvent } from "aws-lambda";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.stubEnv("PHOTOS_BUCKET", "photos");
vi.stubEnv("MAX_RECEIVE_COUNT", "3");

// Actor 1: the database functions.
const claim = vi.fn();
const findOriginals = vi.fn();
const markAvailable = vi.fn();
const markFailed = vi.fn();
const findSuperseded = vi.fn();
const markRemoved = vi.fn();
vi.mock("../src/exports", () => ({ claim, findOriginals, markAvailable, markFailed, findSuperseded, markRemoved }));

// Actor 2: the ZIP files in S3.
const writeZip = vi.fn();
const removeZip = vi.fn();
vi.mock("../src/zip", () => ({ writeZip, removeZip }));

const { handler } = await import("../src/handler");

const message = (exportId: string, receiveCount = 1, correlationId?: string) => ({
  Records: [{
    body: JSON.stringify({ exportId }),
    attributes: { ApproximateReceiveCount: String(receiveCount) },
    messageAttributes: correlationId ? { correlationId: { stringValue: correlationId, dataType: "String" } } : {},
  }],
}) as unknown as SQSEvent;

const originals = [
  { id: "a", s3Key: "originals/a", contentType: "image/jpeg" },
  { id: "b", s3Key: "originals/b", contentType: "image/png" },
];

describe("handler", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    // Script: a queued export of an event with two available photos.
    claim.mockResolvedValue({ eventId: "event-1" });
    findOriginals.mockResolvedValue(originals);
    writeZip.mockResolvedValue(1234);
    findSuperseded.mockResolvedValue([]);
  });

  it("stores the event's ZIP and makes the export available with its count and size", async () => {
    await handler(message("exp-1"));

    expect(findOriginals).toHaveBeenCalledWith("event-1");
    expect(writeZip).toHaveBeenCalledWith("photos", "zips/exp-1.zip", originals);
    expect(markAvailable).toHaveBeenCalledWith("exp-1", "zips/exp-1.zip", 2, 1234);
  });

  it("logs the export with the API request's correlation id, so the request can be traced", async () => {
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    await handler(message("exp-1", 1, "req-1"));

    expect(info).toHaveBeenCalledWith("ZIP export started", { exportId: "exp-1", correlationId: "req-1" });
  });

  it("removes the event's older ZIPs once the new one is available", async () => {
    findSuperseded.mockResolvedValue([{ id: "exp-0", s3Key: "zips/exp-0.zip" }]); // Script: one older ZIP

    await handler(message("exp-1"));

    expect(findSuperseded).toHaveBeenCalledWith("event-1", "exp-1");
    expect(removeZip).toHaveBeenCalledWith("photos", "zips/exp-0.zip");
    expect(markRemoved).toHaveBeenCalledWith("exp-0");
    expect(markAvailable.mock.invocationCallOrder[0]).toBeLessThan(removeZip.mock.invocationCallOrder[0]);
  });

  it("keeps the new ZIP available when an older one cannot be removed: the next ZIP removes it", async () => {
    findSuperseded.mockResolvedValue([{ id: "exp-0", s3Key: "zips/exp-0.zip" }]);
    removeZip.mockRejectedValue(new Error("AccessDenied")); // Script: S3 refuses the delete

    await handler(message("exp-1", 3));

    expect(markAvailable).toHaveBeenCalled();
    expect(markRemoved).not.toHaveBeenCalled();
    expect(markFailed).not.toHaveBeenCalled();
  });

  it("does nothing for an export already finished: a redelivered message keeps the single ZIP", async () => {
    claim.mockResolvedValue(null); // Script: available or failed already

    await handler(message("exp-1", 2));

    expect(writeZip).not.toHaveBeenCalled();
    expect(markAvailable).not.toHaveBeenCalled();
    expect(markFailed).not.toHaveBeenCalled();
  });

  it("fails without marking the export, so SQS retries it", async () => {
    writeZip.mockRejectedValue(new Error("SlowDown")); // Script: S3 fails

    await expect(handler(message("exp-1", 1))).rejects.toThrow("SlowDown");

    expect(markFailed).not.toHaveBeenCalled();
    expect(markAvailable).not.toHaveBeenCalled();
  });

  it("marks the export failed with the reason on the last receive, before the message goes to the dead-letter queue", async () => {
    writeZip.mockRejectedValue(new Error("SlowDown")); // Script: S3 keeps failing

    await expect(handler(message("exp-1", 3))).rejects.toThrow("SlowDown");

    expect(markFailed).toHaveBeenCalledWith("exp-1", "SlowDown");
  });

  it("marks the export failed on the last receive even when it could not be started", async () => {
    claim.mockRejectedValue(new Error("connection refused")); // Script: the database fails

    await expect(handler(message("exp-1", 3))).rejects.toThrow("connection refused");

    expect(markFailed).toHaveBeenCalledWith("exp-1", "connection refused");
  });
});
