function isUniqueConstraintError(error) {
  return (
    error?.name === 'SequelizeUniqueConstraintError' ||
    error?.parent?.code === 'ER_DUP_ENTRY'
  );
}

module.exports = { isUniqueConstraintError };
