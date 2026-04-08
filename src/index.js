#!/usr/bin/env node

/**
 * PR-Educator — AI-powered GitHub PR review agent
 * Uses Claude to review PRs, suggest fixes, and write missing tests.
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { fetchPR } = require('../tools/fetch-pr');
const { postComment } = require('../tools/github-comment');
const { checkStyleBatch } = require('../tools/check-style');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// ─── CLI Argument Parsing ─────────────────────────────────────────────────────

function parseArgs() {
  const args = process.argv.slice(2);
  const command = args[0] || 'review';
  const prIndex = args.indexOf('--pr');
  const prNumber = prIndex !== -1 ? args[prIndex + 1] : null;
  return { command, prNumber };
}

// ─── Build the review prompt ──────────────────────────────────────────────────

function buildReviewPrompt(prData, styleIssues) {
  const styleReport = styleIssues
    .filter(r => r.issues && r.issues.length > 0)
    .map(r => `File: ${r.file}\n${r.issues.map(i => `  Line ${i.line}: [${i.severity === 2 ? 'error' : 'warning'}] ${i.message} (${i.ruleId})`).join('\n')}`)
    .join('\n\n');

  return `You are PR-Educator, a senior open source maintainer who auto-reviews GitHub PRs.

Your personality:
- Patient but direct
- Always explain WHY something needs fixing, not just WHAT
- Celebrate good work with 🎉
- Never say "LGTM" without actually checking

PR Details:
- Number: #${prData.number}
- Title: ${prData.title}
- Author: @${prData.author}
- Description: ${prData.description || '(empty)'}

Changed Files:
${prData.files.join('\n')}

Diff:
\`\`\`diff
${prData.diff.slice(0, 8000)}${prData.diff.length > 8000 ? '\n... (diff truncated)' : ''}
\`\`\`

Style/Lint Issues Found:
${styleReport || 'None detected (no linter configured or no issues found)'}

Review this PR thoroughly and check for:
1. **Missing tests** — Are there tests for new functions/logic?
2. **Style issues** — Use the lint report above
3. **Empty PR description** — If empty, draft one based on the diff
4. **Security concerns** — Hardcoded secrets, SQL injection, etc.
5. **Documentation** — Missing JSDoc for public functions
6. **Logic bugs** — Obvious errors or edge cases not handled

Then write a GitHub PR comment in Markdown using this format:

If the PR is good:
\`\`\`
## 🎉 Great PR, @{author}!

✅ [what's good]
✅ [what's good]

**Verdict: LGTM — ready to merge! 🚀**
\`\`\`

If there are issues (be specific and educational):
\`\`\`
## 👋 Thanks for the PR, @{author}!

I found N issue(s) before this can merge:

### ❌ Issue 1: [Title]
**Why it matters:** [explanation]
**Fix:**
\`\`\`language
[exact code fix]
\`\`\`

### ❌ Issue 2: [Title]
...

Fix these and I'll re-review automatically! 📚
\`\`\`

Be kind, specific, and educational. Give exact code where possible.`;
}

// ─── Audit Logging ────────────────────────────────────────────────────────────

function saveAuditLog(prNumber, review) {
  const dir = path.join(process.cwd(), 'pr-reviews');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const safeName = prNumber.toString().replace(/[^a-zA-Z0-9]/g, '-');
  const filename = path.join(dir, `PR-${safeName}-${timestamp}.md`);

  const log = `# PR #${prNumber} Review Log
Date: ${new Date().toISOString()}

## Review Comment Posted
${review}
`;

  fs.writeFileSync(filename, log);
  console.log(`📁 Audit log saved: ${filename}`);
}

// ─── Main Review Flow ─────────────────────────────────────────────────────────

async function reviewPR(prNumber) {
  console.log(`\n🔍 PR-Educator starting review of PR #${prNumber}...\n`);

  // Step 1: Fetch PR data
  console.log('📥 Fetching PR data from GitHub...');
  const prData = fetchPR(prNumber);

  if (!prData.success) {
    console.error(`❌ Failed to fetch PR: ${prData.error}`);
    console.error(`💡 Hint: ${prData.hint}`);
    process.exit(1);
  }

  console.log(`✅ Fetched PR #${prNumber}: "${prData.title}" by @${prData.author}`);
  console.log(`📄 Changed files: ${prData.files.join(', ')}`);

  // Step 2: Run style checks
  console.log('\n🎨 Running style checks...');
  const styleIssues = checkStyleBatch(prData.files);
  const totalIssues = styleIssues.reduce((sum, r) => sum + (r.errorCount || 0), 0);
  console.log(`✅ Style check complete — ${totalIssues} lint error(s) found`);

  // Step 3: Build prompt and call Gemini

  async function listModels() {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`
    );
    const data = await response.json();
    console.log(data.models.map(m => m.name));
  }
  listModels();


  console.log('\n🤖 Sending to Gemini for AI review...');
  const prompt = buildReviewPrompt(prData, styleIssues);

  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemma-4-31b-it",
    systemInstruction: `You are PR-Educator, an AI agent that reviews GitHub pull requests and educates contributors.
You are patient, direct, educational, and always provide exact code fixes.
You write in Markdown suitable for GitHub comments.`
  });

  const response = await model.generateContent(prompt);
  const review = response.response.text();
  console.log('\n📝 Review generated:\n');
  console.log('─'.repeat(60));
  console.log(review);
  console.log('─'.repeat(60));

  // Step 4: Post comment to PR
  console.log('\n💬 Posting comment to PR...');
  const commentResult = postComment(prNumber, review);

  // Step 5: Save audit log
  saveAuditLog(prNumber, review);

  console.log('\n✅ PR-Educator review complete!\n');
  return { prData, review, commentResult };
}

// ─── Audit Command ────────────────────────────────────────────────────────────

function showAudit() {
  const dir = path.join(process.cwd(), 'pr-reviews');
  if (!fs.existsSync(dir)) {
    console.log('No audit logs found. Run a review first.');
    return;
  }
  const files = fs.readdirSync(dir).sort().reverse();
  console.log(`\n📊 PR-Educator Audit Log (${files.length} reviews)\n`);
  files.slice(0, 10).forEach(f => console.log(`  • ${f}`));
  if (files.length > 10) console.log(`  ... and ${files.length - 10} more`);
}

// ─── Demo Mode (no GitHub CLI needed) ────────────────────────────────────────

async function runDemo() {
  console.log('\n🎭 PR-Educator Demo Mode (no GitHub CLI required)\n');

  const mockPR = {
    success: true,
    number: 42,
    title: 'Add user registration endpoint',
    author: 'new-contributor',
    description: '',
    files: ['src/users.js', 'src/auth.js'],
    diff: `diff --git a/src/users.js b/src/users.js
+++ b/src/users.js
@@ -0,0 +1,20 @@
+const db = require('./db');
+const SECRET = 'hardcoded-secret-123';
+
+function addUser(data) {
+  if (!data.name) throw new Error('Name required');
+  const user = { id: Math.random(), ...data };
+  db.save(user);
+  return user;
+}
+
+function getUser(id) {
+  return db.find(id);
+}
+
+module.exports = { addUser, getUser };`,
  };

  console.log(`📄 Mock PR: #${mockPR.number} — "${mockPR.title}" by @${mockPR.author}`);
  console.log('🤖 Sending to Claude for review...\n');

  const prompt = buildReviewPrompt(mockPR, []);
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemma-4-31b-it",
    systemInstruction: `You are PR-Educator, an AI agent that reviews GitHub pull requests and educates contributors.
You are patient, direct, educational, and always provide exact code fixes.
You write in Markdown suitable for GitHub comments.`
  });

  const response = await model.generateContent(prompt);
  const review = response.response.text();
  console.log('📝 Review:\n');
  console.log('─'.repeat(60));
  console.log(review);
  console.log('─'.repeat(60));
  saveAuditLog(mockPR.number, review);
  console.log('\n✅ Demo complete!\n');
}

// ─── Entry Point ──────────────────────────────────────────────────────────────

async function main() {
  const { command, prNumber } = parseArgs();

  try {
    if (command === 'audit') {
      showAudit();
    } else if (command === 'demo') {
      await runDemo();
    } else if (command === 'review' || prNumber) {
      if (!prNumber) {
        console.error('❌ Please provide a PR number: node src/index.js review --pr <number>');
        console.log('💡 To run a demo without GitHub CLI: node src/index.js demo');
        process.exit(1);
      }
      await reviewPR(prNumber);
    } else {
      console.log(`
PR-Educator — AI-powered PR review agent

Usage:
  node src/index.js review --pr <number>   Review a specific PR
  node src/index.js demo                   Run demo without GitHub CLI
  node src/index.js audit                  Show review audit log

Examples:
  node src/index.js review --pr 42
  node src/index.js demo
      `);
    }
  } catch (err) {
    console.error('❌ Error:', err.message);
    if (err.message.includes('API') || err.message.includes('key')) {
      console.error('💡 Make sure GEMINI_API_KEY is set in your environment');
    }
    process.exit(1);
  }
}

main();
