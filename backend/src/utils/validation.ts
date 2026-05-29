export function formatZodErrors(issues: any[]): Record<string, string[]> {
  const errors: Record<string, string[]> = {};
  issues.forEach(issue => {
    const field = issue.path.join('.') || 'root';
    let message = issue.message;
    if (issue.code === 'invalid_enum_value' && field === 'gender') {
      message = "Gender must be either 'male' or 'female'";
    }
    if (!errors[field]) errors[field] = [];
    errors[field].push(message);
  });
  return errors;
}
