
import admin from "../firebaseServer/admin.js";
import { verifySessionCookie, revokeTokens, SESSION_DURATION } from "../firebaseServer/firebaseAuthServer.js";

export const logoutHandler = async (req, res) => {
    try{
        console.log("[DEBUG] Cookies received:", req.cookies);
        console.log("[DEBUG] Session cookie received:", req.cookies.session);

        const sessionCookie = req.cookies.session; 
        console.log("[DEBUG] JWT_SECRET in env exists:", !!sessionCookie);

        if(!sessionCookie){
            console.warn("[WARN] logout attempt w/o session cookie");
            return res.status(401).json({message: "No session cookie found"});
        }

        //verify cookie
        console.log("[Backend] Verify Cooke");
        const decodedClaims = await admin.auth().verifySessionCookie(sessionCookie, true); 
        //revoke session
        console.log("[Backend] Revoking session");
        await admin.auth().revokeRefreshTokens(decodedClaims.sub);

        //clear cookie
        console.log("[Backend] Clearing cookie");
        res.clearCookie("session", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "development",
            sameSite: "lax",
        });

        console.log(`[INFO] user with UID ${decodedClaims.sub} logged out`);
        return res.status(200).json({message: "Logout successful"});

    }catch (error){
        console.log("Logout failed. Token invalid?:", error.message);
        return res.status(401).json({message: "Invalid or expired cookie"});
    }
};

