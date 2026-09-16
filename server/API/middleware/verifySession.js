
import { verifySessionCookie } from "../firebaseServer/firebaseAuthServer.js";

export default async function (req, res, next){
    const sessionCookie = req.cookies.session || "";
    try{
        const decoded = await verifySessionCookie(sessionCookie);
        req.user = decoded;
        next();
        }catch{
            res.status(401).send("unauthorized session");
        }
};