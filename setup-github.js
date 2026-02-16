#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const https = require("https");

const GITHUB_USERNAME = "contactswaroop2026";
const GITHUB_EMAIL = "contactswaroop2026@gmail.com";
const REPO_NAME = "technodham";

// Read token from stdin or use env
const TOKEN = process.env.GITHUB_TOKEN;

if (!TOKEN) {
  console.log("\n🔐 GitHub Personal Access Token needed!");
  console.log("👉 Go to: https://github.com/settings/tokens/new");
  console.log("✅ Create token with 'repo' scope");
  console.log("🔑 Copy token and run: set GITHUB_TOKEN=your_token");
  console.log("\nThen run this script again!");
  process.exit(1);
}

function makeRequest(method, path, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: "api.github.com",
      path: path,
      method: method,
      headers: {
        "User-Agent": "Node.js",
        Authorization: `token ${TOKEN}`,
        Accept: "application/vnd.github.v3+json",
      },
    };

    const req = https.request(options, (res) => {
      let responseData = "";
      res.on("data", (chunk) => (responseData += chunk));
      res.on("end", () => {
        try {
          resolve({
            status: res.statusCode,
            data: JSON.parse(responseData),
          });
        } catch {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on("error", reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function main() {
  console.log("\n🚀 Starting GitHub & Vercel Setup...\n");

  // 1. Create Repository
  console.log("📦 Creating GitHub repository...");
  const repoResponse = await makeRequest(
    "POST",
    "/user/repos",
    {
      name: REPO_NAME,
      description: "TechnoDhaam - Professional Digital Services Website",
      private: false,
      auto_init: true,
    }
  );

  if (repoResponse.status === 201) {
    console.log("✅ Repository created successfully!");
    const repoUrl = repoResponse.data.clone_url;
    console.log(`📍 URL: ${repoUrl}\n`);

    // 2. Show Vercel deployment instructions
    console.log("🎉 Now open Vercel deployment URL:");
    console.log(
      `👉 https://vercel.com/new?repo=${GITHUB_USERNAME}/${REPO_NAME}\n`
    );
  } else if (repoResponse.status === 422) {
    console.log("⚠️ Repository already exists!");
    console.log(`📍 Go to: https://github.com/${GITHUB_USERNAME}/${REPO_NAME}\n`);
  } else {
    console.log("❌ Error creating repository:", repoResponse.data);
    process.exit(1);
  }

  console.log("✨ Setup Instructions:");
  console.log("1️⃣  Go to: https://github.com/settings/tokens/new");
  console.log("2️⃣  Create token (repo scope)");
  console.log("3️⃣  Copy & use token to push code");
  console.log("4️⃣  Go to Vercel dashboard and import the repository");
}

main().catch(console.error);
