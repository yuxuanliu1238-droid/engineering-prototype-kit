#!/usr/bin/env node

import { execFile } from "node:child_process";
import { readFile } from "node:fs/promises";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const NODE_VERSION_PATTERN = /^v?(\d+)\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
const PNPM_VERSION_PATTERN = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/;
const REQUIRED_NODE_MAJOR = 20;
const DEFAULT_REQUIRED_PNPM_VERSION = "10.12.4";

function commandEnvironment() {
  return {
    ...process.env,
    COREPACK_ENABLE_NETWORK: "0",
    npm_config_offline: "true",
  };
}

async function probe(command, args) {
  try {
    const { stdout } = await execFileAsync(command, args, {
      timeout: 10_000,
      windowsHide: true,
      env: commandEnvironment(),
    });
    return stdout.trim();
  } catch {
    return "";
  }
}

async function requiredPnpmVersion() {
  try {
    const packageJson = JSON.parse(
      await readFile(new URL("../package.json", import.meta.url), "utf8"),
    );
    const match = packageJson.packageManager?.match(/^pnpm@(\d+\.\d+\.\d+)$/);
    if (match) return match[1];
  } catch {
    // Fall back to the version pinned below.
  }
  return DEFAULT_REQUIRED_PNPM_VERSION;
}

const [nodeOutput, pnpmOutput, requiredPnpm] = await Promise.all([
  probe(process.platform === "win32" ? "node.exe" : "node", ["--version"]),
  process.platform === "win32"
    ? execFileAsync("cmd.exe", ["/d", "/s", "/c", "pnpm --version"], {
        timeout: 10_000,
        windowsHide: true,
        env: commandEnvironment(),
      })
        .then(({ stdout }) => stdout.trim())
        .catch(() => "")
    : probe("pnpm", ["--version"]),
  requiredPnpmVersion(),
]);

const nodeMatch = nodeOutput.match(NODE_VERSION_PATTERN);
const pnpmMatch = pnpmOutput.match(PNPM_VERSION_PATTERN);
const result = {
  required: { nodeMajor: REQUIRED_NODE_MAJOR, pnpm: requiredPnpm },
  node: {
    version: nodeMatch ? nodeOutput : null,
    ready: Boolean(nodeMatch) && Number(nodeMatch[1]) >= REQUIRED_NODE_MAJOR,
  },
  pnpm: {
    version: pnpmMatch ? pnpmOutput : null,
    ready: pnpmOutput === requiredPnpm,
  },
};

console.log(JSON.stringify(result));
process.exitCode = result.node.ready && result.pnpm.ready ? 0 : 1;
