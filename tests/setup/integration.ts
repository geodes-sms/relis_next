import { installTestNetworkGuard } from "./network";
import { afterAll, beforeEach } from "vitest";

let restore = installTestNetworkGuard({ allowLoopback: true });
beforeEach(() => {
  restore();
  restore = installTestNetworkGuard({ allowLoopback: true });
});
afterAll(() => restore());
