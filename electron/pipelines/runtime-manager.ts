import fs from "fs";
import { createHash } from "crypto";
import { spawn } from "child_process";
import { URL } from "url";
import { PipelineRuntime } from "../../common/pipelines/types";
import { PipelineValidationError } from "./pipeline-adapter";

const RELEASE_HOST = "github.com";
const RELEASE_PATH_PREFIX = "/phiark/scaling-law/releases/download/";

export const assertLoopbackServiceUrl = (value: string): URL => {
  const url = new URL(value);
  const host = url.hostname.toLowerCase();
  if (
    !["localhost", "127.0.0.1", "::1", "[::1]"].includes(host) ||
    !["http:", "https:"].includes(url.protocol)
  ) {
    throw new PipelineValidationError(
      "NON_LOCAL_SERVICE_REJECTED",
      "Pipeline services must use an HTTP(S) loopback address.",
    );
  }
  return url;
};

export const assertManagedReleaseUrl = (value: string): URL => {
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.hostname !== RELEASE_HOST ||
    !url.pathname.startsWith(RELEASE_PATH_PREFIX)
  ) {
    throw new PipelineValidationError(
      "UNTRUSTED_RUNTIME_SOURCE",
      "Managed runtimes may only be installed from Scaling Law GitHub Releases.",
    );
  }
  return url;
};

export const sha256File = async (filePath: string): Promise<string> =>
  await new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    const stream = fs.createReadStream(filePath);
    stream.on("error", reject);
    stream.on("data", (chunk) => hash.update(chunk));
    stream.on("end", () => resolve(hash.digest("hex")));
  });

export const verifySha256 = async (
  filePath: string,
  expected: string,
): Promise<void> => {
  const actual = await sha256File(filePath);
  if (actual.toLowerCase() !== expected.trim().toLowerCase()) {
    throw new PipelineValidationError(
      "RUNTIME_CHECKSUM_MISMATCH",
      `Runtime checksum mismatch: expected ${expected}, received ${actual}.`,
    );
  }
};

export const verifyMacCodeSignature = async (filePath: string): Promise<void> =>
  await new Promise((resolve, reject) => {
    const child = spawn("/usr/bin/codesign", [
      "--verify",
      "--deep",
      "--strict",
      filePath,
    ]);
    let error = "";
    child.stderr.on("data", (data) => (error += data.toString()));
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else
        reject(
          new PipelineValidationError(
            "RUNTIME_SIGNATURE_INVALID",
            error.trim() ||
              "The runtime package has an invalid macOS signature.",
          ),
        );
    });
  });

export class RuntimeManager {
  validateConfiguration(runtime: PipelineRuntime): void {
    if (runtime.kind === "localhost-service") {
      if (!runtime.serviceUrl) {
        throw new PipelineValidationError(
          "SERVICE_URL_REQUIRED",
          "A localhost service runtime requires a service URL.",
        );
      }
      assertLoopbackServiceUrl(runtime.serviceUrl);
    }
    if (runtime.kind === "external-cli" && !runtime.entrypoint) {
      throw new PipelineValidationError(
        "EXTERNAL_CLI_REQUIRED",
        "An external CLI runtime requires an executable path.",
      );
    }
  }

  async validateManagedPackage(
    releaseUrl: string,
    filePath: string,
    expectedSha256: string,
  ): Promise<void> {
    assertManagedReleaseUrl(releaseUrl);
    await verifySha256(filePath, expectedSha256);
    await verifyMacCodeSignature(filePath);
  }
}
