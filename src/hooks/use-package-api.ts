"use client";

import type { PackageAPIUserResponse } from "~/types/package-api";

export default function usePackageAPI() {
  // Nothing is kept anywhere but this device, so there is nothing to remove.
  async function remove(_package: { packageID: string; UPNKey: string }) {}

  async function user(_user: {
    packageID: string;
    UPNKey: string;
    userID: string;
  }): Promise<PackageAPIUserResponse> {
    return { errorMessageCode: "FETCH_ERROR" } as PackageAPIUserResponse;
  }

  return { remove, user };
}
