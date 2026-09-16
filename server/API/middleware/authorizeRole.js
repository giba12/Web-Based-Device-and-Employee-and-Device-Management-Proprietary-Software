
const checkRole = (allowedRoles) => {
 return (req, res, next) => {
    const userRole = req.user.role; // set in Firebase custom claims
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }
    next();
  };
};

export default checkRole;
