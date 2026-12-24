import { z } from 'zod';

/** Plain wording for limits that have no message of their own in a schema. */
z.config({
  customError: (issue) => {
    if (issue.code === 'too_small') {
      if (issue.origin === 'string') return `Use at least ${issue.minimum} characters`;
      return issue.origin === 'array'
        ? `Add at least ${issue.minimum}`
        : `At least ${issue.minimum}`;
    }
    if (issue.code === 'too_big') {
      if (issue.origin === 'string') return `Use at most ${issue.maximum} characters`;
      return issue.origin === 'array'
        ? `At most ${issue.maximum} allowed`
        : `At most ${issue.maximum}`;
    }
    if (issue.code === 'invalid_type' && issue.expected === 'int') return 'Use a whole number';
    return undefined;
  }
});
