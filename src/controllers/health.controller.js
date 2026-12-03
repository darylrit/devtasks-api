export function getHealth(req, res) {
  return res.status(200).json({
    status: 'ok',
    message: 'DevTasks API is running',
    timestamp: new Date().toISOString(),
  });
}
