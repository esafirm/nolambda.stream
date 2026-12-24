const SERIES = 'Things I Keep Forgetting - '

// Many titles start with the series name. It is dimmed, so the part that differs is what you read.
export const splitSeries = (title) =>
  title.startsWith(SERIES) ? [SERIES, title.slice(SERIES.length)] : ['', title]
