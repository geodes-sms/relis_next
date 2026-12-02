import { installTestNetworkGuard } from "./network";
import { afterAll, beforeEach } from "vitest";

let restore = installTestNetworkGuard({ allowLoopback: false });
beforeEach(() => {
  restore();
  restore = installTestNetworkGuard({ allowLoopback: false });
});
afterAll(() => restore());
