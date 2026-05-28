import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { MemoryStore } from '../utils/memoryStore.js';
import { User } from '../models/User.js';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'carenest-super-secret-key-123';

export const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (global.useMongo) {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return res.status(401).json({ message: 'Not authorized, user not found' });
      }
      req.user = {
        _id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role
      };
    } else {
      const user = MemoryStore.findUserById(decoded.id);
      if (!user) {
        return res.status(401).json({ message: 'Not authorized, user not found in fallback' });
      }
      req.user = {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };
    }

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, invalid token' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Forbidden: Role '${req.user?.role || 'Guest'}' is not authorized to access this resource`
      });
    }
    next();
  };
};
export { JWT_SECRET };
