(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.__TESTCASE_PARSER__ = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  function normalizeLineBreaks(value) {
    return String(value || '').replace(/\r\n/g, '\n').trim();
  }

  function parseTestCases(text) {
  const normalized = normalizeLineBreaks(text);
  if (!normalized) {
    return [
      {
        id: 'TC01',
        description: 'No test cases were returned.',
        steps: '1. Review the requirement.\n2. Validate the expected behavior.',
        priority: 'Medium',
        expectedResult: 'The feature behaves as intended.'
      }
    ];
  }

  const lines = normalized.split('\n').filter(Boolean);
  const rows = [];

  if (lines[0].includes('TC ID') && lines[0].includes('Description')) {
    lines.slice(1).forEach((line, index) => {
      const parts = line.split('|').map((part) => part.trim());
      if (parts.length >= 5) {
        rows.push({
          id: parts[0] || `TC${String(index + 1).padStart(2, '0')}`,
          description: parts[1] || 'No description provided.',
          steps: parts[2] || '1. Review the requirement.\n2. Validate the expected behavior.',
          priority: parts[3] || 'Medium',
          expectedResult: parts[4] || 'The feature behaves as intended.'
        });
      }
    });
  }

  if (!rows.length) {
    const markdownMatch = normalized.match(/TC([0-9]{2,})/i);
    const inferredId = markdownMatch ? `TC${markdownMatch[1]}` : 'TC01';
    const priorityMatch = normalized.match(/priority:\s*(.+)/i);
    const expectedMatch = normalized.match(/expected result:\s*(.+)/i);
    const stepsMatch = normalized.match(/steps?:\s*(.+)/i);

    rows.push({
      id: inferredId,
      description: normalized.replace(/^-\s*/gm, '').replace(/\s+/g, ' ').trim(),
      steps: stepsMatch ? stepsMatch[1].trim() : '1. Review the requirement.\n2. Validate the expected behavior.\n3. Record the outcome.',
      priority: priorityMatch ? priorityMatch[1].trim() : 'Medium',
      expectedResult: expectedMatch ? expectedMatch[1].trim() : 'The feature behaves as intended.'
    });
  }

  return rows;
}

  return { parseTestCases };
});
