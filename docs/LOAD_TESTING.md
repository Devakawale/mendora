# Load Testing

Use k6 or Artillery against a dedicated test stack. Targets: 100, 1,000, 5,000 and 10,000 simulated repair report submissions. These are test sizes, not real customer counts.

Run bulk tests with a mock diagnosis worker or a test-only no-op queue consumer. Invoke Bedrock only for a small number of representative requests to control cost. Capture API latency percentiles, accepted/rejected requests, SQS depth and age, Lambda concurrency/duration/errors, retries, DLQ count and processing throughput.

Before testing: set budget alarms, concurrency limits, request duration, payload caps and a cleanup plan. Publish only measured results and identify simulated processing clearly.
