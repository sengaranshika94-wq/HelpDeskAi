// Usage: router.delete('/:id', protect, roleCheck('admin'), handler)
const roleCheck = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: "Pehle authenticate karo" });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. Role chahiye: ${allowedRoles.join(" ya ")}`,
      });
    }

    next();
  };
};

export default roleCheck;
