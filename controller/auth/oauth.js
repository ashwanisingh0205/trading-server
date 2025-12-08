import User from "../../models/User.js";
import { StatusCodes } from "http-status-codes";
import {
  BadRequestError,
  NotFoundError,
  UnauthenticatedError,
} from "../../errors/index.js";
import jwt from "jsonwebtoken";
import {OAuth2Client} from "google-auth-library";
import jwksClient from "jwks-rsa";


const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const jwksClientInstance = jwksClient({
    jwksUri: 'https://appleid.apple.com/auth/keys',
    duration:30000,
    });

    async function getKey(kid) {
        return new Promise((resolve, reject) => {
            jwksClientInstance.getSigningKey(kid, (err, key) => {
                if (err) {
                    return reject(err);
                }
                const signingKey = key.getPublicKey();
                resolve(signingKey);
            });
        });
    }


    const signInWithOauth = async (req, res) => {
        const {provider,id_token} = req.body;
        if (!provider || !id_token || !['google','apple'].includes(provider)) {
            throw new BadRequestError("Provider and ID token are required");
        }
        try{
            let email,user;
            if(provider==='apple'){
                const {header} = jwt.decode(id_token, { complete: true });
                const kid = header.kid;
               const publicKey = await getKey(kid);
               ({email}= jwt.verify(id_token, publicKey) );
            }
            if(provider==='google'){
                const ticket = await googleClient.verifyIdToken({
                    idToken: id_token,
                    audience: process.env.GOOGLE_CLIENT_ID,
                });
                const payload = ticket.getPayload();
                email = payload.email;

        }
        user = await User.findOneAndUpdate({ email },{email_verified:true},{new:true,upsert:true});
        const accessToken= user.createAccessToken();
        const refreshToken= user.createRefreshToken();
        let phone_exist=false;
        let login_pin_exists=false;
        if(user.phone_number){
            phone_exist=true;
        }
        if(user.login_pin){
            login_pin_exists=true;
        }
        res.status(StatusCodes.OK).json({message:"Login successful",user:{name:user.name,email:user.email,userId:user._id,phone_exists:phone_exist,login_pin_exists:login_pin_exists},token:{access_token:accessToken,refresh_token:refreshToken}});
    } catch (error) {
        console.log(error);
        throw new UnauthenticatedError("OAuth sign-in failed");

    }
}
export {signInWithOauth,};