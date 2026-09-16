
import dotenv from "dotenv"; 
dotenv.config(); 

import jwt from "jsonwebtoken";
import crypto from 'crypto';

console.log("[DEBUG] JWT_SECRET in env exists:", !!process.env.JWT_SECRET);
export let JWT_SECRET = process.env.JWT_SECRET;

if (!process.env.JWT_SECRET) {
  console.warn("No JWT_SECRET found in .env — using a temporary secret. Do NOT use this in production.");
  JWT_SECRET = crypto.randomBytes(32).toString('hex');
  console.log("[DEBUG] NEW JWT_SECRET exists:", !!JWT_SECRET);
}


export function generateRoleToken (payload){
    if (!JWT_SECRET){
        throw new Error("JWT_SECRET not defined")
    }
    return jwt.sign(payload, JWT_SECRET, {expiresIn: '2h'});
};