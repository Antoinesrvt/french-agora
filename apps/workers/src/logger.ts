type Level = 'info' | 'warn' | 'error'

function log(level: Level, job: string, message: string, meta?: unknown) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    job,
    message,
    ...(meta !== undefined && { meta }),
  }
  const output = JSON.stringify(entry)
  if (level === 'error') {
    console.error(output)
  } else {
    console.info(output)
  }
}

export const logger = {
  info: (job: string, message: string, meta?: unknown) => log('info', job, message, meta),
  warn: (job: string, message: string, meta?: unknown) => log('warn', job, message, meta),
  error: (job: string, message: string, meta?: unknown) => log('error', job, message, meta),
}
