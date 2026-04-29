const nodemailer = require('nodemailer');
const { Keypair, TransactionBuilder, Operation, Networks } = require('diamante-base');
const { Horizon, Asset } = require('diamante-sdk-js');
const { wrapAsync } = require('../lib/wrapAsync');
const { AppError, success } = require('../lib/http');
const { sanitizePayload, validateRequired, validateEmail } = require('../lib/validate');
const CustomerService = require('../services/customer');

const getMailer = () => {
  const smtpMail = process.env.SMTP_MAIL;
  const smtpPass = process.env.SMTP_PASS;

  if (!smtpMail || !smtpPass) {
    throw new AppError('SMTP credentials are not configured', 500);
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT || 465),
    secure: process.env.SMTP_SECURE !== 'false',
    auth: {
      user: smtpMail,
      pass: smtpPass,
    },
  });
};

const sendOTPViaEmail = async (toEmail, otp) => {
  const transporter = getMailer();

  return transporter.sendMail({
    from: process.env.SMTP_MAIL,
    to: toEmail,
    subject: 'SupplyX OTP',
    html: `
      <body>
        <h3 style="font-family:Sans-Serif;color:#190482;">
          Your OTP is: ${otp}<br/><br/>
          If you did not request this OTP, please ignore this email and do not share it with anyone.
        </h3>
      </body>`,
  });
};

const createCustomer = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['name', 'companyEmail', 'walletAddress']);
  validateEmail(body.companyEmail, 'companyEmail');

  const keypair = Keypair.random();
  const pkey = keypair.publicKey();
  const skey = keypair.secret();

  const shouldActivateWallet = process.env.ACTIVATE_DIAMANTE_ACCOUNT !== 'false';
  if (shouldActivateWallet) {
    const fetch = await import('node-fetch').then((mod) => mod.default);
    const response = await fetch(`https://friendbot.diamcircle.io/?addr=${pkey}`);

    if (!response.ok) {
      throw new AppError(`Failed to activate account ${pkey}: ${response.statusText}`, 502);
    }
  }

  const customer = await CustomerService.create({
    name: body.name,
    email: body.companyEmail.toLowerCase(),
    walletAddress: body.walletAddress,
    type: 'user',
    pkey,
    skey,
  });

  return success(res, {
    statusCode: 201,
    message: 'Signup successful!',
    data: { id: customer._id, name: customer.name, email: customer.email, walletAddress: customer.walletAddress, pkey: customer.pkey },
  });
};

const loginCustomer = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['walletAddress']);

  const user = await CustomerService.getOne({ walletAddress: body.walletAddress });

  if (!user) {
    throw new AppError('Wallet address not found. Please sign up first.', 401);
  }

  return success(res, { message: 'Login successful!', data: { user } });
};

const sendOtp = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['email', 'otp']);
  validateEmail(body.email);

  await sendOTPViaEmail(body.email, body.otp);

  return success(res, { message: 'OTP sent successfully!' });
};

const getBalance = async (req, res) => {
  const query = sanitizePayload(req.query);
  validateRequired(query, ['pkey']);

  const server = new Horizon.Server(process.env.DIAMANTE_HORIZON_URL || 'https://diamtestnet.diamcircle.io/');
  const account = await server.loadAccount(query.pkey);
  const nativeBalance = account.balances.find((balance) => balance.asset_type === 'native') || account.balances[0];

  return success(res, {
    message: 'Balance fetched successfully',
    data: { balance: nativeBalance?.balance || '0', assetType: nativeBalance?.asset_type || null },
  });
};

const sendMoney = async (req, res) => {
  const body = sanitizePayload(req.body);
  validateRequired(body, ['key']);

  const senderSecret = process.env.DIAMANTE_SENDER_SECRET;
  if (!senderSecret) {
    throw new AppError('Payment sender secret is not configured', 500);
  }

  const amount = String(body.amount || process.env.DEFAULT_SEND_AMOUNT || '1');
  const server = new Horizon.Server(process.env.DIAMANTE_HORIZON_URL || 'https://diamtestnet.diamcircle.io/');
  const senderKeypair = Keypair.fromSecret(senderSecret);
  const senderPublicKey = senderKeypair.publicKey();
  const account = await server.loadAccount(senderPublicKey);

  const transaction = new TransactionBuilder(account, {
    fee: await server.fetchBaseFee(),
    networkPassphrase: Networks.TESTNET,
  })
    .addOperation(
      Operation.payment({
        destination: body.key,
        asset: Asset.native(),
        amount,
      }),
    )
    .setTimeout(30)
    .build();

  transaction.sign(senderKeypair);
  const result = await server.submitTransaction(transaction);

  return success(res, {
    message: `Payment of ${amount} DIAM made successfully`,
    data: { transactionHash: result.hash, from: senderPublicKey, to: body.key, amount },
  });
};

const getAll = async (req, res) => {
  const customers = await CustomerService.getAll();
  return success(res, { message: 'Customers fetched successfully', data: customers });
};

module.exports = {
  createCustomer: wrapAsync(createCustomer),
  loginCustomer: wrapAsync(loginCustomer),
  sendOtp: wrapAsync(sendOtp),
  sendMoney: wrapAsync(sendMoney),
  getBalance: wrapAsync(getBalance),
  getAll: wrapAsync(getAll),
};
