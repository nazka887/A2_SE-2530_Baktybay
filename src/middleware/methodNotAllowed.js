function methodNotAllowed(allow) {
  return (req, res) => {
    res
      .status(405)
      .set('Allow', allow)
      .json({ error: { status: 405, message: 'Method not allowed' } });
  };
}

module.exports = methodNotAllowed;
