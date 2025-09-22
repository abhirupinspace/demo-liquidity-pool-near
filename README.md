# Liquidity Pool Contract Demo

Transaction ID: H6Mx5f4SwyhJMhKS4fDp9HiEWiAgRExHxG52DzmhjbKZ
https://explorer.testnet.near.org/transactions/H6Mx5f4SwyhJMhKS4fDp9HiEWiAgRExHxG52DzmhjbKZ

# Quickstart

1. Make sure you have installed [node.js](https://nodejs.org/en/download/package-manager/) >= 16.
2. Install the [`NEAR CLI`](https://github.com/near/near-cli#setup)

<br />

## 1. Build and Test the Contract
You can automatically compile and test the contract by running:

```bash
npm run build
```

<br />

## 2. Create an Account and Deploy the Contract
You can create a new account and deploy the contract by running:

```bash
near create-account <your-account.testnet> --useFaucet
near deploy <your-account.testnet> build/release/lp-demo.wasm
```

<br />

## 3. Initialize the Liquidity Pool

The liquidity pool needs to be initialized with initial tokens and parameters. This is a `call` method and requires a NEAR account.

```bash
near call <your-account.testnet> init '{...}' --accountId <your-account.testnet>
```

<br />

## 4. Add Liquidity
To add liquidity to the pool, you'll need to approve token transfers and call the add_liquidity method:

```bash
near call <your-account.testnet> add_liquidity '{...}' --accountId <your-account.testnet>
```

<br />

## 5. Perform Swaps
You can perform token swaps using the swap method:

```bash
near call <your-account.testnet> swap '{...}' --accountId <your-account.testnet>
```

**Tip:** Before interacting with the contract, make sure you're logged in:

```bash
# Use near-cli to login your NEAR account
near login
```

Note: Replace `{...}` with actual parameters according to your contract's requirements.