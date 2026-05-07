const { generateSecret, generateURI, verify } = require('otplib');
const QRCode = require('qrcode');

const generarSecretoMFA = () => {
    return generateSecret(); 
};

const generarQRMFA = async (email, secret) => {
    const otpauth = generateURI({
        secret: secret,
        label: email,
        issuer: 'TechStore'
    });
    try {
        const qrCodeUrl = await QRCode.toDataURL(otpauth);
        return qrCodeUrl;
    } catch (err) {
        throw new Error('Error generando QR');
    }
};

const verificarCodigoMFA = async (token, secret) => {
    try {
        const result = await verify({ secret, token });
        return result.valid;
    } catch (error) {
        return false;
    }
};

module.exports = { generarSecretoMFA, generarQRMFA, verificarCodigoMFA };