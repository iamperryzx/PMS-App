const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const packageJson = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const releaseDirectory = path.resolve(root, packageJson.build?.directories?.output || "release");
const installerAssetPattern = /^PMS-Enterprise-Setup-(\d+\.\d+\.\d+)\.exe(?:\.blockmap)?$/;

function isInstallerAsset(name) {
  return name === "latest.yml" || installerAssetPattern.test(name);
}

function cleanLocalInstallerAssets() {
  if (!fs.existsSync(releaseDirectory)) return;

  for (const entry of fs.readdirSync(releaseDirectory, { withFileTypes: true })) {
    const match = installerAssetPattern.exec(entry.name);
    if (!entry.isFile() || !match || match[1] === packageJson.version) continue;
    fs.unlinkSync(path.join(releaseDirectory, entry.name));
    console.log(`Removed old local installer asset: ${entry.name}`);
  }
}

async function githubRequest(repository, token, method, pathname) {
  const response = await fetch(`https://api.github.com/repos/${repository}${pathname}`, {
    method,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "User-Agent": "PMS-Enterprise-Release",
      "X-GitHub-Api-Version": "2022-11-28"
    }
  });
  if (response.status === 204) return null;
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`GitHub ${method} ${pathname} failed (${response.status}): ${detail}`);
  }
  return response.json();
}

async function cleanOldReleaseAssets() {
  const repository = process.env.GITHUB_REPOSITORY || "";
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "";
  if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
    throw new Error("GITHUB_REPOSITORY must be set to owner/repository before remote cleanup.");
  }
  if (!token) throw new Error("GITHUB_TOKEN or GH_TOKEN is required for remote cleanup.");

  const latestTag = `v${packageJson.version}`;
  const latestRelease = await githubRequest(repository, token, "GET", `/releases/tags/${latestTag}`);
  if (latestRelease.draft || latestRelease.prerelease) {
    throw new Error(`The current release ${latestTag} is not a published stable release.`);
  }
  const requiredAssets = new Set([
    `PMS-Enterprise-Setup-${packageJson.version}.exe`,
    `PMS-Enterprise-Setup-${packageJson.version}.exe.blockmap`,
    "latest.yml"
  ]);
  const latestAssetNames = new Set((latestRelease.assets || []).map(asset => asset.name));
  for (const assetName of requiredAssets) {
    if (!latestAssetNames.has(assetName)) {
      throw new Error(`The current release ${latestTag} is missing ${assetName}; old assets were not removed.`);
    }
  }

  const currentLatest = await githubRequest(repository, token, "GET", "/releases/latest");
  if (currentLatest.tag_name !== latestTag) {
    throw new Error(`GitHub's latest release is ${currentLatest.tag_name}, not ${latestTag}; old assets were not removed.`);
  }

  for (let page = 1; ; page += 1) {
    const releases = await githubRequest(repository, token, "GET", `/releases?per_page=100&page=${page}`);
    for (const release of releases) {
      if (release.tag_name === latestTag) continue;
      for (const asset of release.assets || []) {
        if (!isInstallerAsset(asset.name)) continue;
        await githubRequest(repository, token, "DELETE", `/releases/assets/${asset.id}`);
        console.log(`Removed old GitHub installer asset: ${release.tag_name}/${asset.name}`);
      }
    }
    if (releases.length < 100) break;
  }
}

async function main() {
  cleanLocalInstallerAssets();
  if (process.argv.includes("--remote")) await cleanOldReleaseAssets();
}

main().catch(error => {
  console.error("Could not clean old PMS installer assets:", error);
  process.exitCode = 1;
});
