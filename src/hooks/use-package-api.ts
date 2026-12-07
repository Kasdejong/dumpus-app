"use client";

import type {
  PackageAPIDataResponse,
  PackageAPIProcessResponse,
  PackageAPIStatusResponse,
  PackageAPIUserResponse,
} from "~/types/package-api";

/** What link and demo mode fail with: this build sends no request to the dumpus servers. */
export class OnlineDisabledError extends Error {
  name = "OnlineDisabled";

  constructor() {
    super("Online features are turned off in this build");
  }
}

export default function usePackageAPI() {
  async function process(_package: {
    packageLink: string;
    reprocess?: boolean;
  }): Promise<PackageAPIProcessResponse> {
    throw new OnlineDisabledError();
  }

  async function status(_package: {
    packageID: string;
    UPNKey: string;
    reprocess?: boolean;
  }): Promise<PackageAPIStatusResponse> {
    throw new OnlineDisabledError();
  }

  async function data(_package: {
    packageID: string;
    UPNKey: string;
  }): Promise<PackageAPIDataResponse> {
    throw new OnlineDisabledError();
  }

  // Nothing is kept anywhere but this device, so there is nothing to remove.
  async function remove(_package: { packageID: string; UPNKey: string }) {}

  async function user(_user: {
    packageID: string;
    UPNKey: string;
    userID: string;
  }): Promise<PackageAPIUserResponse> {
    return { errorMessageCode: "FETCH_ERROR" } as PackageAPIUserResponse;
  }

  async function isAlive() {
    return false;
  }

  return { process, status, data, remove, user, isAlive };
}
