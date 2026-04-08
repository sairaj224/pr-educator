const { execSync } = require('child_process');

/**
 * Posts a comment to a GitHub PR using the gh CLI.
 * @param {number|string} prNumber - The PR number
 * @param {string} comment - Markdown comment body
 * @returns {Object} Result with success status and URL or error
 */
function postComment(prNumber, comment) {
  try {
    const escaped = comment.replace(/"/g, '\\"').replace(/`/g, '\\`');
    const result = execSync(
      `gh pr comment ${prNumber} --body "${escaped}"`,
      { encoding: 'utf-8' }
    );
    console.log(`✅ Comment posted to PR #${prNumber}`);
    return { success: true, url: result.trim() };
  } catch (error) {
    // Fallback: print to stdout so the user can paste it manually
    console.log(`\n${'─'.repeat(60)}`);
    console.log(`📋 COMMENT FOR PR #${prNumber} (paste this manually):`);
    console.log('─'.repeat(60));
    console.log(comment);
    console.log('─'.repeat(60) + '\n');
    return { success: false, error: error.message, manualComment: comment };
  }
}

module.exports = { postComment };
