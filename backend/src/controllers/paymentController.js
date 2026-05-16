import {
  processPaymentIntent,
  verifyAndCompletePayment,
  fetchPaymentHistory,
  fetchWalletData,
} from "../services/paymentService.js";

export const createPaymentOrder = async (req, res, next) => {
  try {
    const paymentData = await processPaymentIntent({
      userId: req.user.id,
      payload: req.body,
    });

    res.status(200).json({
      success: true,
      data: paymentData,
    });
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (req, res, next) => {
  try {
    const payment = await verifyAndCompletePayment({
      userId: req.user.id,
      payload: req.body,
    });

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
};

export const getPaymentHistory = async (req, res, next) => {
  try {
    const history = await fetchPaymentHistory({
      user: req.user,
      query: req.query,
    });

    res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};

export const getWalletData = async (req, res, next) => {
  try {
    const wallet = await fetchWalletData({
      user: req.user,
    });

    res.status(200).json({
      success: true,
      data: wallet,
    });
  } catch (error) {
    next(error);
  }
};
