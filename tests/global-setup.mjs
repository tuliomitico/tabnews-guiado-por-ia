import { spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import net from "node:net";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

const require = createRequire(import.meta.url);
const HOST = "127.0.0.1";
const SERVER_STARTUP_TIMEOUT_MS = 30_000;
const SERVER_POLL_INTERVAL_MS = 200;
const SERVER_SHUTDOWN_TIMEOUT_MS = 5_000;

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, HOST, () => {
      const address = server.address();
      const port = typeof address === "object" && address ? address.port : null;

      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        if (!port) {
          reject(new Error("Could not determine an available port."));
          return;
        }
        resolve(port);
      });
    });
  });
}

function killProcessTree(childProcess, signal) {
  if (!childProcess.pid) {
    return;
  }

  try {
    if (process.platform !== "win32") {
      process.kill(-childProcess.pid, signal);
    } else {
      childProcess.kill(signal);
    }
  } catch (error) {
    if (error && typeof error === "object" && "code" in error) {
      if (error.code === "ESRCH") {
        return;
      }
    }
    throw error;
  }
}

async function stopServer(childProcess) {
  if (childProcess.exitCode !== null || childProcess.signalCode !== null) {
    return;
  }

  await new Promise((resolve) => {
    const forceKillTimer = setTimeout(() => {
      if (childProcess.exitCode === null && childProcess.signalCode === null) {
        killProcessTree(childProcess, "SIGKILL");
      }
    }, SERVER_SHUTDOWN_TIMEOUT_MS);
    forceKillTimer.unref();

    childProcess.once("exit", () => {
      clearTimeout(forceKillTimer);
      resolve();
    });

    killProcessTree(childProcess, "SIGTERM");
  });
}

async function waitForServer(baseUrl, childProcess, getLogs) {
  const deadline = Date.now() + SERVER_STARTUP_TIMEOUT_MS;
  let exitInfo = null;

  const onExit = (code, signal) => {
    exitInfo = { code, signal };
  };
  childProcess.once("exit", onExit);

  try {
    while (Date.now() < deadline) {
      if (exitInfo) {
        throw new Error(
          `Next.js server exited prematurely (code=${exitInfo.code}, signal=${exitInfo.signal}).\n${getLogs()}`,
        );
      }

      try {
        const response = await fetch(baseUrl, {
          signal: AbortSignal.timeout(2_000),
        });
        await response.body?.cancel();
        return;
      } catch {
        // Server is not ready yet; retry until timeout.
      }

      await new Promise((resolve) =>
        setTimeout(resolve, SERVER_POLL_INTERVAL_MS),
      );
    }

    throw new Error(
      `Timed out waiting for Next.js server at ${baseUrl} after ${SERVER_STARTUP_TIMEOUT_MS}ms.\n${getLogs()}`,
    );
  } finally {
    childProcess.off("exit", onExit);
  }
}

function loadDevelopmentEnv() {
  try {
    const envPath = resolve(process.cwd(), ".env.development");
    const content = readFileSync(envPath, "utf8");
    return parseEnv(content);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ENOENT"
    ) {
      return {};
    }
    throw error;
  }
}

export default async function setup(project) {
  const port = await getAvailablePort();
  const baseUrl = `http://${HOST}:${port}`;
  const nextBin = require.resolve("next/dist/bin/next");
  const devEnv = loadDevelopmentEnv();

  const serverProcess = spawn(
    process.execPath,
    [nextBin, "start", "--hostname", HOST, "--port", String(port)],
    {
      cwd: process.cwd(),
      env: { ...devEnv, ...process.env, NODE_ENV: "production" },
      detached: process.platform !== "win32",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );

  const outputChunks = [];
  const collectOutput = (chunk) => {
    if (outputChunks.length < 200) {
      outputChunks.push(chunk.toString());
    }
  };
  serverProcess.stdout?.on("data", collectOutput);
  serverProcess.stderr?.on("data", collectOutput);

  try {
    await waitForServer(baseUrl, serverProcess, () => outputChunks.join(""));
  } catch (error) {
    await stopServer(serverProcess);
    throw error;
  }

  project.provide("baseUrl", baseUrl);

  return async () => {
    await stopServer(serverProcess);
  };
}
