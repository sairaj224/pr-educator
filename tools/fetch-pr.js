const { execSync } = require('child_process');

/**
 * Fetches PR data from GitHub using the gh CLI.
 * @param {number|string} prNumber - The PR number to fetch
 * @returns {Object} PR data including diff, files, description
 */
function fetchPR(prNumber) {
  try {
    const diff = execSync(`gh pr diff ${prNumber}`, { encoding: 'utf-8' });

    const rawJson = execSync(
      `gh pr view ${prNumber} --json files,body,title,author`,
      { encoding: 'utf-8' }
    );

    const data = JSON.parse(rawJson);
    const title = data.title;
    const author = data.author.login;
    const description = data.body;
    const files = data.files.map(f => f.path);

    return {
      success: true,
      number: prNumber,
      title: title.trim(),
      author: author.trim(),
      diff,
      files,
      description: description.trim(),
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      hint: 'Make sure you are authenticated: run `gh auth login`',
    };
  }
}

module.exports = { fetchPR };
