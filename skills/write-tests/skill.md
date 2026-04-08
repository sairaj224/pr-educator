---
name: write-tests
description: "Auto-generates missing tests for new functions"
allowed-tools: Read Write Bash
---

# Skill: write-tests

## Input
- Function signature and implementation
- Project test framework (Jest, Mocha, Vitest, etc.)

## Output
Complete test file with:
- Import statements
- Describe/it blocks
- Happy path + edge cases
- Mocks if needed

## Detection
Automatically detects test framework from:
1. `package.json` dependencies
2. Existing test files in `__tests__/` or `*.test.js`
3. Defaults to Jest if none found

## Example
```js
describe('addUser', () => {
  it('should add a new user', () => {
    const result = addUser({ name: 'John' });
    expect(result).toHaveProperty('id');
  });

  it('should throw if name missing', () => {
    expect(() => addUser({})).toThrow('Name required');
  });

  it('should return user with correct name', () => {
    const result = addUser({ name: 'Jane' });
    expect(result.name).toBe('Jane');
  });
});
```
