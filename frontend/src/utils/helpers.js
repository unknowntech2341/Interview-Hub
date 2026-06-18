// Format raw date to human-readable format
export const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Relative date helper (e.g. "2 hours ago")
export const formatRelativeTime = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffInMs = now - date;
  
  const diffInMins = Math.floor(diffInMs / (1000 * 60));
  const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

  if (diffInMins < 1) return 'Just now';
  if (diffInMins < 60) return `${diffInMins}m ago`;
  if (diffInHours < 24) return `${diffInHours}h ago`;
  if (diffInDays === 1) return 'Yesterday';
  if (diffInDays < 7) return `${diffInDays}d ago`;
  
  return formatDate(dateString);
};

// Format CTC package (e.g., 12 -> "12.0 LPA")
export const formatPackage = (value) => {
  //  console.log(value);
  // console.log(salary);
  if (value === undefined || value === null) return 'N/A';
  return `${parseFloat(value).toFixed(1)} LPA`;
};

// export const formatPackage = (value) => {
//   if (!value) return "N/A";
// console.log(value);
//   // already string like "45 LPA"
//   if (typeof value === "string") {
//     return value;
//   }

//   // numeric value
//   return `${Number(value).toFixed(1)} LPA`;
// };

// Get color classes for difficulty badges
export const getDifficultyClass = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'badge-easy';
    case 'medium':
      return 'badge-medium';
    case 'hard':
      return 'badge-hard';
    default:
      return 'badge-default';
  }
};

// Get color classes for outcome badges
export const getOutcomeClass = (outcome) => {
  switch (outcome?.toLowerCase()) {
    case 'selected':
      return 'badge-selected';
    case 'not-selected':
      return 'badge-rejected';
    default:
      return 'badge-default';
  }
};
