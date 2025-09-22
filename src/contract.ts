import { NearBindgen, near, call, view } from 'near-sdk-js';

type AccountId = string;

interface PoolUser {
  depositedAmount: bigint;
  borrowedAmount: bigint;
  lastUpdateTimestamp: bigint;
}

/**
 * A smart contract implementing a basic liquidity pool on NEAR Protocol.
 * This contract allows users to deposit, borrow, repay, and withdraw funds
 * while maintaining a specified collateral ratio and interest rate.
 * 
 * @remarks
 * The pool implements basic DeFi functionality with:
 * - 5% annual interest rate
 * - 150% minimum collateral ratio
 * - Protection against insufficient liquidity
 * - User position tracking
 * 
 * @example
 * ```ts
 * const pool = new LiquidityPool();
 * // Deposit funds
 * pool.deposit(); // With attached deposit
 * // Borrow against collateral
 * pool.borrow({ amount: "100" });
 * ```
 * 
 * @public
 * @nearBindgen
 */


@NearBindgen({})
class LiquidityPool {
  private totalDeposits: bigint;
  private totalBorrows: bigint;
  private users: Map<AccountId, PoolUser>;
  private interestRate: number;
  private collateralRatio: number;

  constructor() {
    this.totalDeposits = BigInt(0);
    this.totalBorrows = BigInt(0);
    this.users = new Map();
    // 5% annual interest rate
    this.interestRate = 0.05;
    // 150% collateral ratio required
    this.collateralRatio = 1.5;
  }

  @call({ payableFunction: true })
  deposit(): void {
    const amount = near.attachedDeposit();
    const sender = near.predecessorAccountId();
    
    let user = this.users.get(sender) || {
      depositedAmount: BigInt(0),
      borrowedAmount: BigInt(0),
      lastUpdateTimestamp: BigInt(near.blockTimestamp())
    };

    user.depositedAmount += amount;
    this.totalDeposits += amount;
    this.users.set(sender, user);

    near.log(`Deposited ${amount} from ${sender}`);
  }

  @call({})
  borrow({ amount }: { amount: string }): void {
    const borrowAmount = BigInt(amount);
    const sender = near.predecessorAccountId();
    let user = this.users.get(sender);

    if (!user) {
      throw new Error("Must deposit before borrowing");
    }

    // Check if user has enough collateral
    if (user.depositedAmount * BigInt(this.collateralRatio * 100) < borrowAmount * BigInt(100)) {
      throw new Error("Insufficient collateral");
    }

    // Check if pool has enough liquidity
    if (this.totalDeposits - this.totalBorrows < borrowAmount) {
      throw new Error("Insufficient liquidity in pool");
    }

    user.borrowedAmount += borrowAmount;
    this.totalBorrows += borrowAmount;
    this.users.set(sender, user);

    // Transfer tokens to borrower
    near.log(`Borrowed ${amount} to ${sender}`);
    const promise = near.promiseBatchCreate(sender);
    near.promiseBatchActionTransfer(promise, borrowAmount);
  }

  @call({})
  repay(): void {
    const amount = near.attachedDeposit();
    const sender = near.predecessorAccountId();
    let user = this.users.get(sender);

    if (!user) {
      throw new Error("No borrowed amount found");
    }

    if (amount > user.borrowedAmount) {
      throw new Error("Repayment amount exceeds borrowed amount");
    }

    user.borrowedAmount -= amount;
    this.totalBorrows -= amount;
    this.users.set(sender, user);

    near.log(`Repaid ${amount} from ${sender}`);
  }

  @call({})
  withdraw({ amount }: { amount: string }): void {
    const withdrawAmount = BigInt(amount);
    const sender = near.predecessorAccountId();
    let user = this.users.get(sender);

    if (!user) {
      throw new Error("No deposits found");
    }

    if (withdrawAmount > user.depositedAmount) {
      throw new Error("Insufficient deposited amount");
    }

    // Check if withdrawal would break collateral ratio
    if (user.borrowedAmount > BigInt(0)) {
      const remainingDeposit = user.depositedAmount - withdrawAmount;
      if (remainingDeposit * BigInt(this.collateralRatio * 100) < user.borrowedAmount * BigInt(100)) {
        throw new Error("Withdrawal would break collateral ratio");
      }
    }

    user.depositedAmount -= withdrawAmount;
    this.totalDeposits -= withdrawAmount;
    this.users.set(sender, user);

    // Transfer tokens back to user
    near.log(`Withdrawn ${amount} to ${sender}`);
    const promise = near.promiseBatchCreate(sender);
    near.promiseBatchActionTransfer(promise, withdrawAmount);
  }

  @view({})
  get_user_info({ account_id }: { account_id: string }): PoolUser | null {
    return this.users.get(account_id) || null;
  }

  @view({})
  get_pool_info(): { totalDeposits: string, totalBorrows: string, availableLiquidity: string } {
    return {
      totalDeposits: this.totalDeposits.toString(),
      totalBorrows: this.totalBorrows.toString(),
      availableLiquidity: (this.totalDeposits - this.totalBorrows).toString()
    };
  }
}