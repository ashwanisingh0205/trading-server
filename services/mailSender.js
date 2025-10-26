 import nodemailer from "nodemailer";
 import dotenv from "dotenv";

 dotenv.config();
 import inlineCss from "inline-css";
 import fs from "fs";
 import generateOTP from "otp-generator";

export const MailSender=async(email,otp,otp_type)=>{
    let htmlcontent=fs.readFileSync('otp_template.html',"utf-8");
    htmlcontent=htmlcontent.replace('trading_otp',otp);
    htmlcontent=htmlcontent.replace('trading_otp2',otp);
    const option={
        url:''
    }
    htmlcontent=await inlineCss(htmlcontent,option);

    try {
        let transporter=nodemailer.createTransport({
            host:process.env.MAIL_HOST,
            port:process.env.MAIL_PORT,
            secure:true,
            auth:{
                user:process.env.MAIL_USER,
                pass:process.env.MAIL_PASS
            }
        })
      let result= await transporter.sendMail(
        {
            from:process.env.MAIL_USER,
            to:email,
            subject:`Trading App OTP Verification`,
            html:htmlcontent
        }
       )
       return result;
    } catch (error) {
        console.log(error);
    }
}

export const GenerateOtp=()=>{
    let otp= generateOTP.generate(6,{
        upperCaseAlphabets:false,
        specialChars:false
    });
    return otp;
}