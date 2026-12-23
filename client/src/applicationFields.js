export const statuses = ['Applied', 'Interviewing', 'Offer', 'Rejected'];

export function isJobLink(value) {
  if (!/^https?:\/\//i.test(value)) return false;

  try {
    return Boolean(new URL(value).hostname);
  } catch {
    return false;
  }
}
