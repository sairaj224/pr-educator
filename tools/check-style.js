const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

/**
 * Checks a file for style/lint issues using ESLint if configured.
 * @param {string} filePath - Path to the file to check
 * @returns {Object} Issues found or empty array
 */
function checkStyle(filePath) {
  const hasEslint =
    fs.existsSync('.eslintrc.json') ||
    fs.existsSync('.eslintrc.js') ||
    fs.existsSync('.eslintrc.cjs') ||
    fs.existsSync('.eslintrc.yml');

  if (!hasEslint) {
    return { success: true, issues: [], message: 'No ESLint config found — skipping lint check' };
  }

  try {
    const result = execSync(`npx eslint "${filePath}" --format json`, { encoding: 'utf-8' });
    const parsed = JSON.parse(result);
    const issues = parsed[0]?.messages || [];
    return {
      success: true,
      file: filePath,
      issues,
      errorCount: parsed[0]?.errorCount || 0,
      warningCount: parsed[0]?.warningCount || 0,
    };
  } catch (error) {
    // ESLint exits with code 1 when there are lint errors — that's still a valid result
    try {
      const parsed = JSON.parse(error.stdout || '[]');
      const issues = parsed[0]?.messages || [];
      return {
        success: true,
        file: filePath,
        issues,
        errorCount: parsed[0]?.errorCount || 0,
        warningCount: parsed[0]?.warningCount || 0,
      };
    } catch {
      return { success: false, file: filePath, error: error.message };
    }
  }
}

/**
 * Checks multiple files at once.
 * @param {string[]} filePaths
 */
function checkStyleBatch(filePaths) {
  return filePaths
    .filter(f => f.endsWith('.js') || f.endsWith('.ts') || f.endsWith('.jsx') || f.endsWith('.tsx'))
    .map(f => checkStyle(f));
}

module.exports = { checkStyle, checkStyleBatch };
