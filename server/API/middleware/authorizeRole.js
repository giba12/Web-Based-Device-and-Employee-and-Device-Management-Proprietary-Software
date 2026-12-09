
const checkRole = (allowedRoles) => {
 return (req, res, next) => {
    // Mongo user documents (session auth) use roleType; app JWT payloads use role
    const userRole = req.user?.roleType ?? req.user?.role;
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    next();
  };
};

export default checkRole;
