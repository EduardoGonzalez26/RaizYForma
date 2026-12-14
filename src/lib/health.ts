export type HealthPayload = {
  status: "ok";
  service: "raiz-y-forma";
  timestamp: string;
};

export function getHealthPayload(now: Date = new Date()): HealthPayload {
  return {
    status: "ok",
    service: "raiz-y-forma",
    timestamp: now.toISOString(),
  };
}
