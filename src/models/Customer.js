const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const customerSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },
    phoneNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    dob: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/
    },
    verificationType: {
      type: String,
      enum: ["BVN", "NIN"],
      required: true
    },
    verificationNumber: {
      type: String,
      required: true,
      trim: true,
      select: false
    },
    verified: {
      type: Boolean,
      default: false
    },
    verificationProviderResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      select: false
    },
    failedLoginAttempts: {
      type: Number,
      default: 0,
      select: false
    },
    lockUntil: {
      type: Date,
      default: null,
      select: false
    }
  },
  {
    timestamps: true
  }
);

customerSchema.index({ verificationType: 1, verificationNumber: 1 }, { unique: true });

customerSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();

  const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
  this.password = await bcrypt.hash(this.password, saltRounds);
  return next();
});

customerSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

customerSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

customerSchema.methods.registerFailedLogin = async function registerFailedLogin() {
  const maxAttempts = Number(process.env.LOGIN_LOCK_MAX_ATTEMPTS || 5);
  const lockWindowMinutes = Number(process.env.LOGIN_LOCK_WINDOW_MINUTES || 15);

  this.failedLoginAttempts += 1;

  if (this.failedLoginAttempts >= maxAttempts) {
    this.lockUntil = new Date(Date.now() + lockWindowMinutes * 60 * 1000);
  }

  await this.save({ validateBeforeSave: false });
};

customerSchema.methods.resetLoginLock = async function resetLoginLock() {
  this.failedLoginAttempts = 0;
  this.lockUntil = null;
  await this.save({ validateBeforeSave: false });
};

module.exports = mongoose.model("Customer", customerSchema);
